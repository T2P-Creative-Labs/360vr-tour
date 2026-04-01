import type {
  PanoramaNode,
  PanoramaNodeId,
  PanoramaTileLevel,
  PanoramaTileSource,
} from "@/features/tour/types";

const TILE_SIZE = 512;
const TILE_WIDTH = 8192;
const TILE_COLS = 16;
const TILE_ROWS = 8;
const TILE_LEVEL_WIDTHS = [512, 1024, 2048, 4096, 8192] as const;

function createPanoramaTileLevels(): PanoramaTileLevel[] {
  return TILE_LEVEL_WIDTHS.map((width) => ({
    width,
    cols: Math.ceil(width / TILE_SIZE),
    rows: Math.ceil(width / 2 / TILE_SIZE),
  }));
}

function createPanoramaTileSource(
  nodeId: PanoramaNodeId,
): PanoramaTileSource {
  return {
    width: TILE_WIDTH,
    cols: TILE_COLS,
    rows: TILE_ROWS,
    baseUrl: `/tour/${nodeId}/base.jpg`,
    tilePathTemplate: `/tour/${nodeId}/tiles/{level}/{col}_{row}.jpg`,
    levels: createPanoramaTileLevels(),
  };
}

export const panoramaNodes: PanoramaNode[] = [
  {
    id: "p01",
    name: "Lobby Entrance",
    caption: "Lobby entrance",
    panorama: createPanoramaTileSource("p01"),
    links: [
      {
        nodeId: "p02",
        position: { textureX: 1360, textureY: 2240 },
        tooltip: "Go to Gallery",
      },
    ],
    markers: [
      {
        id: "p01-info",
        position: { yaw: "0deg", pitch: "0deg" },
        tooltip: "Vị trí 1 là số 1",
        // html: "<div>Info</div>",
        map: { x: 220, y: 320, tooltip: "Vị trí 1" },
        plan: { coordinates: [106.70098, 10.77674], tooltip: "Vị trí 1" },
        data: { kind: "info" },
      },
    ],
    map: {
      x: 180,
      y: 280,
      tooltip: "Lobby entrance",
    },
    plan: {
      coordinates: [106.70082, 10.77668],
      tooltip: "Lobby entrance",
    },
  },
  {
    id: "p02",
    name: "Central Gallery",
    caption: "Central gallery",
    panorama: createPanoramaTileSource("p02"),
    links: [
      {
        nodeId: "p01",
        position: { textureX: 5210, textureY: 2320 },
        tooltip: "Back to Lobby",
      },
      {
        nodeId: "p03",
        position: { textureX: 2070, textureY: 2140 },
        tooltip: "Move to Terrace",
      },
    ],
    markers: [
      {
        id: "p02-highlight",
        position: { textureX: 3140, textureY: 1600 },
        tooltip: "Gallery highlight",
        html: "<div>Hotspot</div>",
        map: { x: 360, y: 260, tooltip: "Gallery highlight" },
        plan: {
          coordinates: [106.70115, 10.77683],
          tooltip: "Gallery highlight",
        },
        data: { kind: "highlight" },
      },
      {
        id: "p02-wayfinding",
        position: { yaw: "110deg", pitch: "-5deg" },
        tooltip: "Wayfinding marker",
        map: { x: 390, y: 250, tooltip: "Wayfinding" },
        plan: { coordinates: [106.7012, 10.77688], tooltip: "Wayfinding" },
        data: { kind: "wayfinding" },
      },
    ],
    map: {
      x: 340,
      y: 240,
      tooltip: "Central gallery",
    },
    plan: {
      coordinates: [106.70104, 10.77679],
      tooltip: "Central gallery",
    },
  },
  {
    id: "p03",
    name: "Outdoor Terrace",
    caption: "Outdoor terrace",
    panorama: createPanoramaTileSource("p03"),
    links: [
      {
        nodeId: "p02",
        position: { textureX: 5750, textureY: 2160 },
        tooltip: "Return to Gallery",
      },
    ],
    markers: [
      {
        id: "p03-viewpoint",
        position: { yaw: "18deg", pitch: "-8deg" },
        tooltip: "Terrace viewpoint",
        html: "<div>View</div>",
        map: { x: 520, y: 180, tooltip: "Viewpoint" },
        plan: { coordinates: [106.70138, 10.77696], tooltip: "Viewpoint" },
        data: { kind: "viewpoint" },
      },
    ],
    map: {
      x: 500,
      y: 170,
      tooltip: "Outdoor terrace",
    },
    plan: {
      coordinates: [106.70131, 10.77691],
      tooltip: "Outdoor terrace",
    },
  },
];

export const panoramaNodesById = Object.fromEntries(
  panoramaNodes.map((node) => [node.id, node]),
) as Partial<Record<PanoramaNodeId, PanoramaNode>>;

export const startNodeId: PanoramaNodeId = "p01";
