import type { Viewer as PhotoSphereViewer } from "@photo-sphere-viewer/core";
import {
  GalleryPlugin,
  type GalleryItem,
} from "@photo-sphere-viewer/gallery-plugin";
import type { PanoramaNode, PanoramaNodeId } from "@/features/tour/types";
import { toTilesPanorama } from "./panoramaTiles";

const GALLERY_ITEM_ATTRIBUTE = "data-psv-gallery-item";
const ACTIVE_GALLERY_ITEM_CLASS = "psv-gallery-item--active";
const GALLERY_ITEM_SELECTOR = ".psv-gallery-item";
const GALLERY_CONTAINER_SELECTOR = ".psv-gallery-container";

export function getGalleryPlugin(viewer: PhotoSphereViewer) {
  return viewer.getPlugin<GalleryPlugin>(GalleryPlugin) ?? null;
}

export function getGalleryItems(nodes: PanoramaNode[]): GalleryItem[] {
  return nodes.map((node) => ({
    id: node.id,
    name: node.name,
    panorama: toTilesPanorama(node.panorama),
    thumbnail: node.panorama.baseUrl,
    options: {
      caption: node.caption,
    },
  }));
}

export function syncGallery(
  viewer: PhotoSphereViewer,
  nodes: PanoramaNode[],
  activeNodeId: PanoramaNodeId,
  onSelect: (nodeId: PanoramaNodeId) => void,
) {
  const gallery = getGalleryPlugin(viewer);

  if (!gallery) {
    return;
  }

  if (nodes.length < 2) {
    gallery.setItems(null);
    gallery.hide();
    return;
  }

  gallery.setItems(getGalleryItems(nodes), (id) => {
    onSelect(String(id) as PanoramaNodeId);
  });
  gallery.show();
  syncGalleryActiveItem(viewer, activeNodeId);
}

export function syncGalleryActiveItem(
  viewer: PhotoSphereViewer,
  activeNodeId: PanoramaNodeId,
) {
  const galleryItems = viewer.container.querySelectorAll<HTMLElement>(
    `[${GALLERY_ITEM_ATTRIBUTE}]`,
  );

  galleryItems.forEach((galleryItem) => {
    galleryItem.classList.toggle(
      ACTIVE_GALLERY_ITEM_CLASS,
      galleryItem.getAttribute(GALLERY_ITEM_ATTRIBUTE) === activeNodeId,
    );
  });
}

export function installGalleryInteractionFix(viewer: PhotoSphereViewer) {
  const gallery = getGalleryPlugin(viewer);
  const galleryContainer = viewer.container.querySelector<HTMLElement>(
    GALLERY_CONTAINER_SELECTOR,
  );

  if (!gallery || !galleryContainer) {
    return () => {};
  }

  let restoreMousemove: boolean | null = null;

  const suspendViewerTouchPan = () => {
    if (restoreMousemove !== null) {
      return;
    }

    restoreMousemove = viewer.config.mousemove ?? true;

    if (restoreMousemove) {
      viewer.setOptions({ mousemove: false });
    }
  };

  const resumeViewerTouchPan = () => {
    if (restoreMousemove === null) {
      return;
    }

    viewer.setOptions({ mousemove: restoreMousemove });
    restoreMousemove = null;
  };

  const stopWheelPropagation = (event: WheelEvent) => {
    event.stopPropagation();
  };

  const keepGalleryOpenOnSelection = (event: MouseEvent) => {
    const galleryItem = (event.target as Element | null)?.closest(
      GALLERY_ITEM_SELECTOR,
    );

    if (!galleryItem) {
      return;
    }

    gallery.show();
  };

  galleryContainer.addEventListener("wheel", stopWheelPropagation);
  galleryContainer.addEventListener("click", keepGalleryOpenOnSelection);
  galleryContainer.addEventListener("touchstart", suspendViewerTouchPan, {
    passive: true,
  });
  galleryContainer.addEventListener("touchmove", suspendViewerTouchPan, {
    passive: true,
  });
  galleryContainer.addEventListener("touchend", resumeViewerTouchPan);
  galleryContainer.addEventListener("touchcancel", resumeViewerTouchPan);

  return () => {
    galleryContainer.removeEventListener("wheel", stopWheelPropagation);
    galleryContainer.removeEventListener("click", keepGalleryOpenOnSelection);
    galleryContainer.removeEventListener("touchstart", suspendViewerTouchPan);
    galleryContainer.removeEventListener("touchmove", suspendViewerTouchPan);
    galleryContainer.removeEventListener("touchend", resumeViewerTouchPan);
    galleryContainer.removeEventListener("touchcancel", resumeViewerTouchPan);
    resumeViewerTouchPan();
  };
}
