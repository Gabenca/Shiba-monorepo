import { Test } from "@nestjs/testing";
import { BadRequestException } from "@nestjs/common";
import { UploadService } from "./upload.service";

describe("UploadService", () => {
  let service: UploadService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [UploadService],
    }).compile();
    service = moduleRef.get(UploadService);
  });

  describe("uploadFile", () => {
    it("throws BadRequestException when no file", async () => {
      await expect(service.uploadFile(null as unknown as Parameters<typeof service.uploadFile>[0], "images")).rejects.toThrow(BadRequestException);
    });

    it("throws BadRequestException for invalid subpath", async () => {
      const file = { originalname: "test.jpg", mimetype: "image/jpeg", buffer: Buffer.from("") } as unknown as Parameters<typeof service.uploadFile>[0];
      await expect(service.uploadFile(file, "../etc")).rejects.toThrow(BadRequestException);
    });

    it("throws BadRequestException for unsupported extension", async () => {
      const file = { originalname: "test.exe", mimetype: "application/exe", buffer: Buffer.from("") } as unknown as Parameters<typeof service.uploadFile>[0];
      await expect(service.uploadFile(file, "images")).rejects.toThrow(BadRequestException);
    });
  });

  describe("uploadStory", () => {
    it("delegates to uploadFile with stories subpath and 1080px", async () => {
      const uploadFileSpy = jest.spyOn(service, "uploadFile").mockResolvedValue({ url: "/uploads/stories/test.jpg" });
      const file = { originalname: "test.jpg", mimetype: "image/jpeg", buffer: Buffer.from("") } as unknown as Parameters<typeof service.uploadStory>[0];
      const result = await service.uploadStory(file);
      expect(result.url).toBe("/uploads/stories/test.jpg");
      expect(uploadFileSpy).toHaveBeenCalledWith(file, "stories", 1080);
      uploadFileSpy.mockRestore();
    });
  });
});
