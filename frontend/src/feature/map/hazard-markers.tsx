import { YMapDefaultMarker } from "ymap3-components";
import type { Hazard } from "./general-map.utils";

const hazardColorByKind: Record<string, string> = {
  doghunters: "#E53935",
  reagents: "#1E88E5",
  salute: "#FB8C00",
};

type Props = {
  hazards: Hazard[];
};

export const HazardMarkers = ({ hazards }: Props) => {
  return (
    <>
      {hazards.map((h) => (
        <YMapDefaultMarker
          key={`haz-${h.id}`}
          coordinates={[h.lon, h.lat]}
          title={
            h.kind === "doghunters"
              ? "Опасность: догхантеры"
              : h.kind === "reagents"
              ? "Опасность: реагенты/химия"
              : "Опасность: салют/шум"
          }
          color={hazardColorByKind[h.kind] ?? "#E53935"}
        />
      ))}
    </>
  );
};

