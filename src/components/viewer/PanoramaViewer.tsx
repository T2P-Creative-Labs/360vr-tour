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
import { runIntroAnimation } from "./panoramaIntro";
import {
  createPanoramaViewer,
  getAutorotatePlugin,
  getVirtualTourPlugin,
} from "./panoramaViewerRuntime";
import { installGalleryInteractionFix } from "./panoramaGallery";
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
  defaultZoomLevel = 30,
  onReady,
  onLoadError,
}: PanoramaViewerProps) {
  const availableNodes = galleryNodes?.length ? galleryNodes : [node];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<PhotoSphereViewer | null>(null);
  const currentNodeIdRef = useRef<PanoramaNodeId | null>(null);
  const loadingNodeIdRef = useRef<PanoramaNodeId | null>(null);
  const visitedNodeIdsRef = useRef<Set<PanoramaNodeId>>(new Set());
  const loadTimeoutRef = useRef<number | null>(null);
  const introCompletedRef = useRef(false);
  const introAnimationRef = useRef<ReturnType<typeof runIntroAnimation> | null>(null);
  const loadAttemptRef = useRef(0);
  const [activeNodeId, setActiveNodeId] = useState<PanoramaNodeId>(node.id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const activeNode =
    availableNodes.find((candidate) => candidate.id === activeNodeId) ?? node;

  const clearLoadTimeout = useEffectEvent(() => {
    if (loadTimeoutRef.current !== null) {
      window.clearTimeout(loadTimeoutRef.current);
      loadTimeoutRef.current = null;
    }
  });

  const getNodeById = useEffectEvent((nodeId: PanoramaNodeId) => {
    return availableNodes.find((candidate) => candidate.id === nodeId) ?? null;
  });

  const getNodeInitialView = useEffectEvent((
    viewer: PhotoSphereViewer,
    nodeId: PanoramaNodeId,
  ) => {
    const nextNode = getNodeById(nodeId);

    if (!nextNode?.initialView) {
      return null;
    }

    const position = viewer.dataHelper.cleanPosition({
      yaw: nextNode.initialView.yaw,
      pitch: nextNode.initialView.pitch,
    });

    return {
      position,
      zoomLevel: nextNode.initialView.zoomLevel ?? defaultZoomLevel,
    };
  });

  const startIntro = useEffectEvent((
    viewer: PhotoSphereViewer,
    targetPitch = 0,
    targetYaw = 0,
    targetZoomLevel = defaultZoomLevel,
  ) => {
    introAnimationRef.current?.cancel();

    const autorotate = getAutorotatePlugin(viewer);

    introAnimationRef.current = runIntroAnimation({
      viewer,
      autorotate,
      targetPitch,
      targetYaw,
      targetZoomLevel,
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
    const failedNodeId = loadingNodeIdRef.current ?? activeNode.id;

    clearLoadTimeout();
    loadingNodeIdRef.current = null;
    setErrorMessage(
      `Could not load panorama ${failedNodeId}. ${stringifyError(error)}`,
    );
    console.error(logPrefix(failedNodeId), "load error", error);
    onLoadError?.(error);
  });

  const beginLoadAttempt = useEffectEvent((nodeId: PanoramaNodeId) => {
    const nextNode = getNodeById(nodeId);

    if (!nextNode) {
      return null;
    }

    const attemptId = loadAttemptRef.current + 1;

    loadingNodeIdRef.current = nodeId;
    loadAttemptRef.current = attemptId;
    clearLoadTimeout();
    setErrorMessage(null);
    loadTimeoutRef.current = window.setTimeout(() => {
      if (loadAttemptRef.current !== attemptId) {
        return;
      }

      setErrorMessage(
        `Panorama ${nodeId} is taking too long to load. Verify tile metadata and generated files under /public/tour/${nodeId}/tiles.`,
      );
    }, LOAD_TIMEOUT_MS);

    return {
      attemptId,
      nextNode,
    };
  });

  const handleNodeChanged = useEffectEvent((nodeId: PanoramaNodeId) => {
    const nextNode = getNodeById(nodeId);

    if (!nextNode) {
      return;
    }

    currentNodeIdRef.current = nodeId;
    loadingNodeIdRef.current = null;
    clearLoadTimeout();
    setErrorMessage(null);
    setActiveNodeId(nodeId);
    console.info(logPrefix(nodeId), "virtual tour node changed");

    const activeViewer = viewerRef.current;
    const initialView = activeViewer
      ? getNodeInitialView(activeViewer, nodeId)
      : null;

    if (activeViewer && !introCompletedRef.current) {
      startIntro(
        activeViewer,
        initialView?.position.pitch ?? 0,
        initialView?.position.yaw ?? 0,
        initialView?.zoomLevel ?? defaultZoomLevel,
      );
    }

    visitedNodeIdsRef.current.add(nodeId);
  });

  const loadNode = useEffectEvent(async (
    viewer: PhotoSphereViewer,
    nodeId: PanoramaNodeId,
  ) => {
    if (
      currentNodeIdRef.current === nodeId ||
      loadingNodeIdRef.current === nodeId
    ) {
      return;
    }

    const virtualTour = getVirtualTourPlugin(viewer);

    if (!virtualTour) {
      return;
    }

    const loadContext = beginLoadAttempt(nodeId);

    if (!loadContext) {
      return;
    }

    try {
      await preflightPanoramaAssets(loadContext.nextNode);

      const initialView = !visitedNodeIdsRef.current.has(nodeId)
        ? getNodeInitialView(viewer, nodeId)
        : null;

      const completed = await virtualTour.setCurrentNode(nodeId, {
        showLoader: false,
        rotateTo: initialView?.position,
        zoomTo: initialView?.zoomLevel,
      });

      if (!completed || loadAttemptRef.current !== loadContext.attemptId) {
        return;
      }
    } catch (error) {
      if (loadAttemptRef.current === loadContext.attemptId) {
        handleLoadError(error);
      }
    }
  });

  useEffect(() => {
    const container = containerRef.current;
    let isDisposed = false;
    let createdViewer: PhotoSphereViewer | null = null;
    let disposeGalleryInteractionFix: (() => void) | null = null;
    const visitedNodeIds = visitedNodeIdsRef.current;
    const viewerNodes = galleryNodes?.length ? galleryNodes : [node];
    const initialNode =
      viewerNodes.find((candidate) => candidate.id === node.id) ??
      viewerNodes[0];

    if (!container || !initialNode) {
      return;
    }

    introCompletedRef.current = false;
    visitedNodeIds.clear();

    void (async () => {
      const loadContext = beginLoadAttempt(initialNode.id);

      if (!loadContext) {
        return;
      }

      try {
        await preflightPanoramaAssets(loadContext.nextNode);

        const viewer = await createPanoramaViewer({
          container,
          nodes: viewerNodes,
          startNodeId: initialNode.id,
          onIntroClick: (pitch, yaw) => {
            const activeViewer = viewerRef.current;

            if (activeViewer && !introCompletedRef.current) {
              startIntro(activeViewer, pitch, yaw, defaultZoomLevel);
            }
          },
          onReplayIntro: (viewerInstance) => {
            const activeNodeId = currentNodeIdRef.current;

            if (!activeNodeId) {
              return;
            }

            const initialView = getNodeInitialView(viewerInstance, activeNodeId);

            startIntro(
              viewerInstance,
              initialView?.position.pitch ?? 0,
              initialView?.position.yaw ?? 0,
              initialView?.zoomLevel ?? defaultZoomLevel,
            );
          },
          onNodeChange: handleNodeChanged,
          onPanoramaError: handleLoadError,
        });

        if (isDisposed) {
          viewer.destroy();
          return;
        }

        createdViewer = viewer;
        disposeGalleryInteractionFix = installGalleryInteractionFix(viewer);
        viewerRef.current = viewer;
        handleReady(viewer);
      } catch (error) {
        if (!isDisposed && loadAttemptRef.current === loadContext.attemptId) {
          handleLoadError(error);
        }
      }
    })();

    return () => {
      isDisposed = true;
      viewerRef.current = null;
      currentNodeIdRef.current = null;
      loadingNodeIdRef.current = null;
      visitedNodeIds.clear();
      introCompletedRef.current = false;
      introAnimationRef.current?.cancel();
      clearLoadTimeout();
      disposeGalleryInteractionFix?.();
      createdViewer?.destroy();
    };
  }, [defaultZoomLevel, galleryNodes, node]);

  useEffect(() => {
    const viewer = viewerRef.current;

    if (!viewer) {
      return;
    }

    void loadNode(viewer, node.id);
  }, [node.id]);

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
