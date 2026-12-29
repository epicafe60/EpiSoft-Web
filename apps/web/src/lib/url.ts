/**
 * The address to open for a link typed in a form (SIG-0034): http(s) only, so that a typed
 * « javascript: » or « data: » never becomes a link. « www.exemple.fr » opens in https.
 * Null when the text is not an address worth a link.
 */
export function webAddress(raw: string | null | undefined): string | null {
  const text = (raw ?? '').trim();
  if (!text || /\s/.test(text)) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    // « exemple » alone is not an address: a domain has a dot (a host typed on a LAN is not one).
    if (!url.hostname.includes('.')) return null;
    return url.href;
  } catch {
    return null;
  }
}
