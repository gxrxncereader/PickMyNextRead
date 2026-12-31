import React, {createContext, useCallback, useContext, useEffect, useMemo} from 'react';
import {useLocation, useNavigate, useNavigationType} from 'react-router-dom';
import {CatalogueFilters, PageId} from '../types/library';
import {resolveExcludedWarningSelections} from '../data/contentWarnings';
import {EMPTY_FILTERS} from '../utils/libraryEngine';

export interface RouteState {
  page: PageId;
  bookId?: string;
  tropeSlug?: string;
  cataloguePreset?: Partial<CatalogueFilters>;
  fromRandom?: boolean;
}

interface RouterContextValue {
  route: RouteState;
  navigate: (
    page: PageId,
    options?: {
      bookId?: string;
      tropeSlug?: string;
      cataloguePreset?: Partial<CatalogueFilters>;
      fromRandom?: boolean;
    },
  ) => void;
  openBook: (bookId: string, options?: {fromRandom?: boolean}) => void;
  openCatalogueWith: (preset: Partial<CatalogueFilters>) => void;
  returnToCatalogue: () => void;
  syncCatalogueUrl: (filters: CatalogueFilters) => string;
  hrefFor: (page: PageId, param?: string) => string;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function getRouterBasename(): string {
  if (typeof window !== 'undefined') {
    if (
      window.location.pathname === '/PickMyNextRead' ||
      window.location.pathname.startsWith('/PickMyNextRead/')
    ) {
      return '/PickMyNextRead';
    }
  }
  const viteBase = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  if (viteBase && viteBase !== '.' && viteBase.startsWith('/')) {
    return viteBase;
  }
  return '';
}

function readMultiParam(params: URLSearchParams, key: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of params.getAll(key)) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const norm = trimmed.toLowerCase();
    if (seen.has(norm)) continue;
    seen.add(norm);
    result.push(trimmed);
  }
  return result;
}

export function parseCatalogueSearchParams(
  search: string,
): Partial<CatalogueFilters> {
  const params = new URLSearchParams(search);
  const preset: Partial<CatalogueFilters> = {};

  const q = params.get('q');
  const genres = readMultiParam(params, 'genre');
  const publics = readMultiParam(params, 'public');
  const tropes = readMultiParam(params, 'trope');
  const ambiances = readMultiParam(params, 'ambiance');
  const geographie = readMultiParam(params, 'geographie');
  const creatures = readMultiParam(params, 'creature');
  const spicyRaw = params.get('spicy');
  const coupsDeCoeurRaw = params.get('coupsdecoeur');
  const francophoneRaw = params.get('francophone');
  const editeurParam = params.get('editeur');
  const formatParam = params.get('format');
  const tags = readMultiParam(params, 'tag');
  const exclureParams = readMultiParam(params, 'exclure');
  const triParam = params.get('tri');

  if (q && q.trim()) preset.recherche = q;
  if (genres.length > 0) preset.genres = genres;
  if (publics.length > 0) preset.publics = publics;
  if (tropes.length > 0) preset.tropes = tropes;
  if (ambiances.length > 0) preset.ambiances = ambiances;
  if (geographie.length > 0) preset.geographie = geographie;
  if (creatures.length > 0) preset.creatures = creatures;
  if (spicyRaw !== null && spicyRaw !== '') {
    const n = Number(spicyRaw);
    if (!Number.isNaN(n) && n >= 0 && n <= 3) preset.spicy = Math.round(n);
  }
  if (coupsDeCoeurRaw === '1' || coupsDeCoeurRaw === 'true') {
    preset.coupDeCoeurUniquement = true;
  }
  if (francophoneRaw === '1' || francophoneRaw === 'true') {
    preset.fantasyFrancophoneUniquement = true;
  }
  if (editeurParam && editeurParam.trim()) {
    preset.editeurNom = editeurParam.trim();
  }
  if (formatParam === 'oneshot' || formatParam === 'saga') {
    preset.format = formatParam;
  }
  if (tags.length > 0) preset.tags = tags;
  if (exclureParams.length > 0) {
    preset.avertissementsExclus = resolveExcludedWarningSelections(exclureParams);
  }
  if (
    triParam === 'auteur' ||
    triParam === 'recent' ||
    triParam === 'ancien' ||
    triParam === 'titre' ||
    triParam === 'spicy-asc' ||
    triParam === 'spicy-desc'
  ) {
    preset.tri = triParam;
  }
  return preset;
}

