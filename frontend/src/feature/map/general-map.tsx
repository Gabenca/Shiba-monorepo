import { YMapComponentsProvider, YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapZoomControl, YMapListener, YMapCustomClusterer, YMapMarker } from "ymap3-components";
import type { YMap as YMapType, LngLat } from "@yandex/ymaps3-types";
import type { Feature } from "@yandex/ymaps3-types/packages/clusterer";
import {
  useContext,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { AppContext } from "../../shared/context/app-context";
import { MySibaContext } from "../../shared/context/my-siba-context";
import { SibasContext } from "../../shared/context/sibas-context";
import { dialogPaperSx, swipeableDrawerPaperSx } from "../../shared/constants/drawer-styles";
import stls from "./map.module.sass";
import { useLocation } from "react-router-dom";
import { Dialog, SwipeableDrawer, useMediaQuery } from "@mui/material";
import { Siba } from "..";
import { MapVerificationOverlay } from "./map-verification-overlay";
import {
  jitterCoords,
  normalizeCoords,
  requestBrowserLocation,
  type ClusterItem,
  verifyFileToSibaPhoto,
  type HazardKind,
} from "./general-map.utils";
import { PlaceForm } from "./place-form";
import { fetchPlaces } from "./general-map.utils";
import type { Place } from "./place-types";
import { useQuery } from "@tanstack/react-query";
import { PlaceDetail } from "./place-detail";
import { HazardsFeature } from "./hazards-feature";
import { ClusterItemsOverlay } from "./cluster-items-overlay";
import { MapBottomControls } from "./map-bottom-controls";
import { PlaceKindPicker } from "./place-kind-picker";
import { MapAddMenu } from "./map-add-menu";
import {
  getSibaStatus,
  SHIBA_STATUSES,
} from "../../shared/utils/siba-status";

const ymapsApiKey = import.meta.env.VITE_YMAPS_API_KEY as string | undefined;

// placeIconHrefByKind is provided by utils

const placeColorByKind: Record<string, string> = {
  cafe: "#795548",
  park: "#4CAF50",
  groomer: "#2196F3",
};

const statusColorMap: Record<string, string> = {
  walk: "#4CAF50",
  home: "#2196F3",
  away: "#FF9800",
  lost: "#E53935",
};

export const GeneralMap = () => {
  const { authUserId, user } = useContext(AppContext);
  const { mySiba, setMySiba } = useContext(MySibaContext);
  const { sibaIns } = useContext(SibasContext);
  const mapRef = useRef<YMapType | null>(null);
  const verifyFileInputRef = useRef<HTMLInputElement | null>(null);
  const [clusterItems, setClusterItems] = useState<ClusterItem[] | null>(null);
  const location = useLocation();

  const [coordinates, setCoordinates] = useState<[number, number]>(() => {
    if (mySiba?.coordinates) {
      const n = normalizeCoords(mySiba.coordinates);
      if (n) return n;
    }
    return [55.75, 37.57];
  });
  const [isShowAccept, setIsShowAccept] = useState(true);
  const [isOpenSiba, setIsOpenSiba] = useState(() => {
    return Boolean(new URLSearchParams(location.search).get("siba"));
  });
  const [selectedSibaId, setSelectedSibaId] = useState<string | null>(() => {
    return new URLSearchParams(location.search).get("siba") ?? null;
  });
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [isVerifyLoading, setIsVerifyLoading] = useState(false);
  const [isMapLoading, setIsMapLoading] = useState(true);
  const isVerified = Boolean(mySiba?.photos || user?.invited_by_code);
  const isMobile = useMediaQuery("(max-width:600px)");
  const [isPlaceFormOpen, setIsPlaceFormOpen] = useState<
    null | "cafe" | "park" | "groomer"
  >(null);
  const [isPlacePickerOpen, setIsPlacePickerOpen] = useState(() => {
    return new URLSearchParams(location.search).get("add") === "1";
  });
  const [isHazardPickerOpen, setIsHazardPickerOpen] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<{
    kind: "cafe" | "park" | "groomer";
    place: Place;
  } | null>(null);
  const [addingHazardKind, setAddingHazardKind] = useState<HazardKind | null>(
    null,
  );
  const [pendingHazardCoords, setPendingHazardCoords] = useState<
    [number, number] | null
  >(null);

  // Disabled pulsing to avoid re-render flicker on the map
  const cafesQuery = useQuery({
    queryKey: ["places", "cafe"],
    queryFn: () => fetchPlaces("cafe"),
    enabled: isVerified,
  });
  const parksQuery = useQuery({
    queryKey: ["places", "park"],
    queryFn: () => fetchPlaces("park"),
    enabled: isVerified,
  });
  const groomersQuery = useQuery({
    queryKey: ["places", "groomer"],
    queryFn: () => fetchPlaces("groomer"),
    enabled: isVerified,
  });

  const cafeById = useMemo(
    () => new Map((cafesQuery.data ?? []).map((p) => [p.id, p])),
    [cafesQuery.data],
  );
  const parkById = useMemo(
    () => new Map((parksQuery.data ?? []).map((p) => [p.id, p])),
    [parksQuery.data],
  );
  const groomerById = useMemo(
    () => new Map((groomersQuery.data ?? []).map((p) => [p.id, p])),
    [groomersQuery.data],
  );

  const features = useMemo(() => {
    const result: Array<{
      type: "Feature";
      id: string;
      geometry: { type: "Point"; coordinates: [number, number] };
      properties: Record<string, unknown>;
    }> = [];

    for (const el of sibaIns) {
      if (!el.coordinates) continue;
      if (!(el.photos || el.is_verified)) continue;
      const normalized = normalizeCoords(el.coordinates);
      if (!normalized) continue;
      const status = getSibaStatus(el);
      const isBreederMarker = el.account_type === "breeder";
      const displayCoords = jitterCoords(normalized, el.siba_user_id ?? el.id);
      const hintLabel = status
        ? SHIBA_STATUSES.find((x) => x.id === status)?.label
        : undefined;
      const color = isBreederMarker
        ? "#9C27B0"
        : statusColorMap[status || ""] || "#E53935";

      result.push({
        type: "Feature",
        id: `siba-${el.id}`,
        geometry: {
          type: "Point",
          coordinates: [displayCoords[1], displayCoords[0]],
        },
        properties: {
          item_type: "siba",
          siba_id: el.id,
          color,
          title: hintLabel,
        },
      });
    }

    const addPlaces = (
      places: Place[],
      kind: "cafe" | "park" | "groomer",
    ) => {
      for (const p of places) {
        const norm = normalizeCoords(p.coordinates);
        if (!norm) continue;
        result.push({
          type: "Feature",
          id: `${kind}-${p.id}`,
          geometry: { type: "Point", coordinates: [norm[1], norm[0]] },
          properties: {
            item_type: "place",
            place_id: p.id,
            place_kind: kind,
            color: placeColorByKind[kind],
            title: p.name,
          },
        });
      }
    };

    addPlaces(cafesQuery.data ?? [], "cafe");
    addPlaces(parksQuery.data ?? [], "park");
    addPlaces(groomersQuery.data ?? [], "groomer");

    return result;
  }, [sibaIns, cafesQuery.data, parksQuery.data, groomersQuery.data]);

  const handleMarkerClick = (feature: {
    properties?: Record<string, unknown>;
  }) => {
    const props = feature.properties;
    if (!props) return;
    const itemType = props.item_type as string | undefined;
    if (itemType === "siba") {
      const sibaId = props.siba_id as string | undefined;
      if (sibaId) {
        setIsOpenSiba(true);
        setSelectedSibaId(sibaId);
      }
    } else if (itemType === "place") {
      const kind = props.place_kind as "cafe" | "park" | "groomer" | undefined;
      const placeId = props.place_id as string | undefined;
      if (!kind || !placeId) return;
      const place =
        kind === "cafe"
          ? cafeById.get(placeId)
          : kind === "park"
            ? parkById.get(placeId)
            : groomerById.get(placeId);
      if (place) {
        setSelectedPlace({ kind, place });
      }
    }
  };

  const handleClusterClick = (clusterFeatures: {
    properties?: Record<string, unknown>;
  }[]) => {
    const items: ClusterItem[] = [];
    for (const f of clusterFeatures) {
      const p = f.properties;
      if (!p) continue;
      const itemType = p.item_type as string | undefined;
      if (itemType === "siba") {
        const id = p.siba_id as string | undefined;
        if (id) items.push({ type: "siba", id });
      } else if (itemType === "place") {
        const kind = p.place_kind as "cafe" | "park" | "groomer" | undefined;
        const id = p.place_id as string | undefined;
        if (kind && id) items.push({ type: "place", kind, id });
      }
    }
    setClusterItems(items);
  };

  const handleVerifyClick = () => {
    setVerifyError(null);
    verifyFileInputRef.current?.click();
  };

  const handleVerifyFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    setIsVerifyLoading(true);
    setVerifyError(null);
    try {
      await verifyFileToSibaPhoto({
        event,
        authUserId,
        coordinates: coordinates as [number, number],
        mySiba,
        setMySiba: (next) => setMySiba(next),
        setVerifyError,
      });
    } catch (error: unknown) {
      setVerifyError(
        error instanceof Error
          ? `Не удалось пройти верификацию: ${error.message}`
          : "Не удалось пройти верификацию. Попробуйте еще раз.",
      );
    } finally {
      setIsVerifyLoading(false);
      event.target.value = "";
    }
  };

  return (
    <div className={stls.mapContainer}>
      <MapBottomControls
        isShowAccept={isShowAccept}
        onLocateUser={() =>
          requestBrowserLocation({ mapRef, setIsShowAccept, setCoordinates })
        }
      />
      <div
        className={
          isVerified ? stls.mapWrapper : `${stls.mapWrapper} ${stls.mapBlocked}`
        }
      >
        {ymapsApiKey ? (
          <YMapComponentsProvider apiKey={ymapsApiKey} onLoad={() => setIsMapLoading(false)}>
            <div style={{ height: "88vh", width: "100%" }}>
              <YMap
                ref={mapRef}
                location={{ center: [coordinates[1], coordinates[0]], zoom: 10 }}
              >
                <YMapDefaultSchemeLayer />
                <YMapDefaultFeaturesLayer />
                <YMapZoomControl />
                <YMapListener
                  onUpdate={(obj: { location: { center: LngLat; zoom: number } }) => {
                    const c = obj?.location?.center;
                    if (c) {
                      setCoordinates([c[1], c[0]]);
                    }
                  }}
                  onClick={(_object, event) => {
                    if (!addingHazardKind) return;
                    if (event?.coordinates) {
                      setPendingHazardCoords([event.coordinates[1], event.coordinates[0]]);
                    }
                  }}
                />
              {isVerified && (
                <>
                  <YMapCustomClusterer
                    gridSize={64}
                    features={features}
                    marker={(feature: Feature) => {
                      const props = feature.properties;
                      const color =
                        (props?.color as string | undefined) || "#E53935";
                      const title = props?.title as string | undefined;
                      return (
                        <YMapMarker
                          coordinates={feature.geometry.coordinates}
                          onClick={() => handleMarkerClick(feature)}
                        >
                          <div
                            style={{
                              width: 16,
                              height: 16,
                              borderRadius: "50%",
                              backgroundColor: color,
                              border: "2px solid white",
                              boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
                              cursor: "pointer",
                            }}
                            title={title}
                          />
                        </YMapMarker>
                      );
                    }}
                    cluster={(coordinates: LngLat, clusterFeatures: Feature[]) => (
                      <YMapMarker
                        coordinates={coordinates}
                        onClick={() => handleClusterClick(clusterFeatures)}
                      >
                        <div
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: "50%",
                            backgroundColor: "#E95B47",
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 12,
                            fontWeight: 700,
                            border: "2px solid white",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
                            cursor: "pointer",
                          }}
                        >
                          {clusterFeatures.length}
                        </div>
                      </YMapMarker>
                    )}
                  />
                  <HazardsFeature
                    addingKind={addingHazardKind}
                    setAddingKind={setAddingHazardKind}
                    pendingCoords={pendingHazardCoords}
                    setPendingCoords={setPendingHazardCoords}
                  />
                </>
              )}
            </YMap>
            </div>
          </YMapComponentsProvider>
        ) : (
          <div className={stls.verifyOverlay}>
            <div className={stls.verifyCard}>
              <h3>Карта недоступна</h3>
            </div>
          </div>
        )}
        {isMapLoading && (
          <div className={stls.mapLoadingOverlay}>
            <div className={stls.mapLoadingCard}>Загружаем карту...</div>
          </div>
        )}
      </div>
      {!isVerified && (
        <MapVerificationOverlay
          isVerifyLoading={isVerifyLoading}
          verifyError={verifyError}
          verifyFileInputRef={verifyFileInputRef}
          onVerifyClick={handleVerifyClick}
          onVerifyFileChange={handleVerifyFileChange}
        />
      )}
      {isVerified && (
        <MapAddMenu
          onAddPlace={() => setIsPlacePickerOpen(true)}
          onAddHazard={() => setIsHazardPickerOpen(true)}
        />
      )}
      <ClusterItemsOverlay
        open={Boolean(clusterItems)}
        items={clusterItems ?? []}
        sibaIns={sibaIns}
        cafes={cafesQuery.data ?? []}
        parks={parksQuery.data ?? []}
        groomers={groomersQuery.data ?? []}
        onClose={() => setClusterItems(null)}
        onOpenSiba={(sid) => {
          setClusterItems(null);
          setIsOpenSiba(true);
          setSelectedSibaId(sid);
        }}
        onOpenPlace={(kind, place) => {
          setClusterItems(null);
          setSelectedPlace({ kind, place });
        }}
      />
      {isMobile ? (
        <SwipeableDrawer
          elevation={0}
          anchor="bottom"
          open={isOpenSiba}
          onClose={() => {
            setIsOpenSiba(false);
            setSelectedSibaId(null);
          }}
          onOpen={() => {
            /* required by component, no-op */
          }}
          slotProps={{
            paper: {
              sx: {
                ...swipeableDrawerPaperSx,
                background: "#FFFCF5",
                boxShadow: "none",
                border: "none",
              },
            },
          }}
        >
          <div style={{ width: "100%" }}>
            {selectedSibaId && <Siba id={selectedSibaId} />}
          </div>
        </SwipeableDrawer>
      ) : (
        <Dialog
          open={isOpenSiba}
          onClose={() => {
            setIsOpenSiba(false);
            setSelectedSibaId(null);
          }}
          fullWidth
          maxWidth="xs"
          slotProps={{
            paper: {
              sx: {
                ...dialogPaperSx,
              },
            },
          }}
        >
          <div style={{ width: "100%" }}>
            {selectedSibaId && <Siba id={selectedSibaId} />}
          </div>
        </Dialog>
      )}
      <SwipeableDrawer
        elevation={0}
        anchor="bottom"
        open={isPlacePickerOpen}
        onOpen={() => {}}
        onClose={() => setIsPlacePickerOpen(false)}
        slotProps={{
          paper: {
            sx: {
              ...swipeableDrawerPaperSx,
              padding: "16px",
              background: "#FFFCF5",
              boxShadow: "none",
              border: "none",
            },
          },
        }}
      >
        <PlaceKindPicker
          onPick={(kind) => {
            setIsPlacePickerOpen(false);
            setIsPlaceFormOpen(kind);
          }}
        />
      </SwipeableDrawer>
      <SwipeableDrawer
        elevation={0}
        anchor="bottom"
        open={isHazardPickerOpen}
        onOpen={() => {}}
        onClose={() => setIsHazardPickerOpen(false)}
        slotProps={{
          paper: {
            sx: {
              ...swipeableDrawerPaperSx,
              padding: "16px",
              background: "#FFFCF5",
              boxShadow: "none",
              border: "none",
            },
          },
        }}
      >
        <div className={stls.hazardDrawer}>
          <button
            type="button"
            className={stls.hazardMenuItem}
            onClick={() => {
              setAddingHazardKind("doghunters");
              setPendingHazardCoords(null);
              setIsHazardPickerOpen(false);
            }}
          >
            <span className={`${stls.hazardBtn} ${stls.hazardBtnRed}`}>⚠️</span>
            <span className={stls.hazardMenuLabel}>Догхантеры</span>
          </button>
          <button
            type="button"
            className={stls.hazardMenuItem}
            onClick={() => {
              setAddingHazardKind("reagents");
              setPendingHazardCoords(null);
              setIsHazardPickerOpen(false);
            }}
          >
            <span className={`${stls.hazardBtn} ${stls.hazardBtnBlue}`}>
              🧪
            </span>
            <span className={stls.hazardMenuLabel}>Реагенты</span>
          </button>
          <button
            type="button"
            className={stls.hazardMenuItem}
            onClick={() => {
              setAddingHazardKind("salute");
              setPendingHazardCoords(null);
              setIsHazardPickerOpen(false);
            }}
          >
            <span className={`${stls.hazardBtn} ${stls.hazardBtnOrange}`}>
              🎆
            </span>
            <span className={stls.hazardMenuLabel}>Салют</span>
          </button>
        </div>
      </SwipeableDrawer>
      <SwipeableDrawer
        elevation={0}
        anchor="bottom"
        open={Boolean(isPlaceFormOpen)}
        onOpen={() => {}}
        onClose={() => setIsPlaceFormOpen(null)}
        slotProps={{
          paper: {
            sx: {
              ...swipeableDrawerPaperSx,
              background: "#FFFCF5",
              boxShadow: "none",
              border: "none",
            },
          },
        }}
      >
        {isPlaceFormOpen && (
          <PlaceForm
            kind={isPlaceFormOpen}
            onClose={() => setIsPlaceFormOpen(null)}
          />
        )}
      </SwipeableDrawer>
      <SwipeableDrawer
        elevation={0}
        anchor="bottom"
        open={Boolean(selectedPlace)}
        onOpen={() => {}}
        onClose={() => setSelectedPlace(null)}
        slotProps={{
          paper: {
            sx: {
              ...swipeableDrawerPaperSx,
              background: "#FFFCF5",
              boxShadow: "none",
              border: "none",
            },
          },
        }}
      >
        {selectedPlace && (
          <PlaceDetail kind={selectedPlace.kind} place={selectedPlace.place} />
        )}
      </SwipeableDrawer>
    </div>
  );
};
