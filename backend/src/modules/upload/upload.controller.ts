import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { UploadService } from "./upload.service";

// Express.Multer.File type for multer uploads
interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
}

@Controller("upload")
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post("image")
  @UseInterceptors(FileInterceptor("file"))
  uploadImage(@UploadedFile() file: MulterFile) {
    return this.uploadService.uploadFile(file, "images");
  }

  @Post("story")
  @UseInterceptors(FileInterceptor("file"))
  uploadStory(@UploadedFile() file: MulterFile) {
    return this.uploadService.uploadStory(file);
  }
}
