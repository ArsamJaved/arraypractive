# Array support: Account Enroll (`showEmailPasswordFields`) and sandbox login testing

**Suggested subject:** Sandbox Account Enroll returns HTTP 500 on `POST /api/user/v2` when `showEmailPasswordFields="true"`; works when `"false"` — how should we test Account Login with sandbox identities?

---

## Summary

We embed **`array-account-enroll`** in a Next.js app against **`https://sandbox.array.io/api`** with **`sandbox="true"`**, using the same **appKey** as the public **Array Component Navigator** on Vercel.

- With **`showEmailPasswordFields="true"`** (our initial integration), the enroll flow called **`POST https://sandbox.array.io/api/user/v2`** and the API responded with **HTTP 500** and body `{"message":"Internal Server Error"}`. The JSON request body included a **`password`** field (user-chosen password from the enroll form).

- With **`showEmailPasswordFields="false"`** (matching the Navigator’s default configuration for Account Enroll), the same endpoint returned **HTTP 201** and a normal payload, e.g. `clientKey`, `userId`, **`authToken`** (we treat this as the session token aligned with **`userToken`** in your web component event docs).

We would like to understand **why the email/password enroll path fails in sandbox** for our integration, and **how we should test Account Login** when we are directed to use **sandbox identities** (e.g. Donald Blair from your documentation) and are **not** collecting email/password on enroll.

---

## Reference: Component Navigator vs our app (before fix)

The Navigator’s generated markup for Account Enroll includes:

```html
<array-account-enroll
  appKey="…"
  apiUrl="https://sandbox.array.io/api"
  sandbox="true"
  showEmailPasswordFields="false"
  …
></array-account-enroll>
```

Our **earlier** embed logic (equivalent) forced the opposite:

```tsx
// Earlier behavior — enroll showed email + password; user/v2 payload included `password`.
el.sandbox = "true";
el.showQuickView = "false";
el.showEmailPasswordFields = "true";
el.setAttribute("showemailpasswordfields", "true");
```

**Observed failing request (our site, `showEmailPasswordFields="true"`):**

- **URL:** `POST https://sandbox.array.io/api/user/v2`
- **Status:** **500** — `{"message":"Internal Server Error"}`

**Observed working request (Component Navigator on Vercel, or our site after matching Navigator):**

- **URL:** same
- **Status:** **201**

---

## Captured `POST /api/user/v2` payloads (same sandbox `appKey`)

Below are **real JSON bodies** we captured for the same Donald Blair–style sandbox identity flow. The main structural difference is the presence of **`password`** on the failing call.

### Working request (HTTP **201**)

Captured from the **Array Component Navigator** (Vercel); response was **201 Created**.

```json
{
  "appKey": "3F03D20E-5311-43D8-8A76-E4B5D77793BD",
  "firstName": "DONALD",
  "lastName": "BLAIR",
  "emailAddress": "dblair@example.com",
  "phoneNumber": "6660000001",
  "optIn": true,
  "address": {
    "street": "3627 W POPLAR ST",
    "city": "SAN ANTONIO",
    "zip": "78228",
    "state": "TX"
  },
  "dob": "1939-09-20",
  "ssn": "666285344",
  "language": "en-US"
}
```

**Example response body (HTTP 201):**

```json
{
  "clientKey": "1c38a167-cbef-4b5a-8cd7-82db636561fe",
  "userId": "1c38a167-cbef-4b5a-8cd7-82db636561fe",
  "authToken": "3CE1C83F-B104-490C-B7A1-284236944433"
}
```

*(IDs/tokens above are examples from a successful run; values differ per session.)*

### Failing request (HTTP **500**)

Captured from **our embedded app** when **`showEmailPasswordFields="true"`** (email + password step enabled). Response was **500** with `{"message":"Internal Server Error"}`.

```json
{
  "appKey": "3F03D20E-5311-43D8-8A76-E4B5D77793BD",
  "firstName": "DONALD",
  "lastName": "BLAIR",
  "emailAddress": "dblair@example.com",
  "phoneNumber": "6660000001",
  "optIn": true,
  "address": {
    "street": "3627 W POPLAR S",
    "city": "SAN ANTONIO",
    "zip": "78228",
    "state": "TX"
  },
  "password": "Alpha@12345",
  "dob": "1939-09-20",
  "ssn": "666285344",
  "language": "en-US"
}
```

**Note:** Besides **`password`**, the only other field difference in these two captures was **`address.street`** (`POPLAR ST` vs `POPLAR S`). We suspect the **500** is tied to the **password enrollment path** (or server handling of it) rather than a minor street typo, but we are flagging both for completeness.

---

## Current working embed (after change)

We default **`showEmailPasswordFields` to `false`** so the enroll flow matches the Navigator unless we explicitly opt in via env:

**`NEXT_PUBLIC_ARRAY_ENROLL_SHOW_EMAIL_PASSWORD_FIELDS`** — only when set to `true` / `1` / `yes` do we set `showEmailPasswordFields="true"` on the custom element.

Relevant host code today:

```tsx
// ArrayAccountEnrollHost.tsx — defaults aligned with Component Navigator for sandbox.
const emailPwd = showEmailPasswordFields ? "true" : "false";
// …
el.sandbox = "true";
el.showSplash = "false";
el.showEmailPasswordFields = emailPwd;
el.dobAsText = "false";
el.setAttribute("showemailpasswordfields", emailPwd);
```

---

## Questions for Array support

1. **Enroll + email/password (sandbox)**  
   For our **sandbox appKey** and **`apiUrl=https://sandbox.array.io/api`**, should **`POST /api/user/v2` with a `password`** succeed when **`showEmailPasswordFields="true"`**? If yes, what misconfiguration typically causes **HTTP 500** on that path? If no, should the docs or Navigator call out that **sandbox / test identities** should use **`showEmailPasswordFields="false"`**?

2. **Testing Account Login with sandbox identities**  
   Your docs describe **sandbox identities** (e.g. Donald Blair) for testing **without** real PII. With **`showEmailPasswordFields="false"`**, we do **not** collect an email/password pair during enroll, but **Account Login** normally expects credentials the customer set.  
   **What is the recommended way to test `array-account-login` in sandbox** after a successful enroll with **`authToken` / `userToken`** only?  
   (e.g. Is login tested with a **specific** email/password published for each sandbox persona, a **magic** test credential, **SSO-only** flows, or **skip login** and pass **`userToken`** from enroll/KBA events only?)

3. **Token naming**  
   The **`user/v2`** response returns **`authToken`**; your embed docs refer to **`userToken`** on components and in **`array-event`**. We assume **`authToken` is used as `userToken`** for subsequent components — please confirm if anything else is required for session continuity.

---

## Environment (no secrets)

- Embed script: per docs, CMS script with **`appKey`** query parameter (sandbox or production base URL per your staging table).
- **API:** `https://sandbox.array.io/api` for enroll (and login API URL configured similarly for login page).
- **`sandbox="true"`** on the custom element.

We can provide **exact timestamps** and **request IDs** (if present in response headers) for additional failing calls on request.
