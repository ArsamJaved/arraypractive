"use client";

import { useEffect, useRef } from "react";

type Props = {
  appKey: string;
  apiUrl: string;
  loginHref?: string;
};

type EnrollElement = HTMLElement & {
  appKey?: string;
  apiUrl?: string;
  sandbox?: string;
  showQuickView?: string;
  showEmailPasswordFields?: string;
  loginHref?: string;
};

/**
 * Mounts `<array-account-enroll>` with the DOM API so React reconciliation does not clear
 * light-DOM updates the widget applies after submit (a common cause of a “blank” embed).
 */
export function ArrayAccountEnrollHost({
  appKey,
  apiUrl,
  loginHref = "/login",
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    host.replaceChildren();
    const el = document.createElement("array-account-enroll") as EnrollElement;
    el.appKey = appKey;
    el.apiUrl = apiUrl;
    el.sandbox = "true";
    el.showQuickView = "false";
    el.showEmailPasswordFields = "true";
    el.loginHref = loginHref;
    el.setAttribute("appkey", appKey);
    el.setAttribute("apiurl", apiUrl);
    el.setAttribute("sandbox", "true");
    el.setAttribute("showquickview", "false");
    el.setAttribute("showemailpasswordfields", "true");
    el.setAttribute("loginhref", loginHref);
    host.appendChild(el);

    return () => {
      host.replaceChildren();
    };
  }, [appKey, apiUrl, loginHref]);

  return <div ref={hostRef} className="min-h-[28rem] w-full" />;
}
