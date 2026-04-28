let inflightBySrc = new Map<string, Promise<void>>();

function findExistingScript(src: string): HTMLScriptElement | null {
  const scripts = document.querySelectorAll("script[src]");
  for (const s of scripts) {
    if (s.getAttribute("src") === src) return s as HTMLScriptElement;
  }
  return null;
}

export function loadArrayScript(src: string): Promise<void> {
  const trimmed = src.trim();
  if (!trimmed) {
    return Promise.reject(
      new Error(
        "Array script URL is empty. Set NEXT_PUBLIC_ARRAY_APP_KEY (and optional script overrides in .env.local), then restart the dev server."
      )
    );
  }

  if (typeof window === "undefined") {
    return Promise.resolve();
  }

  const existing = findExistingScript(trimmed);
  if (existing?.dataset.loaded === "1") {
    return Promise.resolve();
  }

  const pending = inflightBySrc.get(trimmed);
  if (pending) return pending;

  if (existing) {
    const wait = new Promise<void>((resolve, reject) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Failed to load Array script")),
        { once: true }
      );
    });
    inflightBySrc.set(trimmed, wait);
    wait.finally(() => inflightBySrc.delete(trimmed));
    return wait;
  }

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = trimmed;
    script.async = true;
    script.onload = () => {
      script.dataset.loaded = "1";
      resolve();
    };
    script.onerror = () => {
      reject(new Error("Failed to load Array script"));
    };
    document.head.appendChild(script);
  });

  inflightBySrc.set(trimmed, promise);
  promise.finally(() => inflightBySrc.delete(trimmed));
  return promise;
}

/** Load several Array CMS scripts in order (e.g. enroll then KBA). */
export async function loadArrayScriptsSequentially(urls: string[]): Promise<void> {
  for (const url of urls) {
    await loadArrayScript(url);
  }
}
