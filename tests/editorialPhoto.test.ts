import { describe, expect, it } from 'vitest';
import { editorialPhoto } from '../src/lib/editorialPhoto';

describe('editorial photo selection', () => {
  it('rejects the Setopati default logo from the reported story', () => {
    expect(editorialPhoto('https://www.setopati.com/themes/setopati/images/default.png')).toBeNull();
  });
  it('rejects named outlet logos and watermarks from any source', () => {
    expect(editorialPhoto('https://example.com/photos/publisher-logo.webp')).toBeNull();
    expect(editorialPhoto('https://example.com/photos/news-watermark.jpg')).toBeNull();
    expect(editorialPhoto('https://example.com/default.jpg?size=large')).toBeNull();
  });
  it('preserves actual editorial photographs and signed uploads', () => {
    const source = 'https://www.setopati.com/uploads/shares/2026/pokhara.jpg';
    const own = 'https://media.example.com/object/sign/news/real.webp?token=display';
    expect(editorialPhoto(source)).toBe(source);
    expect(editorialPhoto(own)).toBe(own);
    expect(editorialPhoto('https://www.onlinekhabar.com/uploads/police-logo.jpg')).toBe('https://www.onlinekhabar.com/uploads/police-logo.jpg');
  });
});