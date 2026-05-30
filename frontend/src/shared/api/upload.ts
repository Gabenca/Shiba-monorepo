import { api } from "./client";

export async function uploadImage(file: File, subpath = "general"): Promise<{ url: string }> {
  return api.upload("/upload/image", file, subpath);
}

export async function uploadStory(file: File): Promise<{ url: string }> {
  return api.upload("/upload/story", file, "stories");
}
