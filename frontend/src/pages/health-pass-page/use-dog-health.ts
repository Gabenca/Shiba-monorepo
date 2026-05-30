import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ShibaType } from "../../shared/types";
import {
  getWeights,
  addWeight as addWeightApi,
  getVaccination,
  updateVaccination,
  getTreatments,
  updateTreatments,
  getParasites,
  updateParasites,
  getFirstAid,
  updateFirstAid,
  getMedicalId,
  updateMedicalId,
} from "../../shared/api/health";
import type { WeightEntry, Vaccination, Treatment, Parasite, FirstAid, MedicalId } from "../../shared/api/health";

export type {
  WeightEntry,
  Vaccination as VaccRow,
  Treatment as TreatRow,
  Parasite as ParasiteSettingsRow,
  FirstAid as AidRow,
  MedicalId as MedicalIdRow,
};

const key = (sibaId?: string) => ["health-pass", sibaId ?? "none"] as const;

export const useDogHealth = (siba?: ShibaType) => {
  const sibaId = siba?.id;
  const queryClient = useQueryClient();

  const weightQuery = useQuery({
    queryKey: [...key(sibaId), "weight"],
    enabled: Boolean(sibaId),
    queryFn: async () => {
      if (!sibaId) return [];
      const data = await getWeights(sibaId);
      return data ?? [];
    },
  });

  const vaccQuery = useQuery({
    queryKey: [...key(sibaId), "vacc"],
    enabled: Boolean(sibaId),
    queryFn: async () => {
      if (!sibaId) return null;
      return getVaccination(sibaId);
    },
  });

  const treatmentsQuery = useQuery({
    queryKey: [...key(sibaId), "treatments"],
    enabled: Boolean(sibaId),
    queryFn: async () => {
      if (!sibaId) return null;
      return getTreatments(sibaId);
    },
  });

  const parasiteSettingsQuery = useQuery({
    queryKey: [...key(sibaId), "parasite-settings"],
    enabled: Boolean(sibaId),
    queryFn: async () => {
      if (!sibaId) return null;
      return getParasites(sibaId);
    },
  });

  const aidQuery = useQuery({
    queryKey: [...key(sibaId), "aid"],
    enabled: Boolean(sibaId),
    queryFn: async () => {
      if (!sibaId) return null;
      return getFirstAid(sibaId);
    },
  });

  const medicalIdQuery = useQuery({
    queryKey: [...key(sibaId), "medical-id"],
    enabled: Boolean(sibaId),
    queryFn: async () => {
      if (!sibaId) return null;
      return getMedicalId(sibaId);
    },
  });

  const refresh = async () => queryClient.invalidateQueries({ queryKey: key(sibaId) });

  const addWeight = useMutation({
    mutationFn: async (payload: { measured_at: string; weight_kg: number }) => {
      if (!sibaId) return;
      await addWeightApi(sibaId, payload.weight_kg);
    },
    onSuccess: refresh,
  });

  const setVaccDate = useMutation({
    mutationFn: async (payload: { key: "rabies_last_shot" | "complex_last_shot"; date: string }) => {
      if (!sibaId) return;
      const current = vaccQuery.data;
      await updateVaccination(sibaId, {
        rabies_last_shot: payload.key === "rabies_last_shot" ? (payload.date || null) : (current?.rabies_last_shot ?? null),
        complex_last_shot: payload.key === "complex_last_shot" ? (payload.date || null) : (current?.complex_last_shot ?? null),
      });
    },
    onSuccess: refresh,
  });

  const setTreatmentDate = useMutation({
    mutationFn: async (payload: { key: "ticks_last_treatment" | "worms_last_treatment"; date: string }) => {
      if (!sibaId) return;
      const current = treatmentsQuery.data;
      await updateTreatments(sibaId, {
        ticks_last_treatment: payload.key === "ticks_last_treatment" ? (payload.date || null) : (current?.ticks_last_treatment ?? null),
        worms_last_treatment: payload.key === "worms_last_treatment" ? (payload.date || null) : (current?.worms_last_treatment ?? null),
      });
    },
    onSuccess: refresh,
  });

  const setParasiteSettings = useMutation({
    mutationFn: async (payload: Parasite) => {
      if (!sibaId) return;
      await updateParasites(sibaId, payload);
    },
    onSuccess: refresh,
  });

  const setFirstAid = useMutation({
    mutationFn: async (payload: FirstAid) => {
      if (!sibaId) return;
      await updateFirstAid(sibaId, payload);
    },
    onSuccess: refresh,
  });

  const setMedicalId = useMutation({
    mutationFn: async (payload: MedicalId) => {
      if (!sibaId) return;
      await updateMedicalId(sibaId, payload);
    },
    onSuccess: refresh,
  });

  const isLoading =
    weightQuery.isLoading ||
    vaccQuery.isLoading ||
    treatmentsQuery.isLoading ||
    parasiteSettingsQuery.isLoading ||
    aidQuery.isLoading ||
    medicalIdQuery.isLoading;

  const hasUrgent = useMemo(() => {
    const now = new Date().getTime();
    const toLeft = (d: string | null, days: number) => {
      if (!d) return -1;
      const due = new Date(`${d}T00:00:00`).getTime() + days * 86400000;
      return Math.ceil((due - now) / 86400000);
    };
    const left = [
      toLeft(vaccQuery.data?.rabies_last_shot ?? null, 365),
      toLeft(vaccQuery.data?.complex_last_shot ?? null, 365),
      toLeft(treatmentsQuery.data?.ticks_last_treatment ?? null, 30),
      toLeft(treatmentsQuery.data?.worms_last_treatment ?? null, 90),
    ];
    return left.some((x) => x <= 14);
  }, [vaccQuery.data, treatmentsQuery.data]);

  return {
    weightQuery, vaccQuery, treatmentsQuery, parasiteSettingsQuery, aidQuery, medicalIdQuery,
    addWeight, setVaccDate, setTreatmentDate, setParasiteSettings, setFirstAid, setMedicalId,
    isLoading, hasUrgent,
  };
};
