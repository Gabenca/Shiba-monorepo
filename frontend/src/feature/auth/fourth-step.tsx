import { YMaps, Map, Placemark, SearchControl } from "@mr-igorinni/react-yandex-maps-fork";
import { useRef, useState, useContext, type FC, type FormEvent } from "react";
import { IconPawButton } from "../../shared/icons/IconPawButton";
import stls from "./auth.module.sass";
import { Button, IconButton } from "../../shared/ui";
import { register } from "../../shared/api/auth";
import { api } from "../../shared/api/client";
import { useNavigate } from "react-router-dom";
import { PATH } from "../../shared/constants/path";
import { IconMap } from "../../shared/icons/IconMap";
import { AppContext } from "../../shared/context/app-context";
import {
  generatePromoCode,
  linkUsersByInviteCode,
  normalizePromoCode,
} from "../../shared/api/referrals";
import { IconRight } from "../../shared/icons";
import { DEFAULT_MAP_CENTER, getYmapsApiKey } from "./fourth-step.constants";
import type { FourthStepProps, MapActionTickEvent } from "./fourth-step.types";
import {
  buildSibaRow,
  buildUsersUpsertRow,
  ensureBreederKennelLinked,
  uploadKennelLogoToSiba,
} from "./fourth-step.utils";

const ymapsApiKey = getYmapsApiKey();

