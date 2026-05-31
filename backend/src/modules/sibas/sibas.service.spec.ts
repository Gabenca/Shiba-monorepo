import { Test } from "@nestjs/testing";
import { NotFoundException } from "@nestjs/common";
import { mockDeep } from "jest-mock-extended";
import type { DeepMockProxy } from "jest-mock-extended";
import { SibasService } from "./sibas.service";
import { PrismaService } from "../../common/prisma.service";

describe("SibasService", () => {
  let service: SibasService;
  let prisma: DeepMockProxy<PrismaService>;

  beforeEach(async () => {
    prisma = mockDeep<PrismaService>();
    const moduleRef = await Test.createTestingModule({
      providers: [SibasService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(SibasService);
  });

  describe("getMySiba", () => {
    it("returns siba by user id", async () => {
      prisma.siba.findUnique.mockResolvedValue({ id: "s1", siba_user_id: "u1" } as unknown as Awaited<ReturnType<typeof prisma.siba.findUnique>>);
      const result = await service.getMySiba("u1");
      expect(result?.siba_user_id).toBe("u1");
    });
  });

  describe("getAllSibas", () => {
    it("returns all sibas", async () => {
      prisma.siba.findMany.mockResolvedValue([{ id: "s1" }] as unknown as Awaited<ReturnType<typeof prisma.siba.findMany>>);
      const result = await service.getAllSibas();
      expect(result).toHaveLength(1);
    });
  });

  describe("getSibaById", () => {
    it("returns siba by id", async () => {
      prisma.siba.findUnique.mockResolvedValue({ id: "s1" } as unknown as Awaited<ReturnType<typeof prisma.siba.findUnique>>);
      const result = await service.getSibaById("s1");
      expect(result.id).toBe("s1");
    });

    it("throws NotFoundException when missing", async () => {
      prisma.siba.findUnique.mockResolvedValue(null);
      await expect(service.getSibaById("s1")).rejects.toThrow(NotFoundException);
    });
  });

  describe("updateSiba", () => {
    it("updates siba", async () => {
      prisma.siba.findUnique.mockResolvedValue({ id: "s1" } as unknown as Awaited<ReturnType<typeof prisma.siba.findUnique>>);
      prisma.siba.update.mockResolvedValue({ id: "s1", siba_name: "New" } as unknown as Awaited<ReturnType<typeof prisma.siba.update>>);
      const result = await service.updateSiba("s1", { siba_name: "New" });
      expect(result.siba_name).toBe("New");
    });
  });

  describe("updateCoords", () => {
    it("updates coordinates", async () => {
      prisma.siba.findUnique.mockResolvedValue({ id: "s1" } as unknown as Awaited<ReturnType<typeof prisma.siba.findUnique>>);
      prisma.siba.update.mockResolvedValue({ id: "s1", coordinates: [55, 37] } as unknown as Awaited<ReturnType<typeof prisma.siba.update>>);
      const result = await service.updateCoords("s1", { coordinates: [55, 37] });
      expect(result.coordinates).toEqual([55, 37]);
    });
  });

  describe("updateStatus", () => {
    it("updates status", async () => {
      prisma.siba.findUnique.mockResolvedValue({ id: "s1" } as unknown as Awaited<ReturnType<typeof prisma.siba.findUnique>>);
      prisma.siba.update.mockResolvedValue({ id: "s1", status: "walk" } as unknown as Awaited<ReturnType<typeof prisma.siba.update>>);
      const result = await service.updateStatus("s1", "walk");
      expect(result.status).toBe("walk");
    });
  });
});
