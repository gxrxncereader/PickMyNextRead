import React, {useEffect, useMemo, useState} from 'react';
import {ArrowRight, BookOpen, Layers, Search, X} from 'lucide-react';
import {
  CrownFolioDivider,
  GrimoireAstrolabeDivider,
} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {useSEO} from '../hooks/useSEO';
import {
  buildCatalogPublishers,
  CatalogPublisherEntry,
  CatalogPublisherLabelEntry,
  PUBLISHER_CATEGORIES,
} from '../data/defaultPublishers';
import {MaisonEditionCategorie} from '../types/library';
import {normalizeText} from '../utils/libraryEngine';

type PublisherFilterId = 'tous' | MaisonEditionCategorie;

const QUICK_INDEX_INITIAL_LIMIT = 24;

function formatGenreSummary(genres: string[]): string {
  if (genres.length === 0) {
    return 'Maison d’édition présente dans les rayonnages de la bibliothèque.';
  }
  if (genres.length === 1) {
    return `Maison d’édition présente au catalogue, notamment en ${genres[0]}.`;
  }
  const head = genres.slice(0, -1).join(', ');
  const tail = genres[genres.length - 1];
  return `Maison d’édition présente au catalogue, notamment en ${head} et ${tail}.`;
}

function formatPublisherTotalSummary(
  total: number,
  labels: CatalogPublisherLabelEntry[],
): string {
  const base = `${total} ${total > 1 ? 'livres' : 'livre'}`;
  if (labels.length === 0) return base;
  if (labels.length === 1) {
    return `${base} dont ${labels[0].nom} ${labels[0].count}`;
  }
  const head = labels
    .slice(0, -1)
    .map((label) => `${label.nom} ${label.count}`)
    .join(', ');
  const tail = labels[labels.length - 1];
  return `${base} dont ${head} et ${tail.nom} ${tail.count}`;
}

function estimateCardWeight(entry: CatalogPublisherEntry): number {
  const descLen = (entry.publisher.description || '').length || 80;
  const labelsWeight = entry.labelEntries.reduce(
    (sum, label) => sum + 95 + label.description.length * 0.55,
    entry.labelEntries.length > 0 ? 70 : 0,
  );
  return 210 + descLen * 0.5 + labelsWeight;
}

const CATEGORY_ACCENTS: Record<
  MaisonEditionCategorie,
  {label: string; textClass: string; badgeBorder: string; accentBar: string}
> = {
  specialise: {
    label: 'Imaginaire & Spécialisée',
    textClass: 'text-[#1B4332]',
    badgeBorder: 'border-[#1B4332]/30 bg-[#1B4332]/8 text-[#1B4332]',
    accentBar: 'from-[#1B4332]/40 via-[#C8A252]/75 to-transparent',
  },
  romantasy: {
    label: 'Romantasy & New Adult',
    textClass: 'text-[#735217]',
    badgeBorder: 'border-[#735217]/30 bg-[#C8A252]/12 text-[#735217]',
    accentBar: 'from-[#735217]/40 via-[#C8A252]/75 to-transparent',
  },
  jeunesse: {
    label: 'Jeunesse & Young Adult',
    textClass: 'text-[#1E4A36]',
    badgeBorder: 'border-[#1E4A36]/30 bg-[#1E4A36]/8 text-[#1E4A36]',
    accentBar: 'from-[#1E4A36]/40 via-[#C8A252]/75 to-transparent',
  },
  generaliste: {
    label: 'Grande maison & Poche',
    textClass: 'text-[#735217]',
    badgeBorder: 'border-[#735217]/35 bg-[#C8A252]/12 text-[#6B4D15]',
    accentBar: 'from-[#735217]/45 via-[#C8A252]/80 to-transparent',
  },
};

