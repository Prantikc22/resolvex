export const PRIVACY_COOKIE = "rx_privacy";
export const PRIVACY_MAX_AGE = 60 * 60 * 24 * 180;
export type PrivacyChoice = "essential" | "analytics";

function preferenceValue(cookieHeader: string | null | undefined) {
  const values = (cookieHeader ?? "").split(";").map(part => part.trim())
    .filter(part => part.startsWith(`${PRIVACY_COOKIE}=`))
    .map(part => part.slice(PRIVACY_COOKIE.length + 1));
  return values.length === 0 ? undefined : values.length === 1 ? values[0] : null;
}

export function readPrivacyChoice(cookieHeader: string | null | undefined): PrivacyChoice | null {
  const value = preferenceValue(cookieHeader);
  return value === "v1.analytics" ? "analytics" : value === "v1.essential" ? "essential" : null;
}

export function privacyCookie(choice: PrivacyChoice, secure: boolean) {
  return `${PRIVACY_COOKIE}=v1.${choice}; Path=/; Max-Age=${PRIVACY_MAX_AGE}; SameSite=Lax${secure ? "; Secure" : ""}`;
}

/** Browser events require opt-in. Authenticated native clients retain their existing policy. */
export function productAnalyticsAllowed(cookieHeader: string | null, authorization: string | null) {
  const value = preferenceValue(cookieHeader);
  if (value !== undefined) return value === "v1.analytics";
  return /^Bearer\s+\S+$/i.test(authorization ?? "");
}
