import { uploadImage } from "../api";

export async function uploadImageFileLikePlaceForm(
  _authUserId: string | null | undefined,
  file: File,
): Promise<string> {
  const { url } = await uploadImage(file, "places");
  return url;
}
