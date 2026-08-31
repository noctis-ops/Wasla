declare module "react-simple-maps" {
  import type { ReactNode, MouseEvent, SVGAttributes } from "react";

  export type GeographyProps = {
    key?: string;
    geography: {
      rsmKey: string;
      properties?: Record<string, string | null | undefined>;
    };
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    style?: {
      default?: Record<string, string | number>;
      hover?: Record<string, string | number>;
      pressed?: Record<string, string | number>;
    };
    onMouseEnter?: (event: MouseEvent<SVGPathElement>) => void;
    onMouseLeave?: (event: MouseEvent<SVGPathElement>) => void;
  };

  export function ComposableMap(props: {
    projection?: string;
    projectionConfig?: Record<string, unknown>;
    className?: string;
    children?: ReactNode;
  }): JSX.Element;

  export function Geographies(props: {
    geography: string | object;
    children: (data: { geographies: GeographyProps["geography"][] }) => ReactNode;
  }): JSX.Element;

  export function Geography(props: GeographyProps): JSX.Element;

  export function Marker(props: { children?: ReactNode }): JSX.Element;

  export function ZoomableGroup(props: { zoom?: number; children?: ReactNode }): JSX.Element;
}
