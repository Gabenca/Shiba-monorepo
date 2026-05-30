import { Injectable, BadRequestException } from "@nestjs/common";
import { join, extname } from "path";
import { createWriteStream, existsSync, mkdirSync } from "fs";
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

    const ext = extname(file.originalname).toLowerCase() || ".jpg";
    if (!this.ALLOWED_EXTENSIONS.includes(ext)) {
      throw new BadRequestException(`Unsupported file type: ${ext}`);
    }

    const filename = `${uuidv4()}${ext}`;
    const dir = join(this.uploadDir, subpath);

    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }

    const outputPath = join(dir, filename);

    if (file.mimetype.startsWith("image/")) {
      await sharp(file.buffer)
        .resize({ width: maxEdge, height: maxEdge, fit: "inside", withoutEnlargement: true })
        .toFile(outputPath);
    } else {
      const ws = createWriteStream(outputPath);
      ws.write(file.buffer);
      ws.end();
    }

    return { url: `/uploads/${subpath}/${filename}` };
  }

  async uploadStory(
    file: MulterFile,
  ): Promise<{ url: string }> {
    return this.uploadFile(file, "stories", 1080);
  }
}
