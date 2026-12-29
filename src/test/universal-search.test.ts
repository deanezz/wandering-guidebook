import { describe, expect, it } from 'vitest';
import { inferSearchCategory, searchPlaces, type Place } from '@/lib/universal-search';

const countries: Place[] = [
  { slug: 'portugal', name: 'Portugal', flag: '🇵🇹', destinations: [{ slug: 'lisbon', name: 'Lisbon' }, { slug: 'porto', name: 'Porto' }] },
  { slug: 'italy', name: 'Italy', flag: '🇮🇹', destinations: [{ slug: 'rome', name: 'Rome' }] },
  { slug: 'spain', name: 'Spain', flag: '🇪🇸', destinations: [{ slug: 'malaga', name: 'Málaga' }] },
];

describe('universal travel search', () => {
  it('finds destinations and their parent countries', () => {
    expect(searchPlaces(countries, 'lis')).toMatchObject([{ label: 'Lisbon', country: 'portugal', destination: 'lisbon' }]);
    expect(searchPlaces(countries, 'italy')[0]).toMatchObject({ label: '🇮🇹 Italy', destination: '' });
  });

  it('keeps country suggestions first and returns all matching partial places', () => {
    expect(searchPlaces(countries, 'o').slice(0, 2).map((place) => place.label)).toEqual(['🇵🇹 Portugal', 'Lisbon']);
    expect(searchPlaces(countries, 'o')).toHaveLength(4);
  });

  it('infers a category and extracts the destination from natural language', () => {
    expect(inferSearchCategory('hotels in Rome')).toEqual({ category: 'stays', location: 'rome' });
    expect(inferSearchCategory('flights to Tokyo')).toEqual({ category: 'flights', location: 'tokyo' });
    expect(inferSearchCategory('Lisbon')).toEqual({ category: 'all', location: 'Lisbon' });
  });

  it('supports multi-word intents and common travel synonyms', () => {
    expect(inferSearchCategory('things to do in Rome')).toEqual({ category: 'activities', location: 'rome' });
    expect(inferSearchCategory('car hire near Porto')).toEqual({ category: 'transport', location: 'porto' });
    expect(inferSearchCategory('coffee in Málaga')).toEqual({ category: 'restaurants', location: 'malaga' });
  });

  it('matches accented place names without requiring accents', () => {
    expect(searchPlaces(countries, 'malaga')).toMatchObject([{ label: 'Málaga', country: 'spain', destination: 'malaga' }]);
  });

  it('does not invent matches for unknown places', () => {
    expect(searchPlaces(countries, 'Atlantis')).toEqual([]);
  });
});
