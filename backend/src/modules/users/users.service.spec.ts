import { Test } from "@nestjs/testing";
import { NotFoundException } from "@nestjs/common";
import { mockDeep } from "jest-mock-extended";
import type { DeepMockProxy } from "jest-mock-extended";
import { UsersService } from "./users.service";
import { PrismaService } from "../../common/prisma.service";

describe("UsersService", () => {
  let service: UsersService;
  let prisma: DeepMockProxy<PrismaService>;

  beforeEach(async () => {
    prisma = mockDeep<PrismaService>();
    const moduleRef = await Test.createTestingModule({
      providers: [UsersService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(UsersService);
  });

  describe("getUser", () => {
    it("returns user without password_hash", async () => {
      prisma.user.findUnique.mockResolvedValue({
        user_id: "u1",
        email: "test@test.com",
        nickname: "Test",
      } as unknown as Awaited<ReturnType<typeof prisma.user.findUnique>>);

      const result = await service.getUser("u1");
      expect(result).toEqual({ user_id: "u1", email: "test@test.com", nickname: "Test" });
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { user_id: "u1" },
        omit: { password_hash: true },
      });
    });

    it("throws NotFoundException when user missing", async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.getUser("u1")).rejects.toThrow(NotFoundException);
    });
  });

  describe("updateUser", () => {
    it("updates and returns user", async () => {
      prisma.user.findUnique.mockResolvedValue({ user_id: "u1" } as unknown as Awaited<ReturnType<typeof prisma.user.findUnique>>);
      prisma.user.update.mockResolvedValue({ user_id: "u1", nickname: "New" } as unknown as Awaited<ReturnType<typeof prisma.user.update>>);

      const result = await service.updateUser("u1", { nickname: "New" });
      expect(result.nickname).toBe("New");
    });
  });

  describe("deleteUser", () => {
    it("deletes user and related records in transaction", async () => {
      prisma.user.findUnique.mockResolvedValue({ user_id: "u1" } as unknown as Awaited<ReturnType<typeof prisma.user.findUnique>>);
      prisma.$transaction.mockImplementation(async (callback) => callback(prisma));
      prisma.siba.deleteMany.mockResolvedValue({ count: 1 });
      prisma.friend.deleteMany.mockResolvedValue({ count: 0 });
      prisma.communityMembership.deleteMany.mockResolvedValue({ count: 0 });
      prisma.sibaPublication.deleteMany.mockResolvedValue({ count: 0 });
      prisma.expertPost.deleteMany.mockResolvedValue({ count: 0 });
      prisma.newsLike.deleteMany.mockResolvedValue({ count: 0 });
      prisma.referral.deleteMany.mockResolvedValue({ count: 0 });
      prisma.user.delete.mockResolvedValue({} as unknown as Awaited<ReturnType<typeof prisma.user.delete>>);

      await service.deleteUser("u1");
      expect(prisma.user.delete).toHaveBeenCalledWith({ where: { user_id: "u1" } });
    });
  });

  describe("getByPromoCode", () => {
    it("returns user by promo code", async () => {
      prisma.user.findFirst.mockResolvedValue({ user_id: "u1", promo_code: "CODE" } as unknown as Awaited<ReturnType<typeof prisma.user.findFirst>>);
      const result = await service.getByPromoCode("CODE");
      expect(result?.promo_code).toBe("CODE");
    });
  });

  describe("getBreederIds", () => {
    it("returns breeder user ids", async () => {
      prisma.user.findMany.mockResolvedValue([{ user_id: "b1" }, { user_id: "b2" }] as unknown as Awaited<ReturnType<typeof prisma.user.findMany>>);
      const result = await service.getBreederIds();
      expect(result).toEqual(["b1", "b2"]);
    });
  });
});
