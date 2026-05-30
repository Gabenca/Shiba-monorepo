import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import { api } from "../../shared/api/client";
import { getUser, updateMe, deleteMe } from "../../shared/api/users";
import { getMySiba, getAllSibas, updateSiba } from "../../shared/api/sibas";
import { getFollowers, getFollowings, getCounts } from "../../shared/api/friends";
import { getAcademyProgress } from "../../shared/api/academy";
import { updateKennel } from "../../shared/api/kennels";
import { getVaccination, getTreatments } from "../../shared/api/health";
import { uploadImage } from "../../shared/api/upload";
import { logout } from "../../shared/api/auth";
import { PATH } from "../../shared/constants/path";
import type { BreederKennelRow } from "../../shared/api/breeder";
import type { SibaStatus, ShibaType, ShibaUser } from "../../shared/types";

type SetUser = Dispatch<SetStateAction<Partial<ShibaUser> | undefined>>;
type SetMySiba = Dispatch<SetStateAction<ShibaType | undefined>>;
export const profileQueryKeys = {
  user: (authUserId: string) => ["user", authUserId] as const,
  mySiba: (authUserId: string) => ["mySiba", authUserId] as const,
  allSibas: () => ["sibas"] as const,
};

export const loadUser = async (authUserId: string, setUser: SetUser) => {
  try {
    const data = await getUser(authUserId);
    if (data) setUser(data);
  } catch (error) {
    console.error("Ошибка при получении пользователя:", error);
  }
};

export const loadMySiba = async (authUserId: string, setMySiba: SetMySiba) => {
  try {
    const all = await getAllSibas();
    const data = all.find((s: ShibaType) => s.siba_user_id === authUserId);
    setMySiba(data ?? undefined);
  } catch (error) {
    console.error("Ошибка при получении сибы:", error);
  }
};

function normalizeAccountType(
  v: unknown,
): "owner" | "breeder" | undefined {
  if (v === "breeder" || (typeof v === "string" && v.toLowerCase() === "breeder")) {
    return "breeder";
  }
  if (v === "owner" || (typeof v === "string" && v.toLowerCase() === "owner")) {
    return "owner";
  }
  return undefined;
}

export const fetchUserById = async (authUserId: string) => {
  const row = await getUser(authUserId);

  if (!row) return undefined;

  const account_type: "owner" | "breeder" =
    normalizeAccountType(row.account_type) ?? "owner";

  return { ...row, account_type };
};

export const fetchMySibaByUserId = async (): Promise<ShibaType | undefined> => {
  try {
    const data = await getMySiba();
    return (data ?? undefined) as ShibaType | undefined;
  } catch {
    return undefined;
  }
};

export const fetchSubscriptionsCount = async (authUserId: string) => {
  const counts = await getCounts(authUserId);
  return counts.followings;
};

export const fetchSubscribersCount = async (authUserId: string) => {
  const counts = await getCounts(authUserId);
  return counts.followers;
};

export const fetchSibasByUserIds = async (userIds: string[]) => {
  const uniqueUserIds = Array.from(new Set(userIds.filter(Boolean)));
  if (!uniqueUserIds.length) return [];

  const allSibas = (await getAllSibas()) as ShibaType[];

  const sibasByUserId = new Map(
    (allSibas ?? []).map((item) => [item.siba_user_id, item]),
  );

  return uniqueUserIds
    .map((userId) => sibasByUserId.get(userId))
    .filter((item): item is ShibaType => Boolean(item));
};

export const fetchFollowersList = async (authUserId: string) => {
  const links = await getFollowers(authUserId);
  const userIds = links.map((item: { user_id: string }) => item.user_id);
  return fetchSibasByUserIds(userIds);
};

export const fetchFollowingsList = async (authUserId: string) => {
  const links = await getFollowings(authUserId);
  const userIds = links.map(
    (item: { friend_user_id: string }) => item.friend_user_id,
  );
  return fetchSibasByUserIds(userIds);
};

export const fetchSibaAcademyProgress = async (sibaId: string) => {
  const data = await getAcademyProgress(sibaId);
  if (!data) return null;
  return { learned_skill_ids: data.learned_skill_ids };
};

export const fetchHealthAlert = async (sibaId: string) => {
  const [vacc, treat] = await Promise.all([
    getVaccination(sibaId),
    getTreatments(sibaId),
  ]);

  const now = Date.now();
  const leftDays = (date: string | null | undefined, days: number) => {
    if (!date) return -1;
    return Math.ceil(
      (new Date(`${date}T00:00:00`).getTime() + days * 86400000 - now) /
        86400000,
    );
  };

  return [
    leftDays(vacc?.rabies_last_shot, 365),
    leftDays(vacc?.complex_last_shot, 365),
    leftDays(treat?.ticks_last_treatment, 30),
    leftDays(treat?.worms_last_treatment, 90),
  ].some((x) => x <= 14);
};

