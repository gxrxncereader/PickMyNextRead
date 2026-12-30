import featuredTropesRaw from './featuredTropes.json';
import {normalizeText} from '../utils/libraryEngine';

export interface FeaturedTropeConfig {
  slug: string;
  trope: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  neighbors: string[];
}

export const FEATURED_TROPES: FeaturedTropeConfig[] =
  featuredTropesRaw as FeaturedTropeConfig[];

export function getFeaturedTropeBySlug(
  slug?: string,
): FeaturedTropeConfig | undefined {
  if (!slug) return undefined;
  const cleaned = slug.trim().toLowerCase().replace(/\.html$/, '');
  return FEATURED_TROPES.find((item) => item.slug === cleaned);
}

export function getFeaturedTropeByName(
  tropeName?: string,
): FeaturedTropeConfig | undefined {
  if (!tropeName) return undefined;
  const norm = normalizeText(tropeName);
  return FEATURED_TROPES.find((item) => normalizeText(item.trope) === norm);
}
