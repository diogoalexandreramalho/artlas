import { describe, expect, it } from 'vitest';

import { groupByCity, kmBetween, legLabel, nearestNeighbourRoute, routeKm } from './geo';

const louvre = { lat: 48.8606, lon: 2.3376 };
const orsay = { lat: 48.86, lon: 2.3266 };
const prado = { lat: 40.4138, lon: -3.6921 };

describe('kmBetween', () => {
  it('is about 1 km between the Louvre and Orsay', () => {
    expect(kmBetween(louvre, orsay)).toBeCloseTo(0.8, 1);
  });
  it('is about 1050 km from Paris to Madrid', () => {
    expect(kmBetween(louvre, prado)).toBeGreaterThan(1000);
    expect(kmBetween(louvre, prado)).toBeLessThan(1100);
  });
});

describe('nearestNeighbourRoute', () => {
  it('always moves to the closest remaining stop', () => {
    const a = { id: 'a', lat: 0, lon: 0 };
    const far = { id: 'far', lat: 0, lon: 10 };
    const near = { id: 'near', lat: 0, lon: 1 };
    expect(nearestNeighbourRoute([a, far, near]).map((s) => s.id)).toEqual(['a', 'near', 'far']);
  });
  it('returns short lists unchanged', () => {
    expect(nearestNeighbourRoute([louvre])).toEqual([louvre]);
  });
  it('sums leg lengths', () => {
    expect(routeKm([louvre, orsay, louvre])).toBeCloseTo(2 * kmBetween(louvre, orsay), 6);
  });
});

describe('legLabel', () => {
  it('walks short legs and takes transit for long ones', () => {
    expect(legLabel(1)).toBe('1.0 km · 12 min walk');
    expect(legLabel(12)).toBe('12 km · transit');
  });
});

describe('groupByCity', () => {
  it('clusters by city, centres on the mean and sorts by weight', () => {
    const ms = [
      { city: 'Paris', country: 'France', lat: 48, lon: 2, n: 1 },
      { city: 'Madrid', country: 'Spain', lat: 40, lon: -3, n: 5 },
      { city: 'Paris', country: 'France', lat: 50, lon: 4, n: 2 },
    ];
    const cities = groupByCity(ms, (m) => m.n);
    expect(cities.map((c) => [c.city, c.count])).toEqual([
      ['Madrid', 5],
      ['Paris', 3],
    ]);
    expect(cities[1].lat).toBe(49);
    expect(cities[1].lon).toBe(3);
  });
});
