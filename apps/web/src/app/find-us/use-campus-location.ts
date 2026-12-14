import { useEffect, useState } from "react";
import {
  campusFocusOutline,
  campusWidth,
  initialView,
  type MapPoint,
} from "./campus-map-geometry";

export const locationMessages = {
  locating: "Getting your location…",
  located: "Your location is shown on the map.",
  outside: "You are outside the FEUP campus.",
  uncertain: "Your location is too imprecise to confirm you are on campus.",
  denied: "Location permission was denied.",
  unavailable: "Your location could not be determined.",
};

function projectLocation({
  latitude,
  longitude,
  accuracy,
}: GeolocationCoordinates) {
  const tilesPerWorld = 2 ** 18;
  const unitsPerTile = campusWidth / 5;
  const latitudeRadians = (latitude * Math.PI) / 180;
  const column = ((longitude + 180) / 360) * tilesPerWorld;
  const row =
    ((1 - Math.asinh(Math.tan(latitudeRadians)) / Math.PI) / 2) * tilesPerWorld;
  const unitsPerMeter =
    (tilesPerWorld * unitsPerTile) /
    (2 * Math.PI * 6378137 * Math.cos(latitudeRadians));

  return {
    point: {
      x: initialView.x + (column - 124809.8) * unitsPerTile,
      y: initialView.y + (row - 98110) * unitsPerTile,
    },
    accuracyRadius: accuracy * unitsPerMeter,
  };
}

function classifyCampusLocation(point: MapPoint, accuracyRadius: number) {
  const context = document.createElement("canvas").getContext("2d");
  if (!context || !Number.isFinite(accuracyRadius) || accuracyRadius < 0) {
    return "uncertain";
  }

  const boundary = new Path2D(campusFocusOutline);
  if (accuracyRadius > 0) {
    context.lineWidth = 2 * accuracyRadius;
    context.lineJoin = "round";
    if (context.isPointInStroke(boundary, point.x, point.y)) {
      return "uncertain";
    }
  }

  if (context.isPointInPath(boundary, point.x, point.y)) {
    return "located";
  }
  return "outside";
}

export function useCampusLocation(onLocated: (point: MapPoint) => void) {
  const [userLocation, setUserLocation] = useState<MapPoint | null>(null);
  const [locationStatus, setLocationStatus] = useState<
    keyof typeof locationMessages | null
  >(null);

  useEffect(
    function hideLocationResult() {
      if (!locationStatus || locationStatus === "locating") {
        return;
      }

      const timer = window.setTimeout(function clearLocationStatus() {
        setLocationStatus(null);
      }, 5000);

      return function cancelStatusTimeout() {
        window.clearTimeout(timer);
      };
    },
    [locationStatus],
  );

  function locateUser() {
    setUserLocation(null);
    if (!navigator.geolocation) {
      setLocationStatus("unavailable");
      return;
    }

    setLocationStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const { point, accuracyRadius } = projectLocation(coords);
        const status = classifyCampusLocation(point, accuracyRadius);
        setLocationStatus(status);

        if (status === "located") {
          setUserLocation(point);
          onLocated(point);
        }
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setLocationStatus("denied");
          return;
        }
        setLocationStatus("unavailable");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }

  return { locateUser, locationStatus, userLocation };
}
