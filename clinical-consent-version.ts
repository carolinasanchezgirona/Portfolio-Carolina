// Keep this version coordinated with the published information and immutable archive.
export const CONSENT_VERSION = "2026-11-24";
export const CONSENT_UPDATED_AT = "24 de noviembre de 2026";
export const PRIVACY_ARCHIVE_PATH = "/privacidad/versiones/2026-11-24/";
export const PRIVACY_ARCHIVE_URL = "https://carolinasanchezgirona.com" + PRIVACY_ARCHIVE_PATH;

// A different version requires an explicitly reissued request, not silent relabeling.
export function consentVersionMatches(assigned: unknown, displayed: unknown): boolean {
  return assigned === CONSENT_VERSION && displayed === assigned;
}
