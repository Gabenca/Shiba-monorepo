import { Injectable, UnauthorizedException, ConflictException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import { User, type AccountType } from "../users/user.entity";
import { Siba } from "../sibas/siba.entity";
import { RefreshToken } from "./refresh-token.entity";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Siba)
    private readonly sibaRepository: Repository<Siba>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.userRepository.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException("Email already registered");
    }

    const user_id = uuidv4();
    const password_hash = await bcrypt.hash(dto.password, 10);

    const userData = {
      user_id,
      email: dto.email,
      nickname: dto.nickname,
      password_hash,
      tgname: dto.tgname ?? "",
      is_show_tgname: dto.is_show_tgname ?? false,
      invited_by_code: dto.invited_by_code || undefined,
      account_type: (dto.account_type as AccountType) || undefined,
      kennel_name: dto.kennel_name || undefined,
      kennel_city: dto.kennel_city || undefined,
      kennel_prefix: dto.kennel_prefix || undefined,
    };

    const sibaData = {
      id: uuidv4(),
      siba_user_id: user_id,
      siba_name: dto.siba_name,
      siba_icon: dto.siba_icon ?? "default",
      siba_gender: dto.siba_gender,
      coordinates: dto.coordinates ?? undefined,
    };

    const [user] = await this.userRepository.manager.transaction(async (manager) => {
      return await Promise.all([
        manager.getRepository(User).save(userData),
        manager.getRepository(Siba).save(sibaData),
      ]) as [User, Siba];
    });

    const tokens = await this.generateTokens(user);
    return { ...tokens, user };
  }

  async login(dto: LoginDto) {
    const user = await this.userRepository.findOne({ where: { email: dto.email } });
    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const tokens = await this.generateTokens(user);
    return { ...tokens, user };
  }

  async generateTokens(user: User) {
    const accessPayload = { sub: user.user_id, email: user.email };
    const access_token = this.jwtService.sign(accessPayload);

    const refresh_token = uuidv4();
    await this.refreshTokenRepository.delete({ user_id: user.user_id });
    await this.refreshTokenRepository.save({
      user_id: user.user_id,
      token: refresh_token,
      expires_at: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    });

    return { access_token, refresh_token };
  }

  async refresh(refreshToken: string) {
    const stored = await this.refreshTokenRepository.findOne({
      where: { token: refreshToken },
    });

    if (!stored || stored.expires_at < new Date()) {
      if (stored) {
        await this.refreshTokenRepository.delete({ id: stored.id });
      }
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    const user = await this.userRepository.findOne({ where: { user_id: stored.user_id } });
    if (!user) {
      await this.refreshTokenRepository.delete({ id: stored.id });
      throw new UnauthorizedException("User not found");
    }

    return this.generateTokens(user);
  }

  async revokeRefreshToken(userId: string) {
    await this.refreshTokenRepository.delete({ user_id: userId });
  }
}
