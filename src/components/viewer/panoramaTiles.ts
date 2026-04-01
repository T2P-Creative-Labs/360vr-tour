import type {
  PanoramaNode,
  PanoramaTileSource,
} from "@/features/tour/types";
import type {
  EquirectangularMultiTilesPanorama,
  EquirectangularTilesPanorama,
} from "@photo-sphere-viewer/equirectangular-tiles-adapter";

export function getRetinaMinLevelWidth() {
  if (typeof window === "undefined") {
    return 1024;
  }

  const devicePixelRatio = window.devicePixelRatio || 1;

  if (devicePixelRatio >= 3) {
    return 8192;
  }

  if (devicePixelRatio >= 2) {
    return 4096;
  }

  if (devicePixelRatio >= 1.5) {
    return 2048;
  }

  return 8192;
}

export function toTilesPanorama(
  panorama: PanoramaTileSource,
): EquirectangularTilesPanorama | EquirectangularMultiTilesPanorama {
  if (panorama.levels?.length) {
    const minLevelWidth = getRetinaMinLevelWidth();
    const selectedLevels = panorama.levels.filter(
      (level) => level.width >= minLevelWidth,
    );

    return {
      baseUrl: panorama.baseUrl,
      levels: selectedLevels.length > 0 ? selectedLevels : panorama.levels,
      tileUrl: (col: number, row: number, level: number) => {
        const activeLevels =
          selectedLevels.length > 0 ? selectedLevels : panorama.levels;
        const levelWidth = activeLevels?.[level]?.width;

        if (!levelWidth) {
          return null;
        }

        return panorama.tilePathTemplate
          .replace("{level}", String(levelWidth))
          .replace("{col}", String(col))
          .replace("{row}", String(row));
      },
    };
  }

  return {
    width: panorama.width,
    cols: panorama.cols,
    rows: panorama.rows,
    baseUrl: panorama.baseUrl,
    tileUrl: (col: number, row: number) =>
      panorama.tilePathTemplate
        .replace("{col}", String(col))
        .replace("{row}", String(row)),
  };
}

export function getPanoramaKey(node: PanoramaNode) {
  return [
    node.id,
    node.panorama.baseUrl,
    node.panorama.tilePathTemplate,
    JSON.stringify(node.panorama.levels ?? []),
  ].join(":");
}
