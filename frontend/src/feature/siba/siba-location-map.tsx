import { YMapComponentsProvider, YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapDefaultMarker } from "ymap3-components";
import {
  normalizeCoords,
} from "../map/general-map.utils";
import stls from "./siba-location-map.module.sass";

type SibaLocationMapProps = {
  coordinates: unknown;
  sibaIcon?: string | null;
};

const MAP_HEIGHT_PX = 200;

const ymapsApiKey = import.meta.env.VITE_YMAPS_API_KEY as string | undefined;

export const SibaLocationMap = ({
  coordinates,
  sibaIcon: _sibaIcon,
}: SibaLocationMapProps) => {
  const pos = normalizeCoords(coordinates);
  if (!ymapsApiKey || !pos) return null;

  const [lat, lon] = pos;

  return (
    <div className={stls.mapSnippet}>
      <div className={stls.mapSnippetTitle}>На карте</div>
      <div className={stls.mapBox}>
        <YMapComponentsProvider apiKey={ymapsApiKey}>
          <div style={{ width: "100%", height: MAP_HEIGHT_PX }}>
            <YMap
              location={{ center: [lon, lat], zoom: 14 }}
            >
              <YMapDefaultSchemeLayer />
              <YMapDefaultFeaturesLayer />
              <YMapDefaultMarker
                coordinates={[lon, lat]}
                color="#E53935"
              />
            </YMap>
          </div>
        </YMapComponentsProvider>
      </div>
    </div>
  );
};
