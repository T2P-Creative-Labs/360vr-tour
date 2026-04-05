export type PanoramaNodeId = `p${number}${number}`;

export type SphericalPosition = {
  yaw: number | string;
  pitch: number | string;
};

export type TexturePosition = {
  textureX: number;
  textureY: number;
};

export type MarkerPosition = SphericalPosition | TexturePosition;

export type GpsCoordinates = [longitude: number, latitude: number];

export type PanoramaTileSource = {
  width: number;
  cols: number;
  rows: number;
  baseUrl: string;
  tilePathTemplate: string;
  levels?: PanoramaTileLevel[];
};

export type PanoramaTileLevel = {
  width: number;
  cols: number;
  rows: number;
};

export type PanoramaLink = {
  nodeId: PanoramaNodeId;
  position: MarkerPosition;
  tooltip?: string;
};

export type StaticMapPoint = {
  x: number;
  y: number;
  tooltip?: string;
};

export type PlanPoint = {
  coordinates: GpsCoordinates;
  tooltip?: string;
  size?: number;
  image?: string;
  color?: string;
  borderSize?: number;
  borderColor?: string;
  hoverSize?: number;
  hoverImage?: string;
  hoverColor?: string;
  hoverBorderSize?: number;
  hoverBorderColor?: string;
};

export type TourMarker = {
  id: string;
  position: MarkerPosition;
  tooltip?: string;
  html?: string;
  image?: string;
  map?: StaticMapPoint;
  plan?: PlanPoint;
  data?: Record<string, unknown>;
};

export type PanoramaNode = {
  id: PanoramaNodeId;
  name: string;
  caption: string;
  panorama: PanoramaTileSource;
  links: PanoramaLink[];
  markers: TourMarker[];
  map: StaticMapPoint;
  plan: PlanPoint;
};
