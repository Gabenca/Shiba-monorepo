import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { UploadService } from "./upload.service";

@Controller("upload")
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post("image")
  @UseInterceptors(FileInterceptor("file"))
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    return this.uploadService.uploadFile(file, "images");
  }

  @Post("story")
  @UseInterceptors(FileInterceptor("file"))
  uploadStory(@UploadedFile() file: Express.Multer.File) {
    return this.uploadService.uploadStory(file);
  }
}
