import type { DetailedHTMLProps, HTMLAttributes } from "react";

export type ArrayEventDetail = {
  tagName: string;
  event: string;
  metadata?: Record<string, unknown>;
};

declare global {
  interface WindowEventMap {
    "array-event": CustomEvent<ArrayEventDetail>;
  }
}

type EnrollAttrs = HTMLAttributes<HTMLElement> & {
  appKey?: string;
  apiUrl?: string;
  sandbox?: string;
  showQuickView?: string;
  loginHref?: string;
  showSplash?: string;
  showEmailPasswordFields?: string;
  dobAsText?: string;
  tui?: string;
  exp?: string;
  efx?: string;
  subheaderVariant?: string;
  uponSuccessShow?: string;
  termsOfUseHref?: string;
  privacyPolicyHref?: string;
  consentRequestorName?: string;
  consentRequestorWebsite?: string;
  ssn?: string;
  emailAddress?: string;
  phone?: string;
  userId?: string;
  firstName?: string;
  lastName?: string;
  streetAddress?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  dobDay?: string;
  dobMonth?: string;
  dobYear?: string;
  locale?: string;
  forceColorScheme?: string;
};

type LoginAttrs = HTMLAttributes<HTMLElement> & {
  appKey?: string;
  userToken?: string;
  apiUrl?: string;
  sandbox?: string;
  signUpHref?: string;
  showRememberEmail?: string;
  locale?: string;
  forceColorScheme?: string;
};

type KbaAttrs = HTMLAttributes<HTMLElement> & {
  appKey?: string;
  apiUrl?: string;
  sandbox?: string;
  userId?: string;
  showResultPages?: string;
};

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "array-account-enroll": DetailedHTMLProps<EnrollAttrs, HTMLElement>;
      "array-account-login": DetailedHTMLProps<LoginAttrs, HTMLElement>;
      "array-authentication-kba": DetailedHTMLProps<KbaAttrs, HTMLElement>;
    }
  }
}

export {};