function PublisherColophonEmblem({
  name,
  categorie,
}: {
  name: string;
  categorie: MaisonEditionCategorie;
}) {
  const cleaned = name
    .replace(/^(?:éditions?|editions?|collection|l['’]|la|le|les)\s+/i, '')
    .trim();
  const initial = (cleaned[0] || name[0] || 'M').toUpperCase();

  const fillTone =
    categorie === 'romantasy'
      ? '#4E1D2B'
      : categorie === 'specialise'
        ? '#1B3B2B'
        : categorie === 'jeunesse'
          ? '#152238'
          : '#2B2318';

  return (
    <div
      className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#C8A252]/70 shadow-[0_6px_16px_-10px_rgba(13,22,38,0.45)]"
      style={{backgroundColor: fillTone}}
      aria-hidden="true"
    >
      <span className="pointer-events-none absolute inset-1 rounded-full border border-[#DFC07A]/45" />
      <span className="font-display text-lg font-semibold italic text-[#F5E1A8]">
        {initial}
      </span>
    </div>
  );
}

function useIsDesktopTwoCols(): boolean {
  const [isTwoCols, setIsTwoCols] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(min-width: 768px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsTwoCols(e.matches);
    setIsTwoCols(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isTwoCols;
}

export function PublishersPage() {
  const {data, maisonsEdition} = useLibrary();
  const {openCatalogueWith, navigate, hrefFor} = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<PublisherFilterId>('tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFullIndex, setShowFullIndex] = useState(false);
  const isTwoCols = useIsDesktopTwoCols();

  useSEO({
    title:
      "Maisons d'édition de l'imaginaire & labels Fantasy en France | Pick My Next Read",
    description:
      "Explorez les maisons d'édition de l'imaginaire, labels Fantasy, Romantasy et Young Adult présents au catalogue : Bookmark, De Saxus, Bragelonne, BMR, Hachette Romans, Korrigan et plus.",
    path: 'editeurs',
  });

  // Automatically generated from bibliotheque.json (only count > 0, sorted descending by book count)
  const catalogPublishers = useMemo(
    () => buildCatalogPublishers(data.livres, maisonsEdition),
    [data.livres, maisonsEdition],
  );

  const totalLabels = useMemo(
    () =>
      catalogPublishers.reduce(
        (sum, entry) => sum + entry.labelEntries.length,
        0,
      ),
    [catalogPublishers],
  );

  const filteredPublishers = useMemo(() => {
    const query = normalizeText(searchQuery);
    return catalogPublishers.filter(({publisher, labelEntries}) => {
      if (selectedCategory !== 'tous' && publisher.categorie !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      const haystack = normalizeText(
        [
          publisher.nom,
          publisher.description,
          ...labelEntries.flatMap((l) => [l.nom, l.description]),
          ...(publisher.editeursAssocies ?? []),
        ].join(' '),
      );
      return haystack.includes(query);
    });
  }, [catalogPublishers, selectedCategory, searchQuery]);

  // Balanced 2-column masonry distribution on md+ so short cards stay compact with zero giant gaps
  const masonryColumns = useMemo(() => {
    const left: CatalogPublisherEntry[] = [];
    const right: CatalogPublisherEntry[] = [];
    let leftHeight = 0;
    let rightHeight = 0;

    for (const entry of filteredPublishers) {
      const weight = estimateCardWeight(entry);
      if (leftHeight <= rightHeight) {
        left.push(entry);
        leftHeight += weight;
      } else {
        right.push(entry);
        rightHeight += weight;
      }
    }

    return [left, right] as const;
  }, [filteredPublishers]);

  const visibleIndexPublishers = showFullIndex
    ? filteredPublishers
    : filteredPublishers.slice(0, QUICK_INDEX_INITIAL_LIMIT);

  const scrollToPublisher = (id: string) => {
    const el = document.getElementById(`editeur-${id}`);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const handleExplorePublisher = (entry: CatalogPublisherEntry) => {
    openCatalogueWith({
      editeurs: entry.matchTerms,
      editeurNom: entry.publisher.nom,
    });
  };

  const handleExploreLabel = (label: CatalogPublisherLabelEntry) => {
    openCatalogueWith({
      editeurs: label.matchTerms,
      editeurNom: label.nom,
    });
  };

  const renderPublisherCard = (entry: CatalogPublisherEntry) => {
    const {publisher, count, topGenres, labelEntries} = entry;
    const accent = CATEGORY_ACCENTS[publisher.categorie];
    const hasLabels = labelEntries.length > 0;

    return (
      <article
        key={publisher.id}
        id={`editeur-${publisher.id}`}
        className="group flex w-full flex-col scroll-mt-24 relative rounded-[22px] border border-[#C8A252]/55 bg-[#FCFBF7] p-6 sm:p-7 shadow-[0_14px_34px_-22px_rgba(13,22,38,0.22),inset_0_0_0_4px_rgba(248,245,238,0.88),inset_0_0_0_5px_rgba(200,162,82,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C8A252] hover:shadow-[0_22px_42px_-22px_rgba(13,22,38,0.32),0_0_0_1px_rgba(200,162,82,0.35)]"
      >
        {/* Top Row: Engraved Emblem + Publisher Title & Editorial Family */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <PublisherColophonEmblem
              name={publisher.nom}
              categorie={publisher.categorie}
            />
            <div className="min-w-0">
              <p
                className={`font-serif text-xs font-semibold tracking-[0.08em] ${accent.textClass}`}
              >
                {accent.label}
              </p>
              <h2 className="mt-0.5 font-display text-2xl sm:text-[1.6rem] font-semibold leading-tight text-[#141A24] group-hover:text-[#4E1D2B] transition-colors">
                {publisher.nom}
              </h2>
            </div>
          </div>

          <span className="shrink-0 font-serif text-xs font-medium text-[#6B5733] tabular-nums pt-1">
            {count} {count > 1 ? 'romans' : 'roman'}
          </span>
        </div>

        {/* Subtle Gold Hairline Divider */}
        <div
          aria-hidden="true"
          className={`mt-4 h-[1px] w-full bg-gradient-to-r ${accent.accentBar}`}
        />

        {/* Editorial Line Description */}
        <p className="mt-4 font-serif text-sm sm:text-[15px] leading-relaxed text-[#2B3340]">
          {publisher.description || formatGenreSummary(topGenres)}
        </p>

        {/* Dedicated Labels & Collections Sub-Section */}
        {hasLabels && (
          <div className="mt-5 rounded-[14px] border border-[#DFD6C3] bg-[#F8F5EE]/90 p-4 sm:p-4.5">
            <div className="flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#4E1D2B]">
              <Layers
                className="h-3.5 w-3.5 text-[#C8A252]"
                aria-hidden="true"
              />
              <span>
                {labelEntries.length > 1
                  ? 'Labels & collections associés'
                  : 'Label & collection associé'}
              </span>
            </div>

            <div className="mt-3 space-y-3 divide-y divide-[#DFD6C3]/75">
              {labelEntries.map((label, index) => (
                <div
                  key={label.nom}
                  className={index > 0 ? 'pt-3' : ''}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <h3 className="font-display text-sm font-semibold text-[#152238]">
                        {label.nom}
                      </h3>
                      <span className="font-serif text-xs text-[#6B5733] tabular-nums">
                        {label.count} {label.count > 1 ? 'romans' : 'roman'}
                      </span>
                    </div>

                    {label.count > 0 && (
                      <button
                        type="button"
                        onClick={() => handleExploreLabel(label)}
                        className="inline-flex items-center gap-1 font-serif text-xs font-medium text-[#4E1D2B] underline decoration-[#C8A252]/70 underline-offset-4 hover:text-[#0D1626] hover:decoration-[#0D1626] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Voir ce label</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {label.description && (
                    <p className="mt-1 font-serif text-xs sm:text-[13px] leading-relaxed text-[#4A5362]">
                      {label.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Card Footer: Snug Directly Below Content (No Forced Whitespace) */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#DFD6C3]/90 pt-4">
          <div className="inline-flex items-start gap-2 font-serif text-xs text-[#4A5362] leading-snug">
            <BookOpen
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#735217]"
              aria-hidden="true"
            />
            <span className="tabular-nums">
              {formatPublisherTotalSummary(count, labelEntries)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleExplorePublisher(entry)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#0D1626] bg-[#0D1626] px-4 py-1.5 font-serif text-xs font-medium text-[#F8F5EE] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Explorer le catalogue de cet éditeur</span>
            <ArrowRight
              className="h-3.5 w-3.5 text-[#DFC07A]"
              aria-hidden="true"
            />
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* 1. MIDNIGHT BLUE EDITORIAL HEADER WITH GOLDEN ARCH */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-serif text-xs italic tracking-[0.18em] text-[#DFC07A]">
              Annuaire éditorial de l’imaginaire
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
              Maisons d’édition{' '}
              <span className="italic font-normal text-[#DFC07A]">
                de l’imaginaire
              </span>
            </h1>
            <p className="mt-4 font-serif text-sm sm:text-base leading-relaxed text-[#EAE3D2]/88">
              Des maisons historiques de la fantasy aux jeunes labels de romantasy et
              aux éditeurs indépendants francophones : découvrez tous les éditeurs
              présents dans la bibliothèque, classés par nombre d’ouvrages.
            </p>
          </div>

          <GrimoireAstrolabeDivider tone="gold" className="mt-7" />

          {/* Editorial Metrics & Live Search Bar */}
          <div className="mt-7 mx-auto max-w-2xl space-y-5">
            <div className="relative">
              <label htmlFor="publishers-search" className="sr-only">
                Rechercher une maison d’édition ou un label
              </label>
              <Search
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C8A252]"
                aria-hidden="true"
              />
              <input
                id="publishers-search"
                type="text"
                inputMode="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une maison d’édition ou un label (ex. Korrigan, BMR, Yra, Hachette Heroes)…"
                className="h-12 w-full rounded-full border border-[#C8A252]/55 bg-[#09101D]/90 pl-11 pr-10 font-serif text-sm text-[#F8F5EE] placeholder:text-[#EAE3D2]/55 focus:border-[#DFC07A] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer la recherche"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#EAE3D2]/70 hover:text-[#F8F5EE] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-serif text-xs text-[#EAE3D2]/80 tabular-nums">
              <span>
                <strong className="font-semibold text-[#DFC07A]">
                  {catalogPublishers.length}
                </strong>{' '}
                maisons d’édition au catalogue
              </span>
              <span aria-hidden="true" className="text-[#C8A252]/60">
                ·
              </span>
              <span>
                <strong className="font-semibold text-[#DFC07A]">
                  {totalLabels}
                </strong>{' '}
                labels et collections associés
              </span>
              <span aria-hidden="true" className="text-[#C8A252]/60">
                ·
              </span>
              <span>
                <strong className="font-semibold text-[#DFC07A]">
                  {data.livres.length}
                </strong>{' '}
                romans indexés au catalogue
              </span>
            </div>
          </div>

          {/* Editorial Category Filter Ribbon */}
          <div
            role="tablist"
            aria-label="Filtrer par famille d’éditeurs"
            className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5"
          >
            {PUBLISHER_CATEGORIES.map((category) => {
              const active = selectedCategory === category.id;
              const count =
                category.id === 'tous'
                  ? catalogPublishers.length
                  : catalogPublishers.filter(
                      (entry) => entry.publisher.categorie === category.id,
                    ).length;

              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 font-serif text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#DFC07A] bg-[#C8A252] text-[#0D1626] font-semibold shadow-[0_8px_20px_-8px_rgba(200,162,82,0.55)]'
                      : 'border-[#C8A252]/45 bg-[#152238]/85 text-[#EAE3D2] hover:border-[#DFC07A] hover:text-[#F8F5EE]'
                  }`}
                >
                  <span>{category.label}</span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      active ? 'text-[#0D1626]/80' : 'text-[#DFC07A]'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <MidnightArchTransition bottomFill="#F8F5EE" />
      </section>

      {/* 2. QUICK JUMP INDEX RIBBON ON PARCHMENT */}
      {filteredPublishers.length > 0 && (
        <section
          aria-label="Index rapide des maisons d’édition"
          className="border-b border-[#DFD6C3] bg-[#F1ECE1]/75 py-5"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
              {visibleIndexPublishers.map(({publisher, count}) => (
                <button
                  key={publisher.id}
                  type="button"
                  onClick={() => scrollToPublisher(publisher.id)}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#C8A252]/50 bg-[#FCFBF7] px-3 py-1 font-serif text-xs text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{publisher.nom}</span>
                  <span className="text-[11px] opacity-70 tabular-nums">({count})</span>
                </button>
              ))}
              {filteredPublishers.length > QUICK_INDEX_INITIAL_LIMIT && (
                <button
                  type="button"
                  onClick={() => setShowFullIndex((prev) => !prev)}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[#4E1D2B]/40 bg-transparent px-3 py-1 font-serif text-xs italic text-[#4E1D2B] hover:bg-[#4E1D2B]/8 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {showFullIndex
                    ? 'Réduire l’index'
                    : `Voir les ${filteredPublishers.length - QUICK_INDEX_INITIAL_LIMIT} autres`}
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 3. PUBLISHER EDITORIAL FOLIO CARDS (ADAPTIVE MASONRY HEIGHTS, DESCENDING BY COUNT) */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <CrownFolioDivider tone="burgundy" className="mb-10" />

        {filteredPublishers.length === 0 ? (
          <div className="folio-frame-light bg-[#FCFBF7] p-12 text-center max-w-xl mx-auto">
            <h2 className="font-display text-2xl font-semibold text-[#141A24]">
              Aucune maison d’édition trouvée
            </h2>
            <p className="mt-2 font-serif text-sm text-[#4A5362]">
              Essayez un autre mot-clé ou réinitialisez le filtre de catégorie pour
              afficher l’ensemble des {catalogPublishers.length} maisons d’édition.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('tous');
                setSearchQuery('');
              }}
              className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0D1626] px-6 py-2 font-serif text-sm text-[#F8F5EE] hover:bg-[#1B3B2B] transition-colors cursor-pointer"
            >
              Afficher toutes les maisons
            </button>
          </div>
        ) : isTwoCols ? (
          <div className="grid grid-cols-2 gap-6 items-start">
            <div className="flex flex-col gap-6">
              {masonryColumns[0].map((entry) => renderPublisherCard(entry))}
            </div>
            <div className="flex flex-col gap-6">
              {masonryColumns[1].map((entry) => renderPublisherCard(entry))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {filteredPublishers.map((entry) => renderPublisherCard(entry))}
          </div>
        )}

        {/* Bottom Editorial Callout linking to Catalogue & Grimoire */}
        <div className="mt-16 folio-frame-dark bg-[#0D1626] px-6 py-10 sm:px-12 sm:py-12 text-center text-[#F8F5EE]">
          <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
            Poursuivre l’exploration
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#F8F5EE]">
            Envie de croiser un éditeur avec un genre ou un trope ?
          </h2>
          <p className="mx-auto mt-3 max-w-xl font-serif text-sm sm:text-base text-[#EAE3D2]/85">
            Depuis le Catalogue, combinez librement une maison d’édition avec nos filtres
            de genres, de tropes, de créatures, de niveau spicy ou de Fantasy francophone.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href={hrefFor('catalogue')}
              onClick={(e) => {
                e.preventDefault();
                navigate('catalogue');
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#DFC07A] bg-[#C8A252] px-7 py-2.5 font-serif text-sm font-semibold text-[#0D1626] hover:bg-[#DFC07A] transition-colors whitespace-nowrap"
            >
              <span>Ouvrir le Catalogue complet</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={hrefFor('grimoire')}
              onClick={(e) => {
                e.preventDefault();
                navigate('grimoire');
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C8A252]/55 bg-[#152238] px-6 py-2.5 font-serif text-sm text-[#F8F5EE] hover:border-[#DFC07A] hover:text-[#DFC07A] transition-colors whitespace-nowrap"
            >
              <span>Consulter le Grimoire des genres</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
