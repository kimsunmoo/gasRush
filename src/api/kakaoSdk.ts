let loaderPromise: Promise<typeof kakao.maps> | null = null;

export function loadKakaoMaps(): Promise<typeof kakao.maps> {
  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('kakao SDK requires a browser environment'));
      return;
    }

    const scriptTag = document.querySelector<HTMLScriptElement>(
      'script[src*="dapi.kakao.com"]',
    );
    if (!scriptTag) {
      reject(
        new Error(
          'kakao SDK <script> tag missing from index.html — check the appkey placeholder',
        ),
      );
      return;
    }

    let settled = false;
    const settle = (fn: () => void) => {
      if (settled) return;
      settled = true;
      fn();
    };

    scriptTag.addEventListener('error', () =>
      settle(() =>
        reject(
          new Error(
            'kakao SDK script failed to load — most common causes: domain not registered in Kakao console (Web platform → site domain), or Kakao Maps product not enabled for the app',
          ),
        ),
      ),
    );

    const tryLoad = (attemptsLeft: number) => {
      if (settled) return;
      const k = window.kakao;
      if (k?.maps?.load) {
        k.maps.load(() => settle(() => resolve(k.maps)));
        return;
      }
      if (attemptsLeft <= 0) {
        settle(() =>
          reject(
            new Error(
              'kakao SDK script loaded but window.kakao undefined after 5s — check Kakao console: domain registration + Kakao Maps product enabled',
            ),
          ),
        );
        return;
      }
      setTimeout(() => tryLoad(attemptsLeft - 1), 100);
    };

    tryLoad(50);
  });

  return loaderPromise;
}