export type SibaKennelLinkRow = {
  kennel_id: string;
  siba_id: string;
};

export const fetchSibaKennelLinks = async (): Promise<SibaKennelLinkRow[]> => {
  const data = await api.get<SibaKennelLinkRow[]>("/kennels/links");
  return data ?? [];
};

export const fetchAllSibas = async () => {
  const data = (await getAllSibas()) as ShibaType[];
  return data ?? [];
};

export const buildEditDrafts = (
  user: Partial<ShibaUser> | undefined,
  mySiba: ShibaType | undefined,
) => ({
  nickname: user?.nickname ?? "",
  tgName: user?.tgname ?? "",
  isShowTgName: Boolean(user?.is_show_tgname),
  sibaName: mySiba?.siba_name ?? "",
  sibaGender: mySiba?.siba_gender ?? "male",
  sibaIcon: mySiba?.siba_icon ?? "default",
});

export const buildBreederKennelDrafts = (
  kennel: BreederKennelRow | null | undefined,
) => ({
  kennelName: kennel?.name ?? "",
  kennelPrefix: kennel?.prefix ?? "",
  kennelAddress: kennel?.address ?? "",
});

export const processProfileFileChange = (
  event: ChangeEvent<HTMLInputElement>,
  setError: (value: string | null) => void,
  setPhotoFile: (value: File | null) => void,
  setPhotoPreviewUrl: (value: string | null) => void,
) => {
  const files = Array.from(event.target.files ?? []);
  if (!files.length) return;
  const invalid = files.find((file) => !file.type.startsWith("image/"));
  if (invalid) {
    setError("Можно загружать только изображения");
    return;
  }
  const tooLarge = files.find((file) => file.size > 10 * 1024 * 1024);
  if (tooLarge) {
    setError("Файл слишком большой. Максимум 10 МБ.");
    return;
  }
  setError(null);
  const file = files[0]!;
  setPhotoFile(file);
  setPhotoPreviewUrl(URL.createObjectURL(file));
  event.target.value = "";
};

const extractErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "object" && error !== null && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return fallback;
};

export const processCommunityAvatarChange = (
  event: ChangeEvent<HTMLInputElement>,
  setError: (value: string | null) => void,
  setCommunityAvatarFile: (value: File | null) => void,
  setCommunityAvatarPreviewUrl: (value: string | null) => void,
) => {
  const files = Array.from(event.target.files ?? []);
  if (!files.length) return;
  const invalid = files.find((file) => !file.type.startsWith("image/"));
  if (invalid) {
    setError("Можно загружать только изображения");
    return;
  }
  const tooLarge = files.find((file) => file.size > 10 * 1024 * 1024);
  if (tooLarge) {
    setError("Файл слишком большой. Максимум 10 МБ.");
    return;
  }
  setError(null);
  const file = files[0]!;
  setCommunityAvatarFile(file);
  setCommunityAvatarPreviewUrl(URL.createObjectURL(file));
  event.target.value = "";
};

type SubmitProfileParams = {
  authUserId: string;
  mySiba: ShibaType;
  user: Partial<ShibaUser> | undefined;
  nicknameDraft: string;
  tgNameDraft: string;
  isShowTgNameDraft: boolean;
  sibaNameDraft: string;
  sibaGenderDraft: string;
  sibaIconDraft: string;
  photoFile: File | null;
  profilePhotoClearedInEdit: boolean;
  setError: (value: string | null) => void;
  setUser: SetUser;
  setMySiba: SetMySiba;
  setIsEdit: (value: boolean) => void;
  setPhotoFile: (value: File | null) => void;
  setPhotoPreviewUrl: (value: string | null) => void;
  profileKind: "owner" | "breeder";
  kennelId?: string | null;
  kennelNameDraft?: string;
  kennelPrefixDraft?: string;
  kennelAddressDraft?: string;
};

