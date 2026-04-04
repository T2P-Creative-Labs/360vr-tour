import { Viewer as PhotoSphereViewer } from "@photo-sphere-viewer/core";
import { AutorotatePlugin } from "@photo-sphere-viewer/autorotate-plugin";
import {
  EquirectangularTilesAdapter,
} from "@photo-sphere-viewer/equirectangular-tiles-adapter";
import { GalleryPlugin } from "@photo-sphere-viewer/gallery-plugin";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import type { PanoramaNode } from "@/features/tour/types";
import { getIntroViewerOptions } from "./panoramaIntro";
import { getViewerMarkers } from "./panoramaMarkers";
import { logPrefix } from "./panoramaDiagnostics";

export function createPanoramaViewer({
  container,
  nodeId,
  onIntroClick,
}: {
  container: HTMLElement;
  nodeId: string;
  onIntroClick: (pitch: number, yaw: number) => void;
}) {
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
    navbar: false,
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
    ],
  });

  attachViewerDebugListeners(viewer, nodeId);
  viewer.addEventListener("click", (event) => {
    onIntroClick(event.data.pitch, event.data.yaw);
  });

  return viewer;
}

export function getAutorotatePlugin(viewer: PhotoSphereViewer) {
  return viewer.getPlugin<AutorotatePlugin>(AutorotatePlugin) ?? null;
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
