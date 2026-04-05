import type { MarkerConfig } from "@photo-sphere-viewer/markers-plugin";
import type { MarkerPosition, PanoramaNode, TourMarker } from "@/features/tour/types";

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

function getMarkerLabel(marker: TourMarker) {
  return marker.tooltip ?? marker.id;
}

function getMarkerPanelContent(marker: TourMarker) {
  if (marker.html) {
    return marker.html;
  }

  return `<div class="tour-marker-panel-copy">${getMarkerLabel(marker)}</div>`;
}

function toViewerMarker(marker: TourMarker): MarkerConfig {
  const label = getMarkerLabel(marker);

  return {
    id: marker.id,
    position: toPluginPosition(marker.position),
    html: `<button type="button" class="tour-marker-dot" aria-label="${label}"><span class="tour-marker-dot__core"></span><span class="tour-marker-dot__label">${label}</span></button>`,
    // html: `<div class="tour-marker-dot__pulse">abc</div>`,
    anchor: "center center",
    size: {
      width: 140,
      height: 44,
    },
    className: "tour-marker",
    // tooltip: {
    //   content: label,
    //   position: "top center",
    //   trigger: "hover",
    // },
    content: getMarkerPanelContent(marker),
    hideList: true,
    visible: true,
    zIndex: 30,
    scale: {
      zoom: [0.75, 1.2],
    },
    data: {
      ...marker.data,
      ...(marker.map ? { map: marker.map } : {}),
      ...(marker.plan ? { plan: marker.plan } : {}),
    },
  };
}

export function getViewerMarkers(node: PanoramaNode): MarkerConfig[] {
  return node.markers.map(toViewerMarker);
}
