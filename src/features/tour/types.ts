export type PanoramaNodeId = `p${number}${number}`;

export type SphericalPosition = {
  yaw: number | string;
  pitch: number | string;
};

export type PanoramaInitialView = SphericalPosition & {
  zoomLevel?: number;
};

export type TexturePosition = {
  textureX: number;
  textureY: number;
};

export type MarkerPosition = SphericalPosition | TexturePosition;

export type MarkerTooltip =
  | string
  | {
      content: string;
      position?: string;
      className?: string;
      trigger?: "hover" | "click";
    };

export type MarkerPolygon =
  | Array<[number, number]>
  | Array<Array<[number, number]>>
  | Array<[string, string]>
  | Array<Array<[string, string]>>
  | SphericalPosition[]
  | SphericalPosition[][];

export type GpsCoordinates = [
  longitude: number,
  latitude: number,
  altitude?: number,
];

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

export type SphereCorrection = {
  pan?: number | string;
  tilt?: number | string;
  roll?: number | string;
};

export type PanoramaLink = {
  nodeId: PanoramaNodeId;
  position?: MarkerPosition;
  gps?: GpsCoordinates;
  tooltip?: string;
};

export type StaticMapPoint = {
  x: number;
  y: number;
  tooltip?: string;
};

export type PlanPoint = {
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
  position?: MarkerPosition;
  gps?: GpsCoordinates;
  tooltip?: MarkerTooltip;
  html?: string;
  image?: string;
  polygon?: MarkerPolygon;
  size?: {
    width: number;
    height: number;
  };
  anchor?: string;
  content?: string;
  svgStyle?: Record<string, string>;
  map?: StaticMapPoint;
  plan?: PlanPoint;
  data?: Record<string, unknown>;
};

export type PanoramaNode = {
  id: PanoramaNodeId;
  name: string;
  caption: string;
  description?: string;
  thumbnail: string;
  panorama: PanoramaTileSource;
  links: PanoramaLink[];
  markers: TourMarker[];
  gps: GpsCoordinates;
  sphereCorrection?: SphereCorrection;
  initialView?: PanoramaInitialView;
  map?: StaticMapPoint | false;
  plan?: PlanPoint | false;
  showInGallery?: boolean;
};
