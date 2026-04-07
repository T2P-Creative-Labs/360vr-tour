import type {
  PanoramaInitialView,
  PanoramaNode,
  PanoramaNodeId,
  PanoramaTileLevel,
  PanoramaTileSource,
  SphereCorrection,
  TourMarker,
} from "@/features/tour/types";

const TILE_SIZE = 512;
const TILE_WIDTH = 8192;
const TILE_COLS = 16;
const TILE_ROWS = 8;
const TILE_LEVEL_WIDTHS = [512, 1024, 2048, 4096, 8192] as const;
const TOUR_TITLE = "ROX iPark Panorama Tour";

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

function createThumbnail(nodeId: PanoramaNodeId) {
  return `/tour/${nodeId}/thumb.jpg`;
}

function createCaption(index: number) {
  return `[${index}] ${TOUR_TITLE}`;
}

function createPlanTooltip(name: string) {
  return {
    tooltip: name,
  };
}

function createInfoMarker(
  id: string,
  tooltip: string,
  position: TourMarker["position"],
): TourMarker {
  return {
    id,
    position,
    tooltip,
    data: {
      kind: "info",
    },
  };
}

function createNode({
  id,
  index,
  name,
  description,
  gps,
  links,
  sphereCorrection,
  initialView,
  map,
  markers = [],
}: {
  id: PanoramaNodeId;
  index: number;
  name: string;
  description: string;
  gps: PanoramaNode["gps"];
  links: PanoramaNode["links"];
  sphereCorrection?: SphereCorrection;
  initialView?: PanoramaInitialView;
  map?: PanoramaNode["map"];
  markers?: PanoramaNode["markers"];
}): PanoramaNode {
  return {
    id,
    name,
    caption: createCaption(index),
    description,
    thumbnail: createThumbnail(id),
    panorama: createPanoramaTileSource(id),
    links,
    markers,
    gps,
    sphereCorrection,
    initialView,
    map,
    plan: createPlanTooltip(name),
    showInGallery: true,
  };
}

export const panoramaNodes: PanoramaNode[] = [
  createNode({
    id: "p01",
    index: 1,
    name: "Điểm 01",
    description: "Điểm bắt đầu của tour VR360.",
    gps: [-80.156479, 25.666725, 3],
    links: [{ 
      nodeId: "p02",
      position: {
        yaw: "0deg",
        pitch: "-18deg",
      },
    }],
    sphereCorrection: { pan: "33deg" },
    initialView: { yaw: "0deg", pitch: "0deg", zoomLevel: 30 },
    map: { x: 180, y: 280, tooltip: "Điểm 01" },
    markers: [
      createInfoMarker("p01-entry", "Lối vào tour", {
        yaw: "-70deg",
        pitch: "0deg",
      }),
      {
        id: "polygon",
        polygon: [
          { yaw: "-45deg", pitch: "-3deg" },
          { yaw: "-10deg", pitch: "-2deg" },
          { yaw: "22deg", pitch: "-5deg" },
          { yaw: "21deg", pitch: "-9deg" },
          { yaw: "-21deg", pitch: "-17deg" },
          { yaw: "-52deg", pitch: "-11deg" },
           { yaw: "-55deg", pitch: "-9deg" },
        ],
        svgStyle: {
          fill: "rgba(200, 0, 0, 0.2)",
          stroke: "rgba(200, 0, 50, 0.8)",
          strokeWidth: "2px",
        },
        tooltip: {
          content: "Bãi cỏ nhà máy",
          position: "bottom right",
        },
      },
    ], 
  }),
  createNode({
    id: "p02",
    index: 2,
    name: "Điểm 02",
    description: "Nút điều hướng trung tâm của tour.",
    gps: [-80.156168, 25.666623, 3],
    links: [{ nodeId: "p03" }, { nodeId: "p01" }],
    sphereCorrection: { pan: "42deg" },
    initialView: { yaw: "112deg", pitch: "-5deg", zoomLevel: 30 },
    map: { x: 280, y: 248, tooltip: "Điểm 02" },
    markers: [
      createInfoMarker("p02-center", "Không gian trung tâm", {
        yaw: "112deg",
        pitch: "-5deg",
      }),
    ],
  }),
  createNode({
    id: "p03",
    index: 3,
    name: "Điểm 03",
    description: "Điểm giao nhau kết nối sang hai hướng khác nhau.",
    gps: [-80.155932, 25.666498, 5],
    links: [{ nodeId: "p04" }, { nodeId: "p02" }, { nodeId: "p05" }],
    sphereCorrection: { pan: "50deg" },
    initialView: { yaw: "26deg", pitch: "-9deg", zoomLevel: 30 },
    map: { x: 382, y: 214, tooltip: "Điểm 03" },
    markers: [
      createInfoMarker("p03-view", "Hướng nhìn mở rộng", {
        yaw: "26deg",
        pitch: "-9deg",
      }),
    ],
  }),
  createNode({
    id: "p04",
    index: 4,
    name: "Điểm 04",
    description: "Nhanh tour bên trái theo cấu trúc example.",
    gps: [-80.156089, 25.666357, 3],
    links: [{ nodeId: "p03" }, { nodeId: "p05" }],
    sphereCorrection: { pan: "-78deg" },
    map: { x: 474, y: 238, tooltip: "Điểm 04" },
  }),
  createNode({
    id: "p05",
    index: 5,
    name: "Điểm 05",
    description: "Điểm trung chuyển nối sang hai cánh tour cuối.",
    gps: [-80.156292, 25.666446, 2],
    links: [{ nodeId: "p06" }, { nodeId: "p03" }, { nodeId: "p04" }],
    sphereCorrection: { pan: "170deg" },
    initialView: { yaw: "184deg", pitch: "-4deg", zoomLevel: 30 },
    map: { x: 564, y: 278, tooltip: "Điểm 05" },
    markers: [
      createInfoMarker("p05-highlight", "Hotspot thông tin", {
        yaw: "184deg",
        pitch: "-4deg",
      }),
    ],
  }),
  createNode({
    id: "p06",
    index: 6,
    name: "Điểm 06",
    description: "Điểm áp cuối trước nút kết thúc tour.",
    gps: [-80.156465, 25.666496, 2],
    links: [{ nodeId: "p05" }, { nodeId: "p07" }],
    sphereCorrection: { pan: "68deg" },
    map: { x: 654, y: 252, tooltip: "Điểm 06" },
  }),
  createNode({
    id: "p07",
    index: 7,
    name: "Điểm 07",
    description: "Điểm kết thúc tour hiện tại.",
    gps: [-80.15707, 25.6665, 3],
    links: [{ nodeId: "p06" }],
    sphereCorrection: { pan: "65deg", tilt: "-3deg" },
    initialView: { yaw: "96deg", pitch: "-3deg", zoomLevel: 30 },
    map: { x: 760, y: 224, tooltip: "Điểm 07" },
    markers: [
      createInfoMarker("p07-end", "Điểm kết thúc", {
        yaw: "96deg",
        pitch: "-3deg",
      }),
    ],
  }),
];

export const panoramaNodesById = Object.fromEntries(
  panoramaNodes.map((node) => [node.id, node]),
) as Partial<Record<PanoramaNodeId, PanoramaNode>>;

export const startNodeId: PanoramaNodeId = "p01";
