import { api } from "../../shared/api/client";
import { updateMe } from "../../shared/api/users";
import { uploadImage } from "../../shared/api/upload";
import type { AccountType, AuthFormType } from "../../pages/auth-page/types";

export function buildUsersUpsertRow(
  userId: string,
  email: string,
  formData: AuthFormType,
  accountType: AccountType,
  promoCode: string,
  inviteCode: string,
) {
  return {
    user_id: userId,
    email,
    nickname: formData.nickname,
    tgname: formData.tgname,
    is_show_tgname: formData.isShowTgName,
    promo_code: promoCode,
    invited_by_code: inviteCode || null,
    account_type: accountType,
    kennel_city:
      accountType === "breeder" ? formData.kennelCity.trim() || null : null,
    kennel_prefix:
      accountType === "breeder"
        ? formData.kennelPrefix.trim() || null
        : null,
    kennel_name:
      accountType === "breeder" ? formData.sibaname.trim() || null : null,
  };
}

export function buildSibaRow(
  sessionUserId: string,
  formData: AuthFormType,
  accountType: AccountType,
  coordinates: number[],
) {
  if (accountType === "breeder") {
    const kennelTitle = formData.sibaname.trim();
    return {
      siba_user_id: sessionUserId,
      // Должно совпадать с kennels.name из ensureBreederKennelLinked (публичное имя карточки).
      siba_name: kennelTitle,
      siba_icon: "default",
      siba_gender: "male",
      coordinates,
    };
  }
  return {
    siba_user_id: sessionUserId,
    siba_name: formData.sibaname,
    siba_icon: formData.icon,
    siba_gender: formData.gender,
    coordinates,
  };
}

/** Каталог питомников: kennels + siba_kennels (siba_id хранится как text = sibains.id). */
export async function ensureBreederKennelLinked(
  userId: string,
  sibaId: string,
  formData: AuthFormType,
  coordinates: number[],
): Promise<{ error: string | null }> {
  const sibaKey = String(sibaId).trim();
  if (!sibaKey) return { error: "Нет id анкеты сибы для привязки питомника." };

  try {
    const existing = await api.get<{ kennel_id?: string }>(`/kennels/siba/${sibaKey}`);
    if (existing?.kennel_id) {
      return { error: null };
    }
  } catch {
    // no link yet
  }

  const name = formData.sibaname.trim();
  const city = formData.kennelCity.trim();
  const prefix = formData.kennelPrefix.trim();
  const address = [city, prefix].filter(Boolean).join(" · ") || null;
  const coordsPayload = coordinates.length >= 2 ? coordinates : null;

  try {
    const existingKennels = await api.get<Array<{ id: string }>>(`/kennels?created_by=${encodeURIComponent(userId)}`);
    if (existingKennels?.length) {
      await api.post("/kennels/link", { sibaId: sibaKey, kennelId: existingKennels[0].id });
      await updateMe({ kennel_name: name });
      return { error: null };
    }
  } catch {
    // create new
  }

  try {
    const created = await api.post<{ id: string }>("/kennels", {
      name,
      prefix: prefix || null,
      coordinates: coordsPayload,
      address,
      created_by: userId,
    });
    await api.post("/kennels/link", { sibaId: sibaKey, kennelId: created.id });
    await updateMe({ kennel_name: name });
    return { error: null };
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : "Не удалось создать питомник." };
  }
}

export async function uploadKennelLogoToSiba(
  userId: string,
  sibaId: string,
  file: File,
): Promise<{ error: string | null }> {
  try {
    const { url } = await uploadImage(file, `kennel-logos/${userId}`);
    await api.patch(`/sibas/${sibaId}`, { photos: url });
    return { error: null };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Ошибка загрузки логотипа." };
  }
}
