const DEFAULT_PUBLIC_APP_URL = 'https://nfc-platform-ruddy.vercel.app';

const configuredPublicAppUrl = (import.meta.env.VITE_PUBLIC_APP_URL as string | undefined)?.trim();

export const PUBLIC_APP_URL = (configuredPublicAppUrl || DEFAULT_PUBLIC_APP_URL).replace(/\/+$/, '');

export function getPublicVenueUrl(slug: string): string {
  return `${PUBLIC_APP_URL}/p/${encodeURIComponent(slug.trim())}`;
}
