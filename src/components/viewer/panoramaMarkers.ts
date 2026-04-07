import type { MarkerConfig } from "@photo-sphere-viewer/markers-plugin";
import type {
  GpsCoordinates,
  MarkerTooltip,
  MarkerPosition,
  PanoramaNode,
  TourMarker,
} from "@/features/tour/types";

export type ViewerMarkerConfig = MarkerConfig & {
  gps?: GpsCoordinates;
};

function isTexturePosition(position: MarkerPosition): position is Extract<MarkerPosition, { textureX: number; textureY: number }> {
  return "textureX" in position;
}

function toPluginPosition(position: MarkerPosition) {
  if (isTexturePosition(position)) {
    return {
      textureX: position.textureX,
      textureY: position.textureY,
    };
  }

  return {
    yaw: position.yaw,
    pitch: position.pitch,
  };
}

function getTooltipContent(tooltip: MarkerTooltip | undefined) {
  if (typeof tooltip === "string") {
    return tooltip;
  }

  return tooltip?.content;
}

function hasPolygon(marker: TourMarker): marker is TourMarker & { polygon: NonNullable<TourMarker["polygon"]> } {
  return Array.isArray(marker.polygon);
}

function getMarkerLabel(marker: TourMarker) {
  return getTooltipContent(marker.tooltip) ?? marker.id;
}

function getMarkerPanelContent(marker: TourMarker) {
  if (marker.content) {
    return marker.content;
  }

  if (marker.html && !hasPolygon(marker)) {
    return marker.html;
  }

  return `<div class="tour-marker-panel-copy">${getMarkerLabel(marker)}</div>`;
}

function getMarkerVisual(marker: TourMarker) {
  if (hasPolygon(marker)) {
    return {
      polygon: marker.polygon,
      ...(marker.svgStyle ? { svgStyle: marker.svgStyle } : {}),
    };
  }

  if (marker.image) {
    return {
      image: marker.image,
      size: marker.size ?? {
        width: 32,
        height: 32,
      },
    };
  }

  const label = getMarkerLabel(marker);

  return {
    html: `<button type="button" class="tour-marker-dot" aria-label="${label}"><span class="tour-marker-dot__core"></span><span class="tour-marker-dot__label">${label}</span></button>`,
    size: marker.size ?? {
      width: 140,
      height: 44,
    },
    className: "tour-marker",
    scale: {
      zoom: [0.75, 1.2] as [number, number],
    },
  };
}

function toViewerMarker(marker: TourMarker): ViewerMarkerConfig {
  const markerVisual = getMarkerVisual(marker);
  const markerPosition = marker.gps
    ? { gps: marker.gps }
    : hasPolygon(marker)
      ? {}
    : {
        position: toPluginPosition(
          marker.position ?? { yaw: "0deg", pitch: "0deg" },
        ),
      };

  return {
    id: marker.id,
    ...markerPosition,
    ...markerVisual,
    ...(hasPolygon(marker)
      ? {}
      : { anchor: marker.anchor ?? "center center" }),
    tooltip: marker.tooltip,
    content: getMarkerPanelContent(marker),
    hideList: true,
    visible: true,
    zIndex: 30,
    data: {
      ...marker.data,
      ...(marker.map ? { map: marker.map } : {}),
      ...(marker.plan ? { plan: marker.plan } : {}),
    },
  };
}

export function getViewerMarkers(node: PanoramaNode): ViewerMarkerConfig[] {
  return node.markers.map(toViewerMarker);
}
