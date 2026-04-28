import type { ArrayEventDetail } from "@/types/array-web-components";
import { saveArraySession } from "@/lib/array/session";

type ArrayEventHandlerOptions = {
  onSignupComplete?: (payload: { userId: string; userToken: string }) => void;
  onLoginComplete?: (payload: { userId: string; userToken: string }) => void;
};

function readString(meta: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const v = meta[key];
    if (typeof v === "string" && v.length > 0) return v;
  }
  return "";
}

/** Tokens / ids may appear under several names across components and API shapes. */
function readUserToken(meta: Record<string, unknown>): string {
  return readString(
    meta,
    "userToken",
    "user_token",
    "user-token",
    "authToken",
    "auth_token",
    "auth-token"
  );
}

function readUserId(meta: Record<string, unknown>): string {
  return readString(meta, "userId", "user_id", "user-id", "clientKey", "client_key", "client-key");
}

function normTag(name: string): string {
  return (name || "").toLowerCase();
}

export function attachArrayEventListeners(options: ArrayEventHandlerOptions) {
  const handler = (ev: Event) => {
    if (!("detail" in ev)) return;
    const { tagName, event, metadata = {} } = (ev as CustomEvent<ArrayEventDetail>)
      .detail ?? { tagName: "", event: "", metadata: {} };
    const meta = metadata as Record<string, unknown>;
    const tag = normTag(tagName);

    if (tag === "array-account-enroll" && event === "signup") {
      const userToken = readUserToken(meta);
      const userId = readUserId(meta);
      if (userToken) {
        saveArraySession(userToken, userId || "unknown");
        options.onSignupComplete?.({ userId: userId || "unknown", userToken });
      }
    }

    // Some environments attach session fields on `loaded` instead of (or before) `signup`.
    if (tag === "array-account-enroll" && event === "loaded") {
      const userToken = readUserToken(meta);
      const userId = readUserId(meta);
      if (userToken) {
        saveArraySession(userToken, userId || "unknown");
        options.onSignupComplete?.({ userId: userId || "unknown", userToken });
      }
    }

    if (tag === "array-authentication-kba" && event === "success") {
      const userToken = readUserToken(meta);
      const userId = readUserId(meta);
      if (userToken) {
        saveArraySession(userToken, userId || userToken);
        options.onSignupComplete?.({
          userId: userId || userToken,
          userToken,
        });
      }
    }

    if (tag === "array-account-login" && event === "login") {
      const userToken = readUserToken(meta);
      const userId = readUserId(meta);
      if (userToken) {
        saveArraySession(userToken, userId || userToken);
        options.onLoginComplete?.({ userId: userId || userToken, userToken });
      }
    }
  };

  window.addEventListener("array-event", handler);
  return () => window.removeEventListener("array-event", handler);
}
