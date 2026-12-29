import { describe, expect, it } from 'vitest';
import { webAddress } from './url';

describe('webAddress (SIG-0034)', () => {
  it('keeps an http(s) address as typed', () => {
    expect(webAddress('https://drive.google.com/file/d/abc/view?usp=sharing')).toBe(
      'https://drive.google.com/file/d/abc/view?usp=sharing',
    );
    expect(webAddress('  http://exemple.fr/tarifs.pdf ')).toBe('http://exemple.fr/tarifs.pdf');
  });

  it('opens a bare domain in https', () => {
    expect(webAddress('www.exemple.fr')).toBe('https://www.exemple.fr/');
    expect(webAddress('exemple.fr/tarifs')).toBe('https://exemple.fr/tarifs');
  });

  it('never makes a link of a script, a file or something that is not an address', () => {
    expect(webAddress('javascript:alert(1)')).toBeNull();
    expect(webAddress('data:text/html,<b>x</b>')).toBeNull();
    expect(webAddress('file:///C:/tarifs.pdf')).toBeNull();
    expect(webAddress('voir avec Jean')).toBeNull();
    expect(webAddress('tarifs')).toBeNull();
    expect(webAddress('')).toBeNull();
    expect(webAddress(null)).toBeNull();
  });
});
