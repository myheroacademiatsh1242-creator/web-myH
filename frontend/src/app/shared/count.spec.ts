import { countAt } from './count';

describe('countAt', () => {
  it('keeps the words around the number and its own number format', () => {
    expect(['120+', '45 tỷ+', '98.4%', '1.200+', '99,9%', '24/7', '25 Tỷ'].map((t) => countAt(t, 1)))
      .toEqual(['120+', '45 tỷ+', '98.4%', '1.200+', '99,9%', '24/7', '25 Tỷ']);
    expect(['120+', '98.4%', '1.200+', '99,9%', '24/7'].map((t) => countAt(t, 0)))
      .toEqual(['0+', '0.0%', '0+', '0,0%', '0/7']);
    expect(countAt('1.200+', 0.5)).toBe('600+');
    expect(countAt('1,200+', 0.5)).toBe('600+');
    expect(countAt('1,200+', 1)).toBe('1,200+');
    expect(countAt('Không có số', 0.5)).toBe('Không có số');
  });
});
