import { Injectable, UnauthorizedException, ConflictException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import { PrismaService } from "../../common/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findFirst({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException("Email already registered");
    }

    const user_id = uuidv4();
    const password_hash = await bcrypt.hash(dto.password, 10);

    const sibaData = {
      id: uuidv4(),
      siba_user_id: user_id,
      siba_name: dto.siba_name,
      siba_icon: dto.siba_icon ?? "default",
      siba_gender: dto.siba_gender,
      coordinates: dto.coordinates ?? [],
    };

    const [user] = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          user_id,
          email: dto.email,
          nickname: dto.nickname,
          password_hash,
          tgname: dto.tgname ?? "",
          is_show_tgname: dto.is_show_tgname ?? false,
          invited_by_code: dto.invited_by_code || null,
          account_type: dto.account_type || null,
          kennel_name: dto.kennel_name || null,
          kennel_city: dto.kennel_city || null,
          kennel_prefix: dto.kennel_prefix || null,
        },
      });
      await tx.siba.create({ data: sibaData });
      return [user];
    });

    const tokens = await this.generateTokens(user);
    const { password_hash: _, ...safeUser } = user;
    return { ...tokens, user: safeUser };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({ where: { email: dto.email } });
    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password_hash ?? "");
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const tokens = await this.generateTokens(user);
    const { password_hash: _, ...safeUser } = user;
    return { ...tokens, user: safeUser };
  }

  async generateTokens(user: { user_id: string; email: string }) {
    const accessPayload = { sub: user.user_id, email: user.email };
    const access_token = this.jwtService.sign(accessPayload);

    const refresh_token = uuidv4();
    await this.prisma.refreshToken.deleteMany({ where: { user_id: user.user_id } });
    await this.prisma.refreshToken.create({
      data: {
        user_id: user.user_id,
        token: refresh_token,
        expires_at: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      },
    });

    return { access_token, refresh_token };
  }

  async refresh(refreshToken: string) {
    const stored = await this.prisma.refreshToken.findFirst({
      where: { token: refreshToken },
    });

    if (!stored || stored.expires_at < new Date()) {
      if (stored) {
        await this.prisma.refreshToken.delete({ where: { id: stored.id } });
      }
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    const user = await this.prisma.user.findUnique({ where: { user_id: stored.user_id } });
    if (!user) {
      await this.prisma.refreshToken.delete({ where: { id: stored.id } });
      throw new UnauthorizedException("User not found");
    }

    return this.generateTokens(user);
  }

  async revokeRefreshToken(userId: string) {
    await this.prisma.refreshToken.deleteMany({ where: { user_id: userId } });
  }
}
