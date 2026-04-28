import { saveArraySession } from "@/lib/array/session";

type InstallOptions = {
  onCaptured?: () => void;
};

const ARRAY_API_HOST = /mock\.array\.io|sandbox\.array\.io|embed\.array\.io/i;

function isArrayUrl(url: string): boolean {
  return ARRAY_API_HOST.test(url);
}

function readTokenFromBody(body: Record<string, unknown>): string | null {
  const keys = [
    "authToken",
    "userToken",
    "access_token",
    "accessToken",
    "token",
    "bearerToken",
    "sessionToken",
    "session_token",
  ] as const;
  for (const k of keys) {
    const v = body[k];
    if (typeof v === "string" && v.length >= 8) return v;
  }
  return null;
}

function readIdFromBody(body: Record<string, unknown>): string {
  const keys = ["clientKey", "userId", "user_id", "customerId", "customer_id"] as const;
  for (const k of keys) {
    const v = body[k];
    if (typeof v === "string" && v.length > 0) return v;
  }
  return "unknown";
}

function tryPersistFromJsonText(text: string, options: InstallOptions): boolean {
  const trimmed = text.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) {
    return false;
  }
  try {
    const json: unknown = JSON.parse(trimmed);
    if (!json || typeof json !== "object" || Array.isArray(json)) {
      return false;
    }
    const body = json as Record<string, unknown>;
    const token = readTokenFromBody(body);
    if (!token) return false;
    saveArraySession(token, readIdFromBody(body));
    options.onCaptured?.();
    return true;
  } catch {
    return false;
  }
}

function requestUrl(input: RequestInfo | URL): string {
  try {
    if (typeof input === "string") {
      return new URL(input, window.location.origin).href;
    }
    if (input instanceof Request) {
      return input.url;
    }
    return input.href;
  } catch {
    return "";
  }
}

/**
 * Wraps `fetch` so JSON bodies from Array hosts with auth/session fields still populate session storage
 * when `array-event` does not include `userToken`.
 */
export function installArrayAuthFetchInterceptor(options: InstallOptions): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const w = window as Window & { fetch: typeof fetch };
  const originalFetch = w.fetch.bind(window);

  w.fetch = async function arrayAuthFetchWrapper(
    this: unknown,
    input: RequestInfo | URL,
    init?: RequestInit
  ): Promise<Response> {
    const response = await originalFetch(input, init);
    const url = requestUrl(input);
    if (!isArrayUrl(url) || !response.ok) {
      return response;
    }

    try {
      const clone = response.clone();
      const text = await clone.text();
      tryPersistFromJsonText(text, options);
    } catch {
      // ignore
    }

    return response;
  };

  return () => {
    w.fetch = originalFetch;
  };
}

/**
 * Observes XHR responses — many web components use XMLHttpRequest, not fetch.
 */
export function installArrayAuthXhrInterceptor(options: InstallOptions): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const proto = XMLHttpRequest.prototype;
  const originalSend = proto.send;

  proto.send = function arrayAuthXhrSendWrapper(
    this: XMLHttpRequest,
    body?: Document | XMLHttpRequestBodyInit | null
  ) {
    this.addEventListener("load", function onXhrLoad() {
      const url = this.responseURL || "";
      if (!isArrayUrl(url)) return;
      if (this.status < 200 || this.status >= 300) return;
      try {
        tryPersistFromJsonText(this.responseText, options);
      } catch {
        // ignore
      }
    });
    return originalSend.call(this, body);
  };

  return () => {
    proto.send = originalSend;
  };
}

/** Installs both fetch and XHR hooks; run teardown on signup unmount. */
export function installArrayAuthNetworkInterceptor(options: InstallOptions): () => void {
  const a = installArrayAuthFetchInterceptor(options);
  const b = installArrayAuthXhrInterceptor(options);
  return () => {
    a();
    b();
  };
}
