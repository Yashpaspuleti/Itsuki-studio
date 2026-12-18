import type { DetailedHTMLProps, HTMLAttributes } from "react";

// Minimal typing for Google's <model-viewer> web component (loaded via a
// script tag in index.html) so it can be used as JSX in the 3D previews.
type ModelViewerAttributes = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  src?: string;
  alt?: string;
  poster?: string;
  ar?: boolean;
  "auto-rotate"?: boolean;
  "auto-rotate-delay"?: string;
  "rotation-per-second"?: string;
  "camera-controls"?: boolean;
  "camera-orbit"?: string;
  "interaction-prompt"?: string;
  "disable-zoom"?: boolean;
  "environment-image"?: string;
  "shadow-intensity"?: string;
  exposure?: string;
};

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": ModelViewerAttributes;
    }
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": ModelViewerAttributes;
    }
  }
}

export {};
