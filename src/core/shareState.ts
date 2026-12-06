export interface GiftState {
  recipient: string;
  sender: string;
  message: string;
}

export const PUBLIC_SITE_URL = 'https://fanyuj1u.github.io/frost-window-tree/';

export function isGiftLinkMode(): boolean {
  return window.location.hash.startsWith('#gift=');
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function parseUrlGift(): GiftState | null {
  const hash = window.location.hash;
  if (!hash.startsWith('#gift=')) return null;

  try {
    const payload = hash.slice('#gift='.length);
    const parsed = JSON.parse(fromBase64Url(payload)) as Partial<GiftState>;
    const recipient = (parsed.recipient ?? '').trim();
    const sender = (parsed.sender ?? '').trim();
    const message = (parsed.message ?? '').trim();
    if (!recipient && !sender && !message) return null;
    return { recipient, sender, message };
  } catch {
    return null;
  }
}

export function buildShareUrl(gift: GiftState): string {
  const url = new URL(PUBLIC_SITE_URL);
  const compact: GiftState = {
    recipient: gift.recipient.trim().slice(0, 32),
    sender: gift.sender.trim().slice(0, 32),
    message: gift.message.trim().slice(0, 180),
  };
  url.hash = `gift=${toBase64Url(JSON.stringify(compact))}`;
  return url.toString();
}
