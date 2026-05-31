import { Test } from "@nestjs/testing";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import type { RegisterDto } from "./dto/register.dto";
import type { LoginDto } from "./dto/login.dto";
import { User } from "../users/user.entity";

describe("AuthController", () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: jest.fn().mockResolvedValue({
              access_token: "access_token",
              refresh_token: "refresh_token",
              user: { user_id: "user-1", email: "test@test.com" },
            }),
            login: jest.fn().mockResolvedValue({
              access_token: "access_token",
              refresh_token: "refresh_token",
              user: { user_id: "user-1", email: "test@test.com" },
            }),
            refresh: jest.fn().mockResolvedValue({
              access_token: "new_access_token",
              refresh_token: "new_refresh_token",
            }),
            revokeRefreshToken: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    controller = moduleRef.get(AuthController);
    authService = moduleRef.get(AuthService) as jest.Mocked<AuthService>;
  });

  describe("register", () => {
    it("should delegate to authService.register", async () => {
      const dto: RegisterDto = {
        email: "test@test.com",
        password: "Password1",
        nickname: "Test",
        siba_name: "Siba",
        siba_gender: "male",
      };

      const result = await controller.register(dto);

      expect(result).toEqual({
        access_token: "access_token",
        refresh_token: "refresh_token",
        user: { user_id: "user-1", email: "test@test.com" },
      });
      expect(authService.register).toHaveBeenCalledWith(dto);
    });
  });

  describe("login", () => {
    it("should delegate to authService.login", async () => {
      const dto: LoginDto = {
        email: "test@test.com",
        password: "Password1",
      };

      const result = await controller.login(dto);

      expect(result).toEqual({
        access_token: "access_token",
        refresh_token: "refresh_token",
        user: { user_id: "user-1", email: "test@test.com" },
      });
      expect(authService.login).toHaveBeenCalledWith(dto);
    });
  });

  describe("refresh", () => {
    it("should delegate to authService.refresh", async () => {
      const token = "old_refresh_token";

      const result = await controller.refresh(token);

      expect(result).toEqual({
        access_token: "new_access_token",
        refresh_token: "new_refresh_token",
      });
      expect(authService.refresh).toHaveBeenCalledWith(token);
    });
  });

  describe("logout", () => {
    it("should call revokeRefreshToken and return ok", async () => {
      const user = { user_id: "user-1", email: "test@test.com" } as unknown as User;

      const result = await controller.logout(user);

      expect(result).toEqual({ ok: true });
      expect(authService.revokeRefreshToken).toHaveBeenCalledWith("user-1");
    });
  });
});
