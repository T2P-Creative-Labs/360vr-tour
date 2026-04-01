'use client';

import { utils, type Viewer as PhotoSphereViewer } from "@photo-sphere-viewer/core";
import type { AutorotatePlugin } from "@photo-sphere-viewer/autorotate-plugin";

const INTRO_START = {
  pitch: -Math.PI / 2,
  yaw: Math.PI / 2,
  zoom: 0,
  maxFov: 130,
  fisheye: 2,
} as const;

const INTRO_END = {
  maxFov: 90,
  fisheye: 0,
} as const;

type IntroAnimationProperties = {
  pitch: number;
  yaw: number;
  zoom: number;
  maxFov: number;
  fisheye: number;
};

export function getIntroViewerOptions() {
  return {
    defaultPitch: INTRO_START.pitch,
    defaultYaw: INTRO_START.yaw,
    defaultZoomLvl: INTRO_START.zoom,
    maxFov: INTRO_START.maxFov,
    fisheye: INTRO_START.fisheye,
    mousemove: false,
    mousewheel: false,
  };
}

export function runIntroAnimation({
  viewer,
  autorotate,
  targetPitch = 0,
  targetYaw = 0,
  targetZoomLevel = 50,
}: {
  viewer: PhotoSphereViewer;
  autorotate: AutorotatePlugin | null;
  targetPitch?: number;
  targetYaw?: number;
  targetZoomLevel?: number;
}) {
  autorotate?.stop();

  const animation = new utils.Animation<IntroAnimationProperties>({
    properties: {
      pitch: { start: INTRO_START.pitch, end: targetPitch },
      yaw: { start: INTRO_START.yaw, end: targetYaw },
      zoom: { start: INTRO_START.zoom, end: targetZoomLevel },
      maxFov: { start: INTRO_START.maxFov, end: INTRO_END.maxFov },
      fisheye: { start: INTRO_START.fisheye, end: INTRO_END.fisheye },
    },
    duration: 2500,
    easing: "inOutQuad",
    onTick: (properties) => {
      viewer.setOptions({
        fisheye: properties.fisheye,
        maxFov: properties.maxFov,
      });
      viewer.rotate({
        yaw: properties.yaw,
        pitch: properties.pitch,
      });
      viewer.zoom(properties.zoom);
    },
  });

  void animation.then((completed) => {
    if (!completed) {
      return;
    }

    viewer.setOptions({
      fisheye: INTRO_END.fisheye,
      maxFov: INTRO_END.maxFov,
      mousemove: true,
      mousewheel: true,
    });
    autorotate?.start();
  });

  return animation;
}
