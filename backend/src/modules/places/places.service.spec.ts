import { Test } from "@nestjs/testing";
import { NotFoundException, BadRequestException } from "@nestjs/common";
import { mockDeep } from "jest-mock-extended";
import type { DeepMockProxy } from "jest-mock-extended";
import { PlacesService } from "./places.service";
import { PrismaService } from "../../common/prisma.service";

describe("PlacesService", () => {
  let service: PlacesService;
  let prisma: DeepMockProxy<PrismaService>;

  beforeEach(async () => {
    prisma = mockDeep<PrismaService>();
    const moduleRef = await Test.createTestingModule({
      providers: [PlacesService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(PlacesService);
  });

  describe("getAll", () => {
    it("returns cafes", async () => {
      prisma.cafe.findMany.mockResolvedValue([{ id: "c1" }] as unknown as Awaited<ReturnType<typeof prisma.cafe.findMany>>);
      const result = await service.getAll("cafe");
      expect(result).toHaveLength(1);
    });

    it("returns parks", async () => {
      prisma.park.findMany.mockResolvedValue([{ id: "p1" }] as unknown as Awaited<ReturnType<typeof prisma.park.findMany>>);
      const result = await service.getAll("park");
      expect(result).toHaveLength(1);
    });

    it("returns groomers", async () => {
      prisma.groomer.findMany.mockResolvedValue([{ id: "g1" }] as unknown as Awaited<ReturnType<typeof prisma.groomer.findMany>>);
      const result = await service.getAll("groomer");
      expect(result).toHaveLength(1);
    });
  });

  describe("getById", () => {
    it("returns cafe by id", async () => {
      prisma.cafe.findUnique.mockResolvedValue({ id: "c1" } as unknown as Awaited<ReturnType<typeof prisma.cafe.findUnique>>);
      const result = await service.getById("cafe", "c1");
      expect(result.id).toBe("c1");
    });

    it("throws NotFoundException when cafe missing", async () => {
      prisma.cafe.findUnique.mockResolvedValue(null);
      await expect(service.getById("cafe", "c1")).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a cafe", async () => {
      prisma.cafe.create.mockResolvedValue({ id: "c1", name: "Cafe" } as unknown as Awaited<ReturnType<typeof prisma.cafe.create>>);
      const result = await service.create("cafe", { name: "Cafe", address: "St", coordinates: [55, 37] }, "u1");
      expect(result.name).toBe("Cafe");
    });
  });

  describe("update", () => {
    it("updates a park", async () => {
      prisma.park.findUnique.mockResolvedValue({ id: "p1" } as unknown as Awaited<ReturnType<typeof prisma.park.findUnique>>);
      prisma.park.update.mockResolvedValue({ id: "p1", name: "New" } as unknown as Awaited<ReturnType<typeof prisma.park.update>>);
      const result = await service.update("park", "p1", { name: "New" });
      expect(result.name).toBe("New");
    });
  });
});