export function serializeCatalogueFiltersToSearch(
  p?: Partial<CatalogueFilters>,
): string {
  if (!p) return '';
  const params = new URLSearchParams();
  if (p.recherche?.trim()) params.set('q', p.recherche.trim());
  for (const item of p.genres ?? []) params.append('genre', item);
  for (const item of p.publics ?? []) params.append('public', item);
  for (const item of p.tropes ?? []) params.append('trope', item);
  for (const item of p.ambiances ?? []) params.append('ambiance', item);
  for (const item of p.geographie ?? []) params.append('geographie', item);
  for (const item of p.creatures ?? []) params.append('creature', item);
  if (p.spicy !== undefined && p.spicy !== null) params.set('spicy', String(p.spicy));
  if (p.coupDeCoeurUniquement) params.set('coupsdecoeur', '1');
  if (p.fantasyFrancophoneUniquement) params.set('francophone', '1');
  if (p.editeurNom) {
    params.set('editeur', p.editeurNom);
  } else if (p.editeurs?.[0]) {
    params.set('editeur', p.editeurs[0]);
  }
  if (p.format === 'oneshot' || p.format === 'saga') {
    params.set('format', p.format);
  }
  for (const item of p.tags ?? []) params.append('tag', item);
  for (const item of p.avertissementsExclus ?? []) params.append('exclure', item);
  if (p.tri && p.tri !== 'auteur') {
    params.set('tri', p.tri);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function buildCleanPath(
  page: PageId,
  options?: {
    bookId?: string;
    tropeSlug?: string;
    cataloguePreset?: Partial<CatalogueFilters>;
  },
): string {
  if (page === 'accueil') return '/';
  if (page === 'livre') {
    return options?.bookId ? `/livre/${encodeURIComponent(options.bookId)}` : '/livre';
  }
  if (page === 'trope') {
    return options?.tropeSlug
      ? `/tropes/${encodeURIComponent(options.tropeSlug)}`
      : '/catalogue';
  }
  if (page === 'catalogue') {
    const search = serializeCatalogueFiltersToSearch(options?.cataloguePreset);
    return `/catalogue${search}`;
  }
  return `/${page}`;
}

function parseLocationToRoute(
  pathname: string,
  search: string,
  locationState: unknown,
): RouteState {
  const segments = pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  const first = (segments[0] ?? '').toLowerCase().replace(/\.html$/, '');
  const params = new URLSearchParams(search);
  const statePreset =
    locationState &&
    typeof locationState === 'object' &&
    'cataloguePreset' in locationState
      ? (locationState as {cataloguePreset?: Partial<CatalogueFilters>}).cataloguePreset
      : undefined;

  if (first === 'catalogue') {
    const fromParams = parseCatalogueSearchParams(search);
    const hasQueryParams = Object.keys(fromParams).length > 0;
    const mergedPreset = statePreset
      ? {...EMPTY_FILTERS, ...fromParams, ...statePreset}
      : hasQueryParams
        ? {...EMPTY_FILTERS, ...fromParams}
        : undefined;
    return {
      page: 'catalogue',
      cataloguePreset: mergedPreset,
    };
  }

  if (first === 'livre') {
    const rawId = segments[1]
      ? decodeURIComponent(segments.slice(1).join('/'))
      : params.get('id') ?? undefined;
    const fromRandom = Boolean(
      locationState &&
        typeof locationState === 'object' &&
        'fromRandom' in locationState &&
        (locationState as {fromRandom?: boolean}).fromRandom,
    );
    return {
      page: 'livre',
      bookId: rawId,
      fromRandom,
    };
  }

  if (first === 'tropes') {
    const rawSlug = segments[1]
      ? decodeURIComponent(segments[1]).replace(/\.html$/i, '')
      : undefined;
    return {
      page: 'trope',
      tropeSlug: rawSlug,
    };
  }

  if (first === 'nouveautes') return {page: 'nouveautes'};
  if (first === 'grimoire') return {page: 'grimoire'};
  if (first === 'editeurs') return {page: 'editeurs'};
  if (first === 'coulisses') return {page: 'coulisses'};
  if (first === 'ma-liste') return {page: 'ma-liste'};
  if (first === 'quiz') return {page: 'quiz'};
  if (first === 'a-propos') return {page: 'a-propos'};
  if (first === 'mentions-legales') return {page: 'mentions-legales'};
  if (first === 'confidentialite') return {page: 'confidentialite'};
  if (first === 'contact') return {page: 'contact'};
  if (first === 'admin') return {page: 'admin'};
  return {page: 'accueil'};
}

export function RouterProvider({children}: {children: React.ReactNode}) {
  const location = useLocation();
  const rrNavigate = useNavigate();
  const navigationType = useNavigationType();
  const basename = useMemo(() => getRouterBasename(), []);

  // Automatically upgrade legacy hash URLs (#/livre/..., #/catalogue?...) to clean HTML5 URLs
  useEffect(() => {
    const rawHash = location.hash;
    if (!rawHash || !rawHash.startsWith('#/')) return;
    const cleaned = rawHash.slice(1);
    const target = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
    rrNavigate(target, {replace: true});
  }, [location.hash, rrNavigate]);

  // Scroll cleanly to top on forward navigation, while preserving scroll restoration on Back/Forward (POP)
  useEffect(() => {
    if (navigationType === 'POP') return;
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
  }, [location.pathname, navigationType]);

  const route = useMemo(
    () => parseLocationToRoute(location.pathname, location.search, location.state),
    [location.pathname, location.search, location.state],
  );

  const navigate = useCallback(
    (
      page: PageId,
      options?: {
        bookId?: string;
        tropeSlug?: string;
        cataloguePreset?: Partial<CatalogueFilters>;
        fromRandom?: boolean;
      },
    ) => {
      const nextPath = buildCleanPath(page, options);
      const nextPathname = nextPath.split('?')[0];
      const currentNormalizedPath = location.pathname.replace(/\/+$/, '') || '/';
      const isComingFromCatalogue = currentNormalizedPath === '/catalogue';
      const nextState = options?.cataloguePreset
        ? {cataloguePreset: {...EMPTY_FILTERS, ...options.cataloguePreset}}
        : page === 'livre' && (isComingFromCatalogue || options?.fromRandom)
          ? {
              ...(isComingFromCatalogue ? {fromCatalogue: true} : {}),
              ...(options?.fromRandom ? {fromRandom: true} : {}),
            }
          : undefined;
      rrNavigate(nextPath, {state: nextState});
      if (nextPathname === location.pathname) {
        window.scrollTo({top: 0, behavior: 'smooth'});
      }
    },
    [location.pathname, rrNavigate],
  );

  const openBook = useCallback(
    (bookId: string, options?: {fromRandom?: boolean}) => {
      navigate('livre', {bookId, fromRandom: options?.fromRandom});
    },
    [navigate],
  );

  const openCatalogueWith = useCallback(
    (preset: Partial<CatalogueFilters>) => {
      navigate('catalogue', {cataloguePreset: preset});
    },
    [navigate],
  );

  const returnToCatalogue = useCallback(() => {
    const fromCatalogue = Boolean(
      location.state &&
        typeof location.state === 'object' &&
        'fromCatalogue' in location.state &&
        (location.state as {fromCatalogue?: boolean}).fromCatalogue,
    );
    if (fromCatalogue) {
      rrNavigate(-1);
    } else {
      navigate('catalogue');
    }
  }, [location.state, rrNavigate, navigate]);

  const syncCatalogueUrl = useCallback(
    (filters: CatalogueFilters): string => {
      const nextSearch = serializeCatalogueFiltersToSearch(filters);
      const nextPath = `/catalogue${nextSearch}`;
      const normalizedPath = location.pathname.replace(/\/+$/, '');
      if (normalizedPath === '/catalogue' && location.search !== nextSearch) {
        rrNavigate(nextPath, {replace: true});
      }
      return nextSearch;
    },
    [location.pathname, location.search, rrNavigate],
  );

  const hrefFor = useCallback(
    (page: PageId, param?: string): string => {
      const cleanPath = buildCleanPath(
        page,
        page === 'trope' ? {tropeSlug: param} : {bookId: param},
      );
      if (!basename) return cleanPath;
      return cleanPath === '/' ? `${basename}/` : `${basename}${cleanPath}`;
    },
    [basename],
  );

  return (
    <RouterContext.Provider
      value={{
        route,
        navigate,
        openBook,
        openCatalogueWith,
        returnToCatalogue,
        syncCatalogueUrl,
        hrefFor,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used within RouterProvider');
  }
  return ctx;
}
