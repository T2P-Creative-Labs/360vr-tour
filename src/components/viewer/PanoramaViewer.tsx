'use client';

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Viewer as PhotoSphereViewer } from "@photo-sphere-viewer/core";
import type { PanoramaNode, PanoramaNodeId } from "@/features/tour/types";
import {
  logPrefix,
  preflightPanoramaAssets,
  stringifyError,
} from "./panoramaDiagnostics";
import { syncGallery } from "./panoramaGallery";
import { runIntroAnimation } from "./panoramaIntro";
import { getPanoramaKey, getRetinaMinLevelWidth, toTilesPanorama } from "./panoramaTiles";
import {
  createPanoramaViewer,
  getAutorotatePlugin,
  syncPlan,
  syncMarkers,
} from "./panoramaViewerRuntime";
import styles from "./PanoramaViewer.module.css";

type PanoramaViewerProps = {
  node: PanoramaNode;
  galleryNodes?: PanoramaNode[];
  className?: string;
  style?: CSSProperties;
  defaultZoomLevel?: number;
  onReady?: (viewer: PhotoSphereViewer) => void;
  onLoadError?: (error: unknown) => void;
};

const LOAD_TIMEOUT_MS = 12000;

export function PanoramaViewer({
  node,
  galleryNodes,
  className,
  style,
  defaultZoomLevel = 50,
  onReady,
  onLoadError,
}: PanoramaViewerProps) {
  const availableNodes = galleryNodes?.length ? galleryNodes : [node];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<PhotoSphereViewer | null>(null);
  const currentPanoramaKeyRef = useRef<string | null>(null);
  const loadingPanoramaKeyRef = useRef<string | null>(null);
  const loadTimeoutRef = useRef<number | null>(null);
  const introCompletedRef = useRef(false);
  const introAnimationRef = useRef<ReturnType<typeof runIntroAnimation> | null>(null);
  const loadAttemptRef = useRef(0);
  const [activeNode, setActiveNode] = useState(node);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setActiveNode(node);
  }, [node]);

  const clearLoadTimeout = useEffectEvent(() => {
    if (loadTimeoutRef.current !== null) {
      window.clearTimeout(loadTimeoutRef.current);
      loadTimeoutRef.current = null;
    }
  });

  const startIntro = useEffectEvent((viewer: PhotoSphereViewer, targetPitch = 0, targetYaw = 0) => {
    introAnimationRef.current?.cancel();

    const autorotate = getAutorotatePlugin(viewer);

    introAnimationRef.current = runIntroAnimation({
      viewer,
      autorotate,
      targetPitch,
      targetYaw,
      targetZoomLevel: defaultZoomLevel,
    });

    void introAnimationRef.current.then((completed) => {
      if (completed) {
        introCompletedRef.current = true;
      }
    });
  });

  const handleReady = useEffectEvent((viewer: PhotoSphereViewer) => {
    console.info(logPrefix(activeNode.id), "viewer ready");
    onReady?.(viewer);
  });

  const handleLoadError = useEffectEvent((error: unknown) => {
    clearLoadTimeout();
    setErrorMessage(
      `Could not load panorama ${activeNode.id}. ${stringifyError(error)}`,
    );
    console.error(logPrefix(activeNode.id), "load error", error);
    onLoadError?.(error);
  });

  const handleGallerySelect = useEffectEvent((nodeId: PanoramaNodeId) => {
    const nextNode = availableNodes.find((candidate) => candidate.id === nodeId);

    if (!nextNode || nextNode.id === activeNode.id) {
      return;
    }

    setActiveNode(nextNode);
  });

  const syncViewerGallery = useEffectEvent((viewer: PhotoSphereViewer) => {
    syncGallery(viewer, availableNodes, activeNode.id, handleGallerySelect);
  });

  const loadNode = useEffectEvent(async (viewer: PhotoSphereViewer) => {
    const nextPanoramaKey = getPanoramaKey(activeNode);

    if (
      currentPanoramaKeyRef.current === nextPanoramaKey ||
      loadingPanoramaKeyRef.current === nextPanoramaKey
    ) {
      return;
    }

    const attemptId = loadAttemptRef.current + 1;

    loadingPanoramaKeyRef.current = nextPanoramaKey;
    loadAttemptRef.current = attemptId;
    clearLoadTimeout();
    setErrorMessage(null);
    loadTimeoutRef.current = window.setTimeout(() => {
      if (loadAttemptRef.current !== attemptId) {
        return;
      }

      setErrorMessage(
        `Panorama ${activeNode.id} is taking too long to load. Verify tile metadata and generated files under /public/tour/${activeNode.id}/tiles.`,
      );
    }, LOAD_TIMEOUT_MS);

    try {
      await preflightPanoramaAssets(activeNode);

      const panoramaConfig = toTilesPanorama(activeNode.panorama);

      await viewer.setPanorama(panoramaConfig, {
        caption: activeNode.caption,
        showLoader: false,
      });
      if (loadAttemptRef.current !== attemptId) {
        return;
      }

      syncPlan(viewer, activeNode);
      syncMarkers(viewer, activeNode);
      syncViewerGallery(viewer);
      if (!introCompletedRef.current) {
        startIntro(viewer);
      }
      clearLoadTimeout();
      loadingPanoramaKeyRef.current = null;
      setErrorMessage(null);
      currentPanoramaKeyRef.current = nextPanoramaKey;
      console.info(logPrefix(activeNode.id), "setPanorama resolved");
    } catch (error) {
      loadingPanoramaKeyRef.current = null;
      handleLoadError(error);
    }
  });

  useEffect(() => {
    const container = containerRef.current;
    let isDisposed = false;
    let createdViewer: PhotoSphereViewer | null = null;

    if (!container) {
      return;
    }

    void createPanoramaViewer({
      container,
      nodeId: node.id,
      planCoordinates: node.plan.coordinates,
      onIntroClick: (pitch, yaw) => {
        const activeViewer = viewerRef.current;

        if (activeViewer && !introCompletedRef.current) {
          startIntro(activeViewer, pitch, yaw);
        }
      },
      onReplayIntro: (viewerInstance) => {
        if (!currentPanoramaKeyRef.current) {
          return;
        }

        startIntro(viewerInstance);
      },
    }).then((viewer) => {
      if (isDisposed) {
        viewer.destroy();
        return;
      }

      createdViewer = viewer;
      viewerRef.current = viewer;
      syncViewerGallery(viewer);
      handleReady(viewer);
      void loadNode(viewer);
    });

    return () => {
      isDisposed = true;
      viewerRef.current = null;
      currentPanoramaKeyRef.current = null;
      loadingPanoramaKeyRef.current = null;
      introAnimationRef.current?.cancel();
      clearLoadTimeout();
      createdViewer?.destroy();
    };
  }, [defaultZoomLevel]);

  useEffect(() => {
    const viewer = viewerRef.current;
    const nextPanoramaKey = getPanoramaKey(activeNode);

    if (
      !viewer ||
      currentPanoramaKeyRef.current === nextPanoramaKey ||
      loadingPanoramaKeyRef.current === nextPanoramaKey
    ) {
      if (viewer) {
        syncViewerGallery(viewer);
      }

      return;
    }

    syncViewerGallery(viewer);
    void loadNode(viewer);
  }, [activeNode]);

  const mergedClassName = className
    ? `${styles.viewer} ${className}`
    : styles.viewer;

  return (
    <div className={mergedClassName} style={style}>
      <div
        ref={containerRef}
        className={styles.canvas}
        aria-label={activeNode.caption}
      />
      {errorMessage ? (
        <div className={styles.overlay} role="alert">
          <div className={styles.panel}>
            <p className={styles.eyebrow}>Panorama load issue</p>
            <p className={styles.message}>{errorMessage}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
