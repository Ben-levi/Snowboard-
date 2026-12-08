// Info pages the admin writes for the crew ("getting there", "ski pass", "apartment rules"...).
// Each is a doc in the trip's pages collection: { title, emoji, body, order }. Body is plain text.

export { moveSlide as movePage, nextOrder, sortSlides as sortPages } from './banner.js';

export const MAX_PAGE_TITLE = 60;
export const MAX_PAGE_BODY = 5000;

export function cleanPage({ title, emoji, body }) {
  return {
    title: String(title ?? '').trim().slice(0, MAX_PAGE_TITLE),
    emoji: String(emoji ?? '').trim().slice(0, 16),
    body: String(body ?? '').trim().slice(0, MAX_PAGE_BODY),
  };
}

// Splits text into plain parts and links: web addresses and phone numbers become tappable.
// Phones: +376 612 345, 050-1234567, 03-1234567 (at least 9 digits, so dates and times stay text).
const LINK = /(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]'])|(\+?\d[\d\s-]{7,}\d)/g;

export function linkify(text) {
  const parts = [];
  let last = 0;
  for (const m of String(text ?? '').matchAll(LINK)) {
    const [whole, url, phone] = m;
    if (phone && phone.replace(/\D/g, '').length < 9) continue;
    if (m.index > last) parts.push({ type: 'text', value: text.slice(last, m.index) });
    parts.push(
      url
        ? { type: 'link', value: url, href: url }
        : { type: 'tel', value: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}` },
    );
    last = m.index + whole.length;
  }
  if (last < String(text ?? '').length) parts.push({ type: 'text', value: text.slice(last) });
  return parts;
}
