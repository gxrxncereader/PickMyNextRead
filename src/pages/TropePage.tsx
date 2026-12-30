import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, Compass, SlidersHorizontal, Sparkles} from 'lucide-react';
import {useParams} from 'react-router-dom';
import {BookCard} from '../components/BookCard';
import {DragonCrestDivider} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {
  FEATURED_TROPES,
  getFeaturedTropeByName,
  getFeaturedTropeBySlug,
} from '../data/featuredTropes';
import {buildAbsoluteSiteUrl, resolveAbsoluteImageUrl, useSEO} from '../hooks/useSEO';
import {
  compareBooksByAuthorSagaTome,
  normalizeText,
} from '../utils/libraryEngine';

const TROPE_BATCH_SIZE = 60;

export function TropePage() {
  const {slug} = useParams<{slug?: string}>();
  const {data} = useLibrary();
  const {route, navigate, openCatalogueWith, hrefFor} = useRouter();
  const [visibleCount, setVisibleCount] = useState<number>(TROPE_BATCH_SIZE);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const effectiveSlug = slug ?? route.tropeSlug;
  const tropeConfig = useMemo(
    () => getFeaturedTropeBySlug(effectiveSlug),
    [effectiveSlug],
  );

  const matchingBooks = useMemo(() => {
    if (!tropeConfig) return [];
    const normTrope = normalizeText(tropeConfig.trope);
    return data.livres
      .filter((livre) =>
        (livre.tropes ?? []).some((item) => normalizeText(item) === normTrope),
      )
      .sort(compareBooksByAuthorSagaTome);
  }, [data.livres, tropeConfig]);

  useEffect(() => {
    setVisibleCount(TROPE_BATCH_SIZE);
  }, [effectiveSlug]);

  const visibleBooks = useMemo(
    () => matchingBooks.slice(0, visibleCount),
    [matchingBooks, visibleCount],
  );
  const hasMoreBooks = visibleCount < matchingBooks.length;

  useEffect(() => {
    if (!hasMoreBooks) return;
    const target = loadMoreRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) =>
            Math.min(prev + TROPE_BATCH_SIZE, matchingBooks.length),
          );
        }
      },
      {rootMargin: '420px 0px'},
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMoreBooks, matchingBooks.length]);

  const seoPath = tropeConfig ? `tropes/${tropeConfig.slug}` : 'catalogue';
  const featuredCover = useMemo(() => {
    const withCover = matchingBooks.find((b) => Boolean(b.couverture?.trim()));
    return withCover?.couverture;
  }, [matchingBooks]);

  const collectionJsonLd = useMemo(() => {
    if (!tropeConfig) return null;
    const pageUrl = buildAbsoluteSiteUrl(seoPath);
    const resolvedCover = resolveAbsoluteImageUrl(featuredCover);
    const schema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Romans ${tropeConfig.trope} — Pick My Next Read`,
      description: tropeConfig.intro,
      url: pageUrl,
      inLanguage: 'fr-FR',
      isPartOf: {
        '@type': 'WebSite',
        name: 'Pick My Next Read',
        url: buildAbsoluteSiteUrl(''),
      },
      numberOfItems: matchingBooks.length,
    };
    if (resolvedCover) {
      schema.primaryImageOfPage = resolvedCover;
    }
    return schema;
  }, [tropeConfig, seoPath, featuredCover, matchingBooks.length]);

  useSEO({
    title: tropeConfig
      ? tropeConfig.seoTitle
      : 'Trope introuvable | Pick My Next Read',
    description: tropeConfig
      ? tropeConfig.seoDescription
      : 'Explorez les tropes de fantasy et de romantasy dans le catalogue Pick My Next Read.',
    image: featuredCover,
    path: seoPath,
    type: 'website',
    jsonLd: collectionJsonLd,
  });

  if (!tropeConfig) {
    return (
      <div className="min-h-screen parchment-paper-surface text-[#141A24] px-4 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="folio-frame-light bg-[#FAF7F0] p-10">
            <h1 className="font-display text-2xl font-semibold text-[#141A24]">
              Page trope introuvable
            </h1>
            <p className="mt-3 font-serif text-sm text-[#4A5362]">
              Ce trope ne dispose pas encore d&apos;une page dédiée, mais vous pouvez
              filtrer librement tous les tropes officiels directement dans le
              catalogue.
            </p>
            <button
              type="button"
              onClick={() => navigate('catalogue')}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#0D1626] px-6 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#152238] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Explorer le catalogue</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* Editorial Midnight Header Band with Sculpted Golden Arch */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 text-center">
          <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
            Guide des tropes · {matchingBooks.length.toLocaleString('fr-FR')}{' '}
            {matchingBooks.length > 1 ? 'romans répertoriés' : 'roman répertorié'}
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
            Romans{' '}
            <span className="italic font-normal text-[#DFC07A]">
              {tropeConfig.trope}
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-3xl font-serif text-sm sm:text-base leading-relaxed text-[#EAE3D2]/90">
            {tropeConfig.intro}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openCatalogueWith({tropes: [tropeConfig.trope]})}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[#DFC07A] bg-[#C8A252] px-5 py-2.5 font-serif text-sm font-semibold text-[#0D1626] hover:bg-[#DFC07A] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Affiner dans le catalogue</span>
            </button>
            <a
              href={hrefFor('quiz')}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  return;
                }
                e.preventDefault();
                navigate('quiz');
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[#C8A252]/55 bg-[#152238]/75 px-5 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:border-[#DFC07A] hover:bg-[#152238] transition-colors"
            >
              <Sparkles className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
              <span>Faire le quiz lecture (1 min)</span>
            </a>
          </div>
        </div>
        <MidnightArchTransition />
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Neighboring Tropes Block */}
        <section
          aria-labelledby="tropes-voisins-title"
          className="mb-10 rounded-[12px] border border-[#C8A252]/35 bg-[#FAF7F0] p-5 sm:p-6 shadow-[0_8px_24px_-16px_rgba(13,22,38,0.2)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 font-serif text-xs italic tracking-[0.12em] text-[#8E6F2D]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Si vous aimez {tropeConfig.trope}</span>
              </p>
              <h2
                id="tropes-voisins-title"
                className="mt-1 font-display text-xl font-semibold text-[#141A24]"
              >
                Tropes voisins à explorer
              </h2>
            </div>
            <a
              href={hrefFor('catalogue')}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  return;
                }
                e.preventDefault();
                openCatalogueWith({tropes: [tropeConfig.trope]});
              }}
              className="inline-flex items-center gap-1.5 font-serif text-xs font-medium text-[#4E1D2B] hover:text-[#141A24] transition-colors"
            >
              <span>Combiner avec d&apos;autres filtres</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {tropeConfig.neighbors.map((neighborName) => {
              const neighborPage = getFeaturedTropeByName(neighborName);
              if (neighborPage) {
                return (
                  <a
                    key={neighborName}
                    href={hrefFor('trope', neighborPage.slug)}
                    onClick={(e) => {
                      if (
                        e.metaKey ||
                        e.ctrlKey ||
                        e.shiftKey ||
                        e.altKey ||
                        e.button !== 0
                      ) {
                        return;
                      }
                      e.preventDefault();
                      navigate('trope', {tropeSlug: neighborPage.slug});
                    }}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-[8px] border border-[#C8A252]/50 bg-[#F8F5EE] px-4 py-2 font-serif text-sm font-medium text-[#141A24] hover:border-[#0D1626] hover:bg-[#0D1626] hover:text-[#F8F5EE] transition-colors"
                  >
                    <span>{neighborName}</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                  </a>
                );
              }
              return (
                <button
                  key={neighborName}
                  type="button"
                  onClick={() => openCatalogueWith({tropes: [neighborName]})}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-[8px] border border-[#C8A252]/40 bg-[#F8F5EE] px-4 py-2 font-serif text-sm text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                >
                  <span>{neighborName}</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Books Count & Default Sort Note */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 border-b border-[#C8A252]/30 pb-3">
          <h2 className="font-display text-2xl font-semibold text-[#141A24]">
            Tous les romans{' '}
            <span className="italic font-normal text-[#4E1D2B]">
              {tropeConfig.trope}
            </span>
          </h2>
          <p className="font-serif text-xs text-[#4A5362] tabular-nums">
            {matchingBooks.length.toLocaleString('fr-FR')}{' '}
            {matchingBooks.length > 1 ? 'ouvrages' : 'ouvrage'} · classés par auteur,
            saga et tome
          </p>
        </div>

        {/* Books Grid */}
        {visibleBooks.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:gap-5">
              {visibleBooks.map((livre) => (
                <BookCard key={livre.id} livre={livre} />
              ))}
            </div>

            {hasMoreBooks && (
              <div ref={loadMoreRef} className="mt-10 flex flex-col items-center gap-3">
                <p className="font-serif text-xs text-[#4A5362] tabular-nums">
                  {visibleBooks.length.toLocaleString('fr-FR')} sur{' '}
                  {matchingBooks.length.toLocaleString('fr-FR')} romans affichés
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) =>
                      Math.min(prev + TROPE_BATCH_SIZE, matchingBooks.length),
                    )
                  }
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[#0D1626] bg-[#FAF7F0] px-6 py-2.5 font-serif text-sm font-medium text-[#0D1626] hover:bg-[#0D1626] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                >
                  <span>Charger plus de romans</span>
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="folio-frame-light bg-[#FAF7F0] p-10 text-center">
            <p className="font-serif text-sm text-[#4A5362]">
              Aucun roman ne correspond encore à ce trope dans la bibliothèque.
            </p>
          </div>
        )}

        <DragonCrestDivider className="my-14 opacity-75" />

        {/* All 10 Trope Guides Index */}
        <section aria-labelledby="tous-guides-tropes-title" className="pb-4">
          <div className="text-center">
            <p className="font-serif text-xs italic tracking-[0.14em] text-[#8E6F2D]">
              Explorer la bibliothèque par trope
            </p>
            <h2
              id="tous-guides-tropes-title"
              className="mt-1 font-display text-2xl font-semibold text-[#141A24]"
            >
              Les 10 tropes incontournables
            </h2>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {FEATURED_TROPES.map((item) => {
              const isCurrent = item.slug === tropeConfig.slug;
              return (
                <a
                  key={item.slug}
                  href={hrefFor('trope', item.slug)}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={(e) => {
                    if (
                      e.metaKey ||
                      e.ctrlKey ||
                      e.shiftKey ||
                      e.altKey ||
                      e.button !== 0
                    ) {
                      return;
                    }
                    e.preventDefault();
                    navigate('trope', {tropeSlug: item.slug});
                  }}
                  className={`inline-flex min-h-[40px] items-center rounded-[8px] border px-4 py-2 font-serif text-sm transition-colors ${
                    isCurrent
                      ? 'border-[#0D1626] bg-[#0D1626] text-[#DFC07A] font-medium'
                      : 'border-[#C8A252]/40 bg-[#FAF7F0] text-[#141A24] hover:border-[#0D1626] hover:bg-[#0D1626] hover:text-[#F8F5EE]'
                  }`}
                >
                  {item.trope}
                </a>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
