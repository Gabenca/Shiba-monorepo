import { Test } from "@nestjs/testing";
import { ConflictException, NotFoundException } from "@nestjs/common";
import { mockDeep } from "jest-mock-extended";
import type { DeepMockProxy } from "jest-mock-extended";
import { FriendsService } from "./friends.service";
import { PrismaService } from "../../common/prisma.service";

describe("FriendsService", () => {
  let service: FriendsService;
  let prisma: DeepMockProxy<PrismaService>;

  beforeEach(async () => {
    prisma = mockDeep<PrismaService>();
    const moduleRef = await Test.createTestingModule({
      providers: [FriendsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(FriendsService);
  });

  describe("subscribe", () => {
    it("creates subscription", async () => {
      prisma.friend.findFirst.mockResolvedValue(null);
      prisma.user.findUnique.mockResolvedValue({ user_id: "u2" } as unknown as Awaited<ReturnType<typeof prisma.user.findUnique>>);
      prisma.friend.create.mockResolvedValue({ id: "f1" } as unknown as Awaited<ReturnType<typeof prisma.friend.create>>);

      const result = await service.subscribe("u1", "u2");
      expect(result.id).toBe("f1");
      expect(prisma.$executeRaw).toHaveBeenCalledTimes(2);
    });

    it("throws ConflictException on self-subscribe", async () => {
      await expect(service.subscribe("u1", "u1")).rejects.toThrow(ConflictException);
    });

    it("throws ConflictException when already subscribed", async () => {
      prisma.friend.findFirst.mockResolvedValue({ id: "f1" } as unknown as Awaited<ReturnType<typeof prisma.friend.findFirst>>);
      await expect(service.subscribe("u1", "u2")).rejects.toThrow(ConflictException);
    });

    it("throws NotFoundException when target missing", async () => {
      prisma.friend.findFirst.mockResolvedValue(null);
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.subscribe("u1", "u2")).rejects.toThrow(NotFoundException);
    });
  });

  describe("unsubscribe", () => {
    it("deletes subscription", async () => {
      prisma.friend.findFirst.mockResolvedValue({ id: "f1" } as unknown as Awaited<ReturnType<typeof prisma.friend.findFirst>>);
      prisma.friend.delete.mockResolvedValue({} as unknown as Awaited<ReturnType<typeof prisma.friend.delete>>);

      await service.unsubscribe("u1", "u2");
      expect(prisma.friend.delete).toHaveBeenCalledWith({ where: { id: "f1" } });
    });

    it("throws NotFoundException when subscription missing", async () => {
      prisma.friend.findFirst.mockResolvedValue(null);
      await expect(service.unsubscribe("u1", "u2")).rejects.toThrow(NotFoundException);
    });
  });

  describe("getFollowers", () => {
    it("returns follower ids", async () => {
      prisma.friend.findMany.mockResolvedValue([{ user_id: "u2" }, { user_id: "u3" }] as unknown as Awaited<ReturnType<typeof prisma.friend.findMany>>);
      const result = await service.getFollowers("u1");
      expect(result).toEqual(["u2", "u3"]);
    });
  });

  describe("getFollowings", () => {
    it("returns following ids", async () => {
      prisma.friend.findMany.mockResolvedValue([{ friend_user_id: "u2" }] as unknown as Awaited<ReturnType<typeof prisma.friend.findMany>>);
      const result = await service.getFollowings("u1");
      expect(result).toEqual(["u2"]);
    });
  });

  describe("getCounts", () => {
    it("returns follower/following counts", async () => {
      prisma.siba.findUnique.mockResolvedValue({ followers: 5, followings: 3 } as unknown as Awaited<ReturnType<typeof prisma.siba.findUnique>>);
      const result = await service.getCounts("u1");
      expect(result).toEqual({ followers: 5, followings: 3 });
    });

    it("returns zeros when siba missing", async () => {
      prisma.siba.findUnique.mockResolvedValue(null);
      const result = await service.getCounts("u1");
      expect(result).toEqual({ followers: 0, followings: 0 });
    });
  });

  describe("isFollowing", () => {
    it("returns true when following", async () => {
      prisma.friend.count.mockResolvedValue(1);
      const result = await service.isFollowing("u1", "u2");
      expect(result).toBe(true);
    });

    it("returns false when not following", async () => {
      prisma.friend.count.mockResolvedValue(0);
      const result = await service.isFollowing("u1", "u2");
      expect(result).toBe(false);
    });
  });
});
