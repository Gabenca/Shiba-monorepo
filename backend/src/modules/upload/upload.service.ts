import { Injectable, BadRequestException } from "@nestjs/common";
import { join, extname, resolve } from "path";
import { existsSync, mkdirSync } from "fs";
import { writeFile } from "fs/promises";
import { v4 as uuidv4 } from "uuid";
import sharp from "sharp";

interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
}

@Injectable()
export class UploadService {
  private readonly uploadDir = join(
    __dirname,
    "..",
    "..",
    "..",
    "uploads",
  );

  private readonly ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];

  async uploadFile(
    file: MulterFile,
    subpath: string,
    maxEdge: number = 512,
  ): Promise<{ url: string }> {
    if (!file) throw new BadRequestException("No file provided");

    if (!subpath || typeof subpath !== "string") {
      throw new BadRequestException("Invalid subpath");
    }
    const normalizedSubpath = subpath.replace(/\\/g, "/").replace(/\.{2,}/g, "");
    if (!/^[a-zA-Z0-9_-]+$/.test(normalizedSubpath)) {
      throw new BadRequestException("Invalid subpath format");
    }
    const dir = join(this.uploadDir, normalizedSubpath);
    const resolvedDir = resolve(dir);
    const resolvedUploadDir = resolve(this.uploadDir);
    if (!resolvedDir.startsWith(resolvedUploadDir)) {
      throw new BadRequestException("Subpath escapes upload directory");
    }

    const ext = extname(file.originalname).toLowerCase() || ".jpg";
    if (!this.ALLOWED_EXTENSIONS.includes(ext)) {
      throw new BadRequestException(`Unsupported file type: ${ext}`);
    }

    const filename = `${uuidv4()}${ext}`;

    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }

    const outputPath = join(dir, filename);

    if (file.mimetype.startsWith("image/")) {
      await sharp(file.buffer)
        .resize({ width: maxEdge, height: maxEdge, fit: "inside", withoutEnlargement: true })
        .toFile(outputPath);
    } else {
      await writeFile(outputPath, file.buffer);
    }

    return { url: `/uploads/${normalizedSubpath}/${filename}` };
  }

  async uploadStory(
    file: MulterFile,
  ): Promise<{ url: string }> {
    return this.uploadFile(file, "stories", 1080);
  }
}
