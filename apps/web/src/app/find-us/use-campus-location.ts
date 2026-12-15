import { useEffect, useState } from "react";
import { campusFocusOutline, type MapPoint } from "./campus-map-geometry";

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
  const earthRadius = 6378137;
  const radiansPerDegree = Math.PI / 180;
  const referenceLatitude = 41.17722124072312;
  const referenceLongitude = -8.595768245480496;
  const latitudeRadians = latitude * radiansPerDegree;
  const referenceLatitudeRadians = referenceLatitude * radiansPerDegree;

  const east =
    (longitude - referenceLongitude) * radiansPerDegree * earthRadius;
  const south =
    (Math.asinh(Math.tan(referenceLatitudeRadians)) -
      Math.asinh(Math.tan(latitudeRadians))) *
    earthRadius;

  const maxSvgUnitsPerProjectedMeter = 0.9234527570712322;

  return {
    point: {
      x:
        367.11936516605317 +
        0.9004991094377129 * east +
        0.062251983586467025 * south,
      y:
        361.27819958445474 -
        0.0793404663916647 * east +
        0.9170853472082173 * south,
    },
    accuracyRadius:
      (accuracy * maxSvgUnitsPerProjectedMeter) / Math.cos(latitudeRadians),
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
