import { EDGE, arrival, timeAt } from './theme-wave';

describe('theme wave', () => {
  it('runs the reveal easing both ways: time grows with progress, from 0 to 1', () => {
    expect(timeAt(0)).toBeCloseTo(0, 3);
    expect(timeAt(1)).toBeCloseTo(1, 3);
    let last = 0;
    for (let p = 0.1; p <= 1; p += 0.1) {
      expect(timeAt(p)).toBeGreaterThan(last);
      last = timeAt(p);
    }
    expect(timeAt(0.5)).toBeCloseTo(0.5, 1); // an ease-in-out is symmetric enough in the middle
  });

  it('reaches a point later the further it is, and never after the end', () => {
    const across = 2000;
    const reach = (EDGE * across) / 2;
    expect(arrival(0, across)).toBeCloseTo(0, 3);
    expect(arrival(reach / 4, across)).toBeLessThan(arrival(reach / 2, across));
    expect(arrival(reach / 2, across)).toBeLessThan(arrival(reach, across));
    expect(arrival(reach * 3, across)).toBeCloseTo(1, 3);
  });
});
