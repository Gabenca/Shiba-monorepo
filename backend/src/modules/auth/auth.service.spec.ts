import { Test } from "@nestjs/testing";
import { JwtService } from "@nestjs/jwt";
import { ConflictException, UnauthorizedException } from "@nestjs/common";
import type { DeepMockProxy } from "jest-mock-extended";
import { mockDeep } from "jest-mock-extended";
import { AuthService } from "./auth.service";
import { PrismaService } from "../../common/prisma.service";
import type { RegisterDto } from "./dto/register.dto";
import type { LoginDto } from "./dto/login.dto";

jest.mock("bcrypt", () => ({
  hash: jest.fn().mockResolvedValue("hashed_password"),
  compare: jest.fn().mockResolvedValue(true),
}));

jest.mock("uuid", () => ({
  v4: jest.fn().mockReturnValue("mocked-uuid"),
}));

describe("AuthService", () => {
  let service: AuthService;
  let prisma: DeepMockProxy<PrismaService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    prisma = mockDeep<PrismaService>();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue("mocked_jwt_token"),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
    jwtService = moduleRef.get(JwtService) as jest.Mocked<JwtService>;
  });

  describe("register", () => {
    const dto: RegisterDto = {
      email: "test@test.com",
      password: "Password1",
      nickname: "Test",
      siba_name: "Siba",
      siba_gender: "male",
    };

    it("should create a new user and return tokens", async () => {
      prisma.user.findFirst.mockResolvedValue(null);
      prisma.$transaction.mockImplementation(async (callback) => {
        return callback(prisma);
      });
      prisma.user.create.mockResolvedValue({
        user_id: "user-1",
        email: dto.email,
        nickname: dto.nickname,
        password_hash: "hashed_password",
      } as unknown as Awaited<ReturnType<typeof prisma.user.create>>);
      prisma.siba.create.mockResolvedValue({} as unknown as Awaited<ReturnType<typeof prisma.siba.create>>);
      prisma.refreshToken.deleteMany.mockResolvedValue({ count: 0 });
      prisma.refreshToken.create.mockResolvedValue({} as unknown as Awaited<ReturnType<typeof prisma.refreshToken.create>>);

      const result = await service.register(dto);

      expect(result).toEqual({
        access_token: "mocked_jwt_token",
        refresh_token: "mocked-uuid",
        user: {
          user_id: "user-1",
          email: dto.email,
          nickname: dto.nickname,
        },
      });
      expect(prisma.user.findFirst).toHaveBeenCalledWith({ where: { email: dto.email } });
      expect(prisma.user.create).toHaveBeenCalled();
      expect(prisma.siba.create).toHaveBeenCalled();
    });

    it("should throw ConflictException if email already exists", async () => {
      prisma.user.findFirst.mockResolvedValue({
        user_id: "existing-user",
        email: dto.email,
      } as unknown as Awaited<ReturnType<typeof prisma.user.findFirst>>);

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe("login", () => {
    const dto: LoginDto = {
      email: "test@test.com",
      password: "Password1",
    };

    it("should return tokens for valid credentials", async () => {
      prisma.user.findFirst.mockResolvedValue({
        user_id: "user-1",
        email: dto.email,
        password_hash: "hashed_password",
      } as unknown as Awaited<ReturnType<typeof prisma.user.findFirst>>);
      prisma.refreshToken.deleteMany.mockResolvedValue({ count: 0 });
      prisma.refreshToken.create.mockResolvedValue({} as unknown as Awaited<ReturnType<typeof prisma.refreshToken.create>>);

      const { compare } = require("bcrypt");
      (compare as jest.Mock).mockResolvedValue(true);

      const result = await service.login(dto);

      expect(result).toEqual({
        access_token: "mocked_jwt_token",
        refresh_token: "mocked-uuid",
        user: {
          user_id: "user-1",
          email: dto.email,
        },
      });
    });

    it("should throw UnauthorizedException if user not found", async () => {
      prisma.user.findFirst.mockResolvedValue(null);

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it("should throw UnauthorizedException if password is invalid", async () => {
      prisma.user.findFirst.mockResolvedValue({
        user_id: "user-1",
        email: dto.email,
        password_hash: "hashed_password",
      } as unknown as Awaited<ReturnType<typeof prisma.user.findFirst>>);

      const { compare } = require("bcrypt");
      (compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe("generateTokens", () => {
    it("should generate access and refresh tokens", async () => {
      const user = { user_id: "user-1", email: "test@test.com" };
      prisma.refreshToken.deleteMany.mockResolvedValue({ count: 0 });
      prisma.refreshToken.create.mockResolvedValue({} as unknown as Awaited<ReturnType<typeof prisma.refreshToken.create>>);

      const result = await service.generateTokens(user);

      expect(result).toEqual({
        access_token: "mocked_jwt_token",
        refresh_token: "mocked-uuid",
      });
      expect(jwtService.sign).toHaveBeenCalledWith({ sub: user.user_id, email: user.email });
      expect(prisma.refreshToken.deleteMany).toHaveBeenCalledWith({ where: { user_id: user.user_id } });
      expect(prisma.refreshToken.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          user_id: user.user_id,
          token: "mocked-uuid",
        }),
      });
    });
  });

  describe("refresh", () => {
    it("should return new tokens for valid refresh token", async () => {
      prisma.refreshToken.findFirst.mockResolvedValue({
        id: "rt-1",
        user_id: "user-1",
        token: "valid-token",
        expires_at: new Date(Date.now() + 10000),
      } as unknown as Awaited<ReturnType<typeof prisma.refreshToken.findFirst>>);
      prisma.user.findUnique.mockResolvedValue({
        user_id: "user-1",
        email: "test@test.com",
      } as unknown as Awaited<ReturnType<typeof prisma.user.findUnique>>);
      prisma.refreshToken.deleteMany.mockResolvedValue({ count: 0 });
      prisma.refreshToken.create.mockResolvedValue({} as unknown as Awaited<ReturnType<typeof prisma.refreshToken.create>>);

      const result = await service.refresh("valid-token");

      expect(result).toEqual({
        access_token: "mocked_jwt_token",
        refresh_token: "mocked-uuid",
      });
    });

    it("should throw UnauthorizedException for invalid or expired token", async () => {
      prisma.refreshToken.findFirst.mockResolvedValue(null);

      await expect(service.refresh("invalid-token")).rejects.toThrow(UnauthorizedException);
    });
  });

  describe("revokeRefreshToken", () => {
    it("should delete all refresh tokens for a user", async () => {
      prisma.refreshToken.deleteMany.mockResolvedValue({ count: 1 });

      await service.revokeRefreshToken("user-1");

      expect(prisma.refreshToken.deleteMany).toHaveBeenCalledWith({ where: { user_id: "user-1" } });
    });
  });
});
