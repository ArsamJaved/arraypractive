"use client";

import { useEffect, useRef } from "react";

type Props = {
  appKey: string;
  apiUrl: string;
  loginHref?: string;
  /** Default false to match Array navigator sandbox (no `password` on user/v2). */
  showEmailPasswordFields?: boolean;
};

type EnrollElement = HTMLElement & {
  appKey?: string;
  apiUrl?: string;
  sandbox?: string;
  showSplash?: string;
  showEmailPasswordFields?: string;
  dobAsText?: string;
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
  showEmailPasswordFields = false,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const emailPwd = showEmailPasswordFields ? "true" : "false";

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    host.replaceChildren();
    const el = document.createElement("array-account-enroll") as EnrollElement;
    el.appKey = appKey;
    el.apiUrl = apiUrl;
    el.sandbox = "true";
    el.showSplash = "false";
    el.showEmailPasswordFields = emailPwd;
    el.dobAsText = "false";
    el.loginHref = loginHref;
    el.setAttribute("appkey", appKey);
    el.setAttribute("apiurl", apiUrl);
    el.setAttribute("sandbox", "true");
    el.setAttribute("showsplash", "false");
    el.setAttribute("showemailpasswordfields", emailPwd);
    el.setAttribute("dobastext", "false");
    el.setAttribute("loginhref", loginHref);
    host.appendChild(el);

    return () => {
      host.replaceChildren();
    };
  }, [appKey, apiUrl, loginHref, emailPwd]);

  return <div ref={hostRef} className="min-h-[28rem] w-full" />;
}
