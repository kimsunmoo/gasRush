/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_KAKAO_JS_KEY: string;
  readonly VITE_KAKAO_REST_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare global {
  namespace kakao.maps {
    function load(callback: () => void): void;

    class LatLng {
      constructor(lat: number, lng: number);
      getLat(): number;
      getLng(): number;
    }

    class Roadview {
      constructor(container: HTMLElement, options?: { panoId?: number });
      setPanoId(panoId: number, position: LatLng): void;
      getPosition(): LatLng;
      getViewpoint(): { pan: number; tilt: number; zoom: number };
    }

    class RoadviewClient {
      getNearestPanoId(
        position: LatLng,
        radius: number,
        callback: (panoId: number | null) => void,
      ): void;
    }

    namespace event {
      function addListener(
        target: object,
        type: string,
        handler: (...args: unknown[]) => void,
      ): void;
    }
  }

  interface Window {
    kakao: { maps: typeof kakao.maps };
  }
}

export {};
