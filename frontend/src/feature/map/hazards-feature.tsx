import { YMapDefaultMarker } from "ymap3-components";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { HazardMarkers } from "./hazard-markers";
import {
  fetchActiveHazards,
  insertHazard,
  type HazardKind,
} from "./general-map.utils";
import stls from "./map.module.sass";

const hazardColorByKind: Record<string, string> = {
  doghunters: "#E53935",
  reagents: "#1E88E5",
  salute: "#FB8C00",
};

type Props = {
  addingKind: HazardKind | null;
  setAddingKind: (k: HazardKind | null) => void;
  pendingCoords: [number, number] | null;
  setPendingCoords: (c: [number, number] | null) => void;
};

export const HazardsFeature = ({
  addingKind,
  setAddingKind,
  pendingCoords,
  setPendingCoords,
}: Props) => {
  const queryClient = useQueryClient();

  const hazardsQuery = useQuery({
    queryKey: ["hazards", "active"],
    queryFn: fetchActiveHazards,
    refetchOnWindowFocus: true,
    refetchInterval: false,
  });

  return (
    <>
      <HazardMarkers hazards={hazardsQuery.data ?? []} />
      {addingKind && pendingCoords && (
        <YMapDefaultMarker
          key="haz-pending"
          coordinates={[pendingCoords[1], pendingCoords[0]]}
          color={hazardColorByKind[addingKind] ?? "#E53935"}
        />
      )}
      {addingKind && pendingCoords && (
        <div className={stls.hazardConfirm}>
          <button
            type="button"
            className={`${stls.hazardConfirmButton} ${stls.hazardConfirmSave}`}
            onClick={() => {
              insertHazard({
                kind: addingKind!,
                lat: pendingCoords[0],
                lon: pendingCoords[1],
              })
                .then(() => {
                  setAddingKind(null);
                  setPendingCoords(null);
                  queryClient.invalidateQueries({ queryKey: ["hazards", "active"] });
                })
                .catch(() => {
                  setPendingCoords(null);
                });
            }}
          >
            Сохранить
          </button>
          <button
            type="button"
            className={stls.hazardConfirmButton}
            onClick={() => {
              setPendingCoords(null);
            }}
          >
            Отмена
          </button>
        </div>
      )}
    </>
  );
};

