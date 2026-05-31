import { Test } from "@nestjs/testing";
import { NotFoundException, ForbiddenException } from "@nestjs/common";
import { mockDeep } from "jest-mock-extended";
import type { DeepMockProxy } from "jest-mock-extended";
import { CommunitiesService } from "./communities.service";
import { PrismaService } from "../../common/prisma.service";

describe("CommunitiesService", () => {
  let service: CommunitiesService;
  let prisma: DeepMockProxy<PrismaService>;

  beforeEach(async () => {
    prisma = mockDeep<PrismaService>();
    const moduleRef = await Test.createTestingModule({
      providers: [CommunitiesService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(CommunitiesService);
  });

  describe("getAll", () => {
    it("returns all communities", async () => {
      prisma.community.findMany.mockResolvedValue([{ id: "c1" }] as unknown as Awaited<ReturnType<typeof prisma.community.findMany>>);
      const result = await service.getAll();
      expect(result).toHaveLength(1);
    });
  });

  describe("getById", () => {
    it("returns community", async () => {
      prisma.community.findUnique.mockResolvedValue({ id: "c1" } as unknown as Awaited<ReturnType<typeof prisma.community.findUnique>>);
      const result = await service.getById("c1");
      expect(result.id).toBe("c1");
    });

    it("throws NotFoundException when missing", async () => {
      prisma.community.findUnique.mockResolvedValue(null);
      await expect(service.getById("c1")).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates community with creator", async () => {
      prisma.community.create.mockResolvedValue({ id: "c1", created_by: "u1" } as unknown as Awaited<ReturnType<typeof prisma.community.create>>);
      const result = await service.create({ title: "Test", tg_link: "@test" }, "u1");
      expect(result.created_by).toBe("u1");
    });
  });

  describe("update", () => {
    it("updates when user is creator", async () => {
      prisma.community.findUnique.mockResolvedValue({ id: "c1", created_by: "u1" } as unknown as Awaited<ReturnType<typeof prisma.community.findUnique>>);
      prisma.community.update.mockResolvedValue({ id: "c1", title: "New" } as unknown as Awaited<ReturnType<typeof prisma.community.update>>);
      const result = await service.update("c1", { title: "New" }, "u1");
      expect(result.title).toBe("New");
    });

    it("throws ForbiddenException when not creator", async () => {
      prisma.community.findUnique.mockResolvedValue({ id: "c1", created_by: "u1" } as unknown as Awaited<ReturnType<typeof prisma.community.findUnique>>);
      await expect(service.update("c1", { title: "New" }, "u2")).rejects.toThrow(ForbiddenException);
    });
  });

  describe("delete", () => {
    it("deletes when user is creator", async () => {
      prisma.community.findUnique.mockResolvedValue({ id: "c1", created_by: "u1" } as unknown as Awaited<ReturnType<typeof prisma.community.findUnique>>);
      prisma.communityMembership.deleteMany.mockResolvedValue({ count: 0 });
      prisma.community.delete.mockResolvedValue({} as unknown as Awaited<ReturnType<typeof prisma.community.delete>>);
      await service.delete("c1", "u1");
      expect(prisma.community.delete).toHaveBeenCalledWith({ where: { id: "c1" } });
    });
  });

  describe("assignUserToCommunity", () => {
    it("creates membership when new", async () => {
      prisma.communityMembership.findFirst.mockResolvedValue(null);
      prisma.communityMembership.create.mockResolvedValue({ id: "m1" } as unknown as Awaited<ReturnType<typeof prisma.communityMembership.create>>);
      const result = await service.assignUserToCommunity("u1", "c1");
      expect(prisma.communityMembership.create).toHaveBeenCalled();
    });

    it("updates existing membership", async () => {
      prisma.communityMembership.findFirst.mockResolvedValue({ id: "m1" } as unknown as Awaited<ReturnType<typeof prisma.communityMembership.findFirst>>);
      prisma.communityMembership.update.mockResolvedValue({ id: "m1" } as unknown as Awaited<ReturnType<typeof prisma.communityMembership.update>>);
      const result = await service.assignUserToCommunity("u1", "c1");
      expect(prisma.communityMembership.update).toHaveBeenCalled();
    });
  });

  describe("getUserCommunity", () => {
    it("returns user community with include", async () => {
      prisma.communityMembership.findFirst.mockResolvedValue({ id: "m1", community: { id: "c1" } } as unknown as Awaited<ReturnType<typeof prisma.communityMembership.findFirst>>);
      const result = await service.getUserCommunity("u1");
      expect(result?.community?.id).toBe("c1");
    });
  });
});
