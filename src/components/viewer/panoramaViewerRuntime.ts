import {
  Viewer as PhotoSphereViewer,
  type NavbarCustomButton,
} from "@photo-sphere-viewer/core";
import { AutorotatePlugin } from "@photo-sphere-viewer/autorotate-plugin";
import {
  EquirectangularTilesAdapter,
} from "@photo-sphere-viewer/equirectangular-tiles-adapter";
import { GalleryPlugin } from "@photo-sphere-viewer/gallery-plugin";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import type { PlanPlugin } from "@photo-sphere-viewer/plan-plugin";
import type { PanoramaNode } from "@/features/tour/types";
import { getIntroViewerOptions } from "./panoramaIntro";
import { getViewerMarkers } from "./panoramaMarkers";
import { logPrefix } from "./panoramaDiagnostics";

const REPLAY_INTRO_BUTTON_ID = "replay-intro";

const REPLAY_INTRO_ICON = `
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M12 5a7 7 0 1 1-6.32 4H3l3.5-3.5L10 9H7.73A5 5 0 1 0 12 7c1.15 0 2.22.39 3.08 1.04l1.42-1.42A6.94 6.94 0 0 0 12 5Z"
    />
  </svg>
`;

function getNavbarButtons(
  onReplayIntro: (viewer: PhotoSphereViewer) => void,
): Array<string | NavbarCustomButton> {
  return [
    "zoom",
    "move",
    "autorotate",
    // "gallery",
    {
      id: REPLAY_INTRO_BUTTON_ID,
      title: "Replay intro",
      className: "psv-replay-intro-button",
      content: REPLAY_INTRO_ICON,
      onClick: onReplayIntro,
    },
    "caption",
    "fullscreen",
  ];
}

export function createPanoramaViewer({
  container,
  nodeId,
  planCoordinates,
  onIntroClick,
  onReplayIntro,
}: {
  container: HTMLElement;
  nodeId: string;
  planCoordinates: PanoramaNode["plan"]["coordinates"];
  onIntroClick: (pitch: number, yaw: number) => void;
  onReplayIntro: (viewer: PhotoSphereViewer) => void;
}) {
  return loadPlanPlugin().then(({ PlanPlugin }) => {
  const viewer = new PhotoSphereViewer({
    container,
    adapter: [
      EquirectangularTilesAdapter,
      {
        antialias: true,
        baseBlur: false,
        resolution: 256,
        showErrorTile: true,
      },
    ],
    mousewheelCtrlKey: true,
    touchmoveTwoFingers: true,
    navbar: getNavbarButtons(onReplayIntro),
    ...getIntroViewerOptions(),
    plugins: [
      AutorotatePlugin.withConfig({
        autostartDelay: 0,
        autostartOnIdle: false,
        autorotatePitch: 0,
      }),
      GalleryPlugin.withConfig({
        hideOnClick: false,
        visibleOnLoad: true,
        thumbnailSize: {
          width: 220,
          height: 124,
        },
      }),
      MarkersPlugin.withConfig({
        clickEventOnMarker: true,
        defaultHoverScale: true,
      }),
      PlanPlugin.withConfig({
        coordinates: planCoordinates,
        defaultZoom: 19,
        bearing: "0deg",
        size: {
          width: "280px",
          height: "220px",
        },
        position: ["bottom", "left"],
        visibleOnLoad: false,
        minimizeOnHotspotClick: true,
      }),
    ],
  });

  attachViewerDebugListeners(viewer, nodeId);
  viewer.addEventListener("click", (event) => {
    onIntroClick(event.data.pitch, event.data.yaw);
  });

  return viewer;
  });
}

function loadPlanPlugin() {
  return import("@photo-sphere-viewer/plan-plugin");
}

export function getAutorotatePlugin(viewer: PhotoSphereViewer) {
  return viewer.getPlugin<AutorotatePlugin>(AutorotatePlugin) ?? null;
}

export function getPlanPlugin(viewer: PhotoSphereViewer) {
  return viewer.getPlugin<PlanPlugin>("plan") ?? null;
}

export function syncMarkers(viewer: PhotoSphereViewer, node: PanoramaNode) {
  const markersPlugin = viewer.getPlugin<MarkersPlugin>(MarkersPlugin);

  if (!markersPlugin) {
    return;
  }

  const markers = getViewerMarkers(node);

  markersPlugin.setMarkers(markers);
  markersPlugin.showAllMarkers();
}

export function syncPlan(viewer: PhotoSphereViewer, node: PanoramaNode) {
  const planPlugin = getPlanPlugin(viewer);

  if (!planPlugin) {
    return;
  }

  planPlugin.setCoordinates(node.plan.coordinates);
  planPlugin.setActiveHotspot(null);
}

function attachViewerDebugListeners(viewer: PhotoSphereViewer, nodeId: string) {
  viewer.addEventListener("ready", () => {
    console.info(logPrefix(nodeId), "event ready");
  });
  viewer.addEventListener("panorama-load", (event) => {
    console.info(logPrefix(nodeId), "event panorama-load", event.panorama);
  });
  viewer.addEventListener("load-progress", (event) => {
    console.info(logPrefix(nodeId), "event load-progress", event.progress);
  });
  viewer.addEventListener("panorama-loaded", () => {
    console.info(logPrefix(nodeId), "event panorama-loaded");
  });
  viewer.addEventListener("panorama-error", (event) => {
    console.error(logPrefix(nodeId), "event panorama-error", event.error);
  });
}