export const FourthStep: FC<FourthStepProps> = ({
  setActiveStep,
  formData,
  authMethod,
  accountType = "owner",
  kennelLogoFile = null,
}) => {
  const [coordinates, setCoordinates] = useState<number[]>([
    DEFAULT_MAP_CENTER[0],
    DEFAULT_MAP_CENTER[1],
  ]);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAccept, setIsAccept] = useState(false);

  const mapRef = useRef<ymaps.Map | undefined>(undefined);
  const navigate = useNavigate();
  const { checkAuth } = useContext(AppContext);

  const prevStep = accountType === "breeder" ? 2 : 3;

  const getLocation = (event: FormEvent<HTMLElement>) => {
    event.preventDefault();
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsAccept(true);
        setCoordinates([position.coords.latitude, position.coords.longitude]);
        if (position.coords.latitude) {
          mapRef?.current?.setCenter(
            [position.coords.latitude, position.coords.longitude],
            14,
            {
              duration: 500,
              timingFunction: "ease-in-out",
            },
          );
        }
      },
      (err) => {
        setError(err.message);
      },
    );
  };

  function onActionTickComplete(e: MapActionTickEvent) {
    const projection = e.get("target").options.get("projection");
    const { globalPixelCenter, zoom } = e.get("tick");
    setCoordinates(projection.fromGlobalPixels(globalPixelCenter, zoom));
    if (!isAccept) {
      setIsAccept(true);
    }
  }

  const handleRegister = async () => {
    setError(null);
    setSuccessMessage(null);
    setIsLoading(true);
    try {
      if (coordinates) {
        const inviteCode = formData.inviteCode
          ? normalizePromoCode(formData.inviteCode)
          : "";
        const promoCode = generatePromoCode();

        if (authMethod === "email") {
          try {
            const authRes = await register({
              email: formData.email,
              password: formData.password,
              nickname: formData.nickname,
              tgname: formData.tgname,
              is_show_tgname: formData.isShowTgName,
              invited_by_code: inviteCode,
              siba_name: formData.sibaname,
              siba_icon: formData.icon,
              siba_gender: formData.gender,
              coordinates,
              account_type: accountType,
              ...(accountType === "breeder"
                ? {
                    kennel_name: formData.sibaname.trim(),
                    kennel_city: formData.kennelCity,
                    kennel_prefix: formData.kennelPrefix,
                  }
                : {}),
            });

            const sessionUserId = authRes.user.user_id;

            if (accountType === "breeder") {
              const { error: kennelErr } = await ensureBreederKennelLinked(
                sessionUserId,
                sessionUserId, // sibaId will be resolved on backend; use userId as placeholder
                formData,
                coordinates,
              );
              if (kennelErr) {
                setError(kennelErr);
                return;
              }

              if (kennelLogoFile) {
                const { error: logoErr } = await uploadKennelLogoToSiba(
                  sessionUserId,
                  sessionUserId, // placeholder
                  kennelLogoFile,
                );
                if (logoErr) {
                  // kennel logo upload failed, non-critical
                }
              }
            }

            await linkUsersByInviteCode(inviteCode);

            await checkAuth();
            navigate(PATH.Home);
          } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "";
            if (message.toLowerCase().includes("email rate limit exceeded")) {
              setSuccessMessage(
                "Регистрация прошла успешно. Мы отправили письмо на email — подтвердите его и затем войдите в аккаунт.",
              );
            } else {
              setError(message);
            }
          }
          return;
        }

        const me = await api.get<{ user_id?: string; email?: string }>("/users/me");
        const userId = me?.user_id;
        const email = me?.email ?? formData.email;

        if (!userId) {
          setError("Нет активной сессии. Сначала выполните вход в Telegram.");
          return;
        }

        await api.post("/users", buildUsersUpsertRow(userId, email, formData, accountType, promoCode, inviteCode));
        const sibaRow = await api.post<{ id?: string }>("/sibas", buildSibaRow(userId, formData, accountType, coordinates));

        if (accountType === "breeder" && sibaRow?.id) {
          const { error: kennelErr } = await ensureBreederKennelLinked(
            userId,
            sibaRow.id,
            formData,
            coordinates,
          );
          if (kennelErr) {
            setError(kennelErr);
            return;
          }
        }

        if (accountType === "breeder" && kennelLogoFile && sibaRow?.id) {
          const { error: logoErr } = await uploadKennelLogoToSiba(
            userId,
            sibaRow.id,
            kennelLogoFile,
          );
          if (logoErr) {
            console.warn("Kennel logo upload failed:", logoErr);
          }
        }

        await linkUsersByInviteCode(inviteCode);

        await checkAuth();
        navigate(PATH.Home);
      } else {
        setError("Заполните все поля");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка регистрации");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={stls.stepContainer}>
      <div className={stls.coordinateCard}>
        <h1 style={{ fontSize: "28px" }}>Ваша локация</h1>
        Подтвердите ваше местоположение для быстрого поиска друзей рядом
      </div>
      {ymapsApiKey ? (
        <YMaps query={{ apikey: ymapsApiKey }}>
          <Map
            instanceRef={mapRef}
            onActionTickComplete={onActionTickComplete}
            modules={["control.ZoomControl"]}
            defaultState={{
              center: coordinates,
              zoom: 10,
              controls: ["zoomControl"],
            }}
            width="100%"
          >
            <SearchControl options={{ float: "right", noPlacemark: true }} />

            <Placemark
              geometry={coordinates}
              modules={["geoObject.addon.balloon"]}
              options={{
                iconLayout: "default#image",
                iconImageHref: "sibka-icon.png",
                iconImageSize: [42, 42],
              }}
            />
          </Map>
        </YMaps>
      ) : (
        <span style={{ fontSize: "12px", color: "#E95B47" }}>
          Не задан ключ карты. Добавьте VITE_YMAPS_API_KEY в env.
        </span>
      )}
      {error && (
        <span style={{ fontSize: "12px", color: "#E95B47" }}>{error}</span>
      )}
      {successMessage && (
        <span style={{ fontSize: "12px", color: "#2BB26E" }}>
          {successMessage}
        </span>
      )}
      <div style={{ display: "flex", gap: "16px" }}>
        <IconButton
          onClick={() => setActiveStep(prevStep)}
          variant="secondary"
          size="large"
          icon={
            <span style={{ display: "flex", transform: "rotate(-180deg)" }}>
              <IconRight />
            </span>
          }
        />
        {isAccept ? (
          <Button
            style={{ width: "100%" }}
            iconRight={<IconPawButton />}
            size="large"
            onClick={handleRegister}
            loading={isLoading}
          >
            Зарегистрироваться
          </Button>
        ) : (
          <Button
            style={{ width: "100%" }}
            onClick={getLocation}
            iconRight={<IconMap />}
            size="large"
          >
            Подтвердить
          </Button>
        )}
      </div>
    </div>
  );
};
