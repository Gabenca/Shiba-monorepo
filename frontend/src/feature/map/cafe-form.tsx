import { useState, type ChangeEvent } from "react";
import { Button, Input } from "../../shared/ui";
import { Checkbox } from "@mui/material";
import { createPlace } from "../../shared/api";
import { visitPlace } from "../../shared/api";
import { getAllSibas } from "../../shared/api";
import { uploadImage } from "../../shared/api";
import { useContext } from "react";
import { AppContext } from "../../shared/context/app-context";
import { MySibaContext } from "../../shared/context/my-siba-context";
import type { ShibaType } from "../../shared/types";

type CafeFormProps = {
  coordinates: number[];
  onClose: () => void;
};

export const CafeForm = ({ coordinates, onClose }: CafeFormProps) => {
  const { authUserId, user } = useContext(AppContext);
  const { mySiba, setMySiba } = useContext(MySibaContext);
  const isBreederAccount = user?.account_type === "breeder";
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [withVisit, setWithVisit] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onPhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (file && !file.type.startsWith("image/")) {
      setError("Можно загружать только изображения");
      return;
    }
    setError(null);
    setPhotoFile(file);
  };

  const handleSave = async () => {
    setError(null);
    if (!name || !address) {
      setError("Введите название и адрес");
      return;
    }
    setIsSaving(true);
    try {
      let photoUrl: string | null = null;
      if (photoFile) {
        const { url } = await uploadImage(photoFile, `places/${authUserId}`);
        photoUrl = url;
      }

      const cafe = await createPlace("cafe", {
        name,
        address,
        coordinates,
        photo: photoUrl,
        created_by: authUserId ?? null,
      });

      if (mySiba?.id) {
        const allSibas = await getAllSibas();
        const refreshedAfterPlace = allSibas.find((s) => s.id === mySiba.id);
        if (refreshedAfterPlace) setMySiba(refreshedAfterPlace as ShibaType);
      }

      if (withVisit && mySiba?.id && !isBreederAccount) {
        await visitPlace("cafe", cafe.id, mySiba.id);
        const allSibas = await getAllSibas();
        const refreshed = allSibas.find((s) => s.id === mySiba.id);
        if (refreshed) setMySiba(refreshed as ShibaType);
      }
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось сохранить");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <h3>Добавить кафе/ресторан</h3>
      <Input label="Название" value={name} onChange={(e) => setName(e.target.value)} />
      <Input label="Адрес" value={address} onChange={(e) => setAddress(e.target.value)} />
      <input type="file" accept="image/*" onChange={onPhotoChange} />
      {!isBreederAccount ? (
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Checkbox checked={withVisit} onChange={(e) => setWithVisit(e.target.checked)} />
          Мой питомец был здесь
        </label>
      ) : null}
      {error && <span style={{ fontSize: 12, color: "#E95B47" }}>{error}</span>}
      <div style={{ display: "flex", gap: 10 }}>
        <Button variant="secondary" onClick={onClose} disabled={isSaving}>
          Отмена
        </Button>
        <Button onClick={handleSave} loading={isSaving}>
          Сохранить
        </Button>
      </div>
    </div>
  );
};
