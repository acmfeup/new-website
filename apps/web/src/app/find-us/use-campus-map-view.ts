import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
  type WheelEvent,
} from "react";
import {
  campusHeight,
  campusWidth,
  initialView,
  type MapPoint,
  mapWidth,
  restrictView,
} from "./campus-map-geometry";

export function useCampusMapView() {
  const [view, setView] = useState({
    x: initialView.x + campusWidth / 2,
    y: initialView.y + campusHeight / 2,
    zoom: 0,
  });
  const [viewport, setViewport] = useState({
    width: campusWidth,
    height: campusHeight,
  });
  const aspectRatio = viewport.width / viewport.height;
  const svgRef = useRef<SVGSVGElement>(null);
  const [pin, setPin] = useState<MapPoint | null>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    moved: boolean;
    vertex?: string;
  } | null>(null);
  const baseWidth = Math.min(mapWidth, campusHeight * aspectRatio);
  const baseHeight = Math.min(campusHeight, mapWidth / aspectRatio);
  const minZoom =
    Math.min(baseWidth / mapWidth, baseHeight / campusHeight) * 0.9;
  const zoom = Math.max(minZoom, view.zoom);
  const width = baseWidth / zoom;
  const height = baseHeight / zoom;
  const visible = restrictView(
    view.x - width / 2,
    view.y - height / 2,
    width,
    height,
  );

  useEffect(function observeMapSize() {
    const svg = svgRef.current;
    if (!svg) {
      return;
    }

    const observer = new ResizeObserver(function updateAspectRatio(entries) {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) {
        setViewport({ width, height });
      }
    });
    observer.observe(svg);
    return function stopObservingMapSize() {
      observer.disconnect();
    };
  }, []);

  function changeZoom(factor: number) {
    setView(function zoomView(current) {
      const zoom = Math.min(
        48,
        Math.max(minZoom, Math.max(minZoom, current.zoom) * factor),
      );
      return { ...current, zoom };
    });
  }

  function zoomIn() {
    changeZoom(1.25);
  }

  function zoomOut() {
    changeZoom(0.8);
  }

  function handleWheel(event: Pick<WheelEvent, "ctrlKey" | "deltaY">) {
    if (event.ctrlKey) {
      return;
    }
    if (event.deltaY < 0) {
      zoomIn();
    } else if (event.deltaY > 0) {
      zoomOut();
    }
  }

  function startDrag(event: PointerEvent<SVGSVGElement>) {
    if (!event.isPrimary || event.button !== 0) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      vertex:
        (event.target as Element)
          .closest("[data-vertex]")
          ?.getAttribute("data-vertex") || undefined,
    };
  }

  function moveDrag(event: PointerEvent<SVGSVGElement>) {
    const previous = drag.current;
    const transform = event.currentTarget.getScreenCTM();
    if (!previous || previous.id !== event.pointerId || !transform) {
      return;
    }
    if (
      !previous.moved &&
      Math.hypot(event.clientX - previous.x, event.clientY - previous.y) < 5
    ) {
      return;
    }
    const dx = (event.clientX - previous.x) / transform.a;
    const dy = (event.clientY - previous.y) / transform.d;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: true,
    };
    panBy(-dx, -dy);
  }

  function panBy(dx: number, dy: number) {
    setView(function panView(current) {
      const currentZoom = Math.max(minZoom, current.zoom);
      const width = baseWidth / currentZoom;
      const height = baseHeight / currentZoom;
      const visible = restrictView(
        current.x - width / 2,
        current.y - height / 2,
        width,
        height,
      );
      const next = restrictView(visible.x + dx, visible.y + dy, width, height);
      return { ...current, x: next.x + width / 2, y: next.y + height / 2 };
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    if (panInDirection(event.key)) {
      event.preventDefault();
    }
  }

  function panInDirection(key: string) {
    const step = (40 * width) / viewport.width;
    switch (key) {
      case "ArrowLeft":
        panBy(-step, 0);
        break;
      case "ArrowRight":
        panBy(step, 0);
        break;
      case "ArrowUp":
        panBy(0, -step);
        break;
      case "ArrowDown":
        panBy(0, step);
        break;
      default:
        return false;
    }
    return true;
  }

  function endDrag(event: PointerEvent<SVGSVGElement>) {
    if (drag.current?.id === event.pointerId) {
      drag.current = null;
    }
  }

  function placePin(
    event: PointerEvent<SVGSVGElement>,
    inspect: (id?: string) => void,
  ) {
    const gesture = drag.current;
    const transform = event.currentTarget.getScreenCTM();
    if (
      gesture?.id === event.pointerId &&
      !gesture.moved &&
      event.button === 0 &&
      transform
    ) {
      inspect(gesture.vertex);
      if (gesture.vertex) {
        endDrag(event);
        return;
      }
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
        transform.inverse(),
      );
      setPin({ x: point.x, y: point.y });
    }
    endDrag(event);
  }

  function centerOn(point: MapPoint) {
    setView((current) => ({ ...current, ...point }));
  }

  return {
    centerOn,
    svgRef,
    viewportWidth: viewport.width,
    visible,
    width,
    height,
    pin,
    zoom,
    canZoomIn: view.zoom < 48,
    canZoomOut: zoom > minZoom,
    zoomIn,
    zoomOut,
    handleWheel,
    handleKeyDown,
    panInDirection,
    startDrag,
    moveDrag,
    endDrag,
    placePin,
  };
}
