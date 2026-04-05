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
import {
  VirtualTourPlugin,
  type VirtualTourLink,
  type VirtualTourNode,
} from "@photo-sphere-viewer/virtual-tour-plugin";
import type { PanoramaNode } from "@/features/tour/types";
import { getIntroViewerOptions } from "./panoramaIntro";
import { getViewerMarkers } from "./panoramaMarkers";
import { logPrefix } from "./panoramaDiagnostics";
import { toTilesPanorama } from "./panoramaTiles";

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
  nodes,
  startNodeId,
  onIntroClick,
  onReplayIntro,
  onNodeChange,
  onPanoramaError,
}: {
  container: HTMLElement;
  nodes: PanoramaNode[];
  startNodeId: PanoramaNode["id"];
  onIntroClick: (pitch: number, yaw: number) => void;
  onReplayIntro: (viewer: PhotoSphereViewer) => void;
  onNodeChange: (nodeId: PanoramaNode["id"]) => void;
  onPanoramaError?: (error: unknown) => void;
}) {
  const initialNode =
    nodes.find((candidate) => candidate.id === startNodeId) ?? nodes[0];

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
          coordinates: initialNode?.gps,
          defaultZoom: 19,
          bearing: "0deg",
          size: {
            width: "280px",
            height: "220px",
          },
          position: ["bottom", "left"],
          visibleOnLoad: false,
          // minimizeOnHotspotClick: true,
        }),
        VirtualTourPlugin.withConfig({
          dataMode: "client",
          positionMode: "gps",
          renderMode: "3d",
          startNodeId,
          preload: false,
          transitionOptions: {
            showLoader: false,
            effect: "fade",
            rotation: true,
            speed: "20rpm",
          },
          nodes: nodes.map(toVirtualTourNode),
        }),
      ],
    });

    attachViewerDebugListeners(viewer, startNodeId);
    viewer.addEventListener("click", (event) => {
      onIntroClick(event.data.pitch, event.data.yaw);
    });
    viewer.addEventListener("panorama-error", (event) => {
      onPanoramaError?.(event.error);
    });

    const virtualTour = getVirtualTourPlugin(viewer);

    virtualTour?.addEventListener("node-changed", (event) => {
      onNodeChange(event.node.id as PanoramaNode["id"]);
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

export function getVirtualTourPlugin(viewer: PhotoSphereViewer) {
  return viewer.getPlugin<VirtualTourPlugin>(VirtualTourPlugin) ?? null;
}

export function getPlanPlugin(viewer: PhotoSphereViewer) {
  return viewer.getPlugin<PlanPlugin>("plan") ?? null;
}

function isTexturePosition(
  position: NonNullable<PanoramaNode["links"][number]["position"]>,
): position is Extract<NonNullable<PanoramaNode["links"][number]["position"]>, { textureX: number; textureY: number }> {
  return "textureX" in position;
}

function toVirtualTourLink(node: PanoramaNode, link: PanoramaNode["links"][number]): VirtualTourLink {
  const virtualTourLink: VirtualTourLink = {
    nodeId: link.nodeId,
  };

  if (link.position) {
    virtualTourLink.position = isTexturePosition(link.position)
      ? {
          textureX: link.position.textureX,
          textureY: link.position.textureY,
        }
      : {
          yaw: link.position.yaw,
          pitch: link.position.pitch,
        };
  }

  if (link.gps) {
    virtualTourLink.gps = link.gps;
  }

  if (link.tooltip) {
    virtualTourLink.data = {
      tooltip: link.tooltip,
      fromNodeId: node.id,
    };
  }

  return virtualTourLink;
}

function toVirtualTourNode(node: PanoramaNode): VirtualTourNode {
  return {
    id: node.id,
    panorama: toTilesPanorama(node.panorama),
    name: node.name,
    caption: node.caption,
    description: node.description,
    thumbnail: node.thumbnail,
    links: node.links.map((link) => toVirtualTourLink(node, link)),
    markers: getViewerMarkers(node),
    gps: node.gps,
    sphereCorrection: node.sphereCorrection,
    map: node.map,
    plan: node.plan,
    showInGallery: node.showInGallery,
    data: {
      nodeId: node.id,
    },
  };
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