export const submitProfile = async (
  params: SubmitProfileParams,
): Promise<boolean> => {
  const {
    authUserId,
    mySiba,
    user,
    nicknameDraft,
    tgNameDraft,
    isShowTgNameDraft,
    sibaNameDraft,
    sibaGenderDraft,
    sibaIconDraft,
    photoFile,
    profilePhotoClearedInEdit,
    setError,
    setUser,
    setMySiba,
    setIsEdit,
    setPhotoFile,
    setPhotoPreviewUrl,
    profileKind,
    kennelId,
    kennelNameDraft,
    kennelPrefixDraft,
    kennelAddressDraft,
  } = params;

  let uploadedPhotoUrl: string | undefined;
  if (photoFile) {
    try {
      const { url } = await uploadImage(photoFile, `profile/${authUserId}`);
      uploadedPhotoUrl = url;
    } catch (e) {
      setError(
        e instanceof Error
          ? `Не удалось загрузить фото профиля: ${e.message}`
          : "Не удалось загрузить фото профиля.",
      );
      return false;
    }
  }

  const photosUpdate =
    photoFile && uploadedPhotoUrl
      ? uploadedPhotoUrl
      : !photoFile && profilePhotoClearedInEdit
        ? null
        : undefined;

  const breederKennelTitle =
    profileKind === "breeder" && kennelId && (kennelNameDraft ?? "").trim()
      ? (kennelNameDraft ?? "").trim()
      : undefined;

  try {
    await updateMe({
      nickname: nicknameDraft,
      tgname: tgNameDraft,
      is_show_tgname: isShowTgNameDraft,
      ...(breederKennelTitle ? { kennel_name: breederKennelTitle } : {}),
    });
  } catch (e) {
    setError(e instanceof Error ? e.message : "Ошибка обновления пользователя");
    return false;
  }

  if (profileKind === "breeder") {
    if (kennelId) {
      const name = (kennelNameDraft ?? "").trim();
      if (!name) {
        setError("Укажите название питомника.");
        return false;
      }
      try {
        await updateKennel(kennelId, {
          name,
          prefix: (kennelPrefixDraft ?? "").trim() || null,
          address: (kennelAddressDraft ?? "").trim() || null,
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Ошибка обновления питомника");
        return false;
      }

      try {
        await updateSiba(mySiba.id, { siba_name: name });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Ошибка синхронизации сибы");
        return false;
      }
    }

    if (photosUpdate !== undefined) {
      try {
        await updateSiba(mySiba.id, { photos: photosUpdate });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Ошибка обновления фото");
        return false;
      }
    }

    setIsEdit(false);
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    setError(null);
    setUser({
      ...user,
      nickname: nicknameDraft,
      tgname: tgNameDraft,
      is_show_tgname: isShowTgNameDraft,
      ...(breederKennelTitle ? { kennel_name: breederKennelTitle } : {}),
    });
    setMySiba({
      ...mySiba,
      ...(kennelId && (kennelNameDraft ?? "").trim()
        ? { siba_name: (kennelNameDraft ?? "").trim() }
        : {}),
      ...(photosUpdate !== undefined ? { photos: photosUpdate } : {}),
    });
    return true;
  }

  try {
    await updateSiba(mySiba.id, {
      siba_name: sibaNameDraft,
      siba_gender: sibaGenderDraft,
      siba_icon: sibaIconDraft,
      ...(photosUpdate !== undefined ? { photos: photosUpdate } : {}),
    });
  } catch (e) {
    setError(e instanceof Error ? e.message : "Ошибка обновления сибы");
    return false;
  }

  setIsEdit(false);
  setPhotoFile(null);
  setPhotoPreviewUrl(null);
  setError(null);
  setUser({
    ...user,
    nickname: nicknameDraft,
    tgname: tgNameDraft,
    is_show_tgname: isShowTgNameDraft,
  });
  setMySiba({
    ...mySiba,
    siba_name: sibaNameDraft,
    siba_gender: sibaGenderDraft,
    siba_icon: sibaIconDraft,
    ...(photosUpdate !== undefined ? { photos: photosUpdate } : {}),
  });
  return true;
};

export const uploadCommunityAvatar = async (
  authUserId: string,
  communityAvatarFile: File,
): Promise<string> => {
  try {
    const { url } = await uploadImage(communityAvatarFile, `communities/${authUserId}`);
    return url;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Неизвестная ошибка";
    throw new Error(`Не удалось загрузить фото сообщества: ${msg}`);
  }
};

export const getProfileActionErrorMessage = (
  error: unknown,
  fallback: string,
) => extractErrorMessage(error, fallback);

export const setSibaStatus = async (
  mySiba: ShibaType,
  nextStatus: SibaStatus | null,
  setError: (value: string | null) => void,
  setMySiba: SetMySiba,
) => {
  const nextValue = nextStatus === "walk";
  try {
    await updateSiba(mySiba.id, { want_to_walk: nextValue, status: nextStatus });
  } catch (e) {
    setError(e instanceof Error ? e.message : "Ошибка обновления статуса");
    return;
  }

  setError(null);
  setMySiba({ ...mySiba, want_to_walk: nextValue, status: nextStatus });
};

export const deleteAccount = async (
  setError: (value: string | null) => void,
  navigate: (to: string) => void,
) => {
  try {
    await deleteMe();
  } catch (e) {
    setError(`Ошибка удаления аккаунта: ${e instanceof Error ? e.message : "Неизвестная ошибка"}`);
    return;
  }

  logout();
  navigate(PATH.Login);
};

export const performSignOut = async (navigate: (to: string) => void) => {
  logout();
  navigate(PATH.Login);
};
