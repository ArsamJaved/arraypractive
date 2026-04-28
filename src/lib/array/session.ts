const USER_TOKEN_KEY = "arraypractice_user_token";
const USER_ID_KEY = "arraypractice_user_id";

export function saveArraySession(userToken: string, userId: string) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(USER_TOKEN_KEY, userToken);
  sessionStorage.setItem(USER_ID_KEY, userId);
}

export function loadArraySession(): { userToken: string; userId: string } | null {
  if (typeof window === "undefined") return null;
  const userToken = sessionStorage.getItem(USER_TOKEN_KEY) ?? "";
  const userId = sessionStorage.getItem(USER_ID_KEY) ?? "";
  if (!userToken) return null;
  return { userToken, userId };
}

export function clearArraySession() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(USER_TOKEN_KEY);
  sessionStorage.removeItem(USER_ID_KEY);
}
