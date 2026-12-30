import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {BookCard} from '../components/BookCard';
import {DragonCrestDivider} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {useSEO} from '../hooks/useSEO';
import {
  formatFrenchDate,
  formatPublicAuthor,
  getBookExplicitSerie,
  getBookGenres,
  getBookTomeNumber,
  normalizeText,
} from '../utils/libraryEngine';

const RECENT_DAYS_WINDOW = 60;
const MAX_RECENT_BOOKS = 120;
const NEW_ARRIVALS_BATCH_SIZE = 48;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function formatLocalDateIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return (
    dt.getFullYear() === y &&
    dt.getMonth() === m - 1 &&
    dt.getDate() === d
  );
}

function subtractDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - days);
  return formatLocalDateIso(dt);
}

function getNormalizedAuthorKey(auteur: string): string {
  return normalizeText(
    formatPublicAuthor(auteur)
      .replace(/\b([A-Za-zÀ-ÖØ-öø-ÿ])\.(?=[A-Za-zÀ-ÖØ-öø-ÿ])/g, '$1. ')
      .replace(/\s+/g, ' '),
  );
}

export function NewArrivalsPage() {
  const {data, taxonomy} = useLibrary();
  const {navigate, hrefFor} = useRouter();
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(NEW_ARRIVALS_BATCH_SIZE);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useSEO({
    title: 'Derniers ajouts au catalogue | Pick My Next Read',
    description:
      'Découvrez les derniers romans Fantasy, Romantasy, Dark Fantasy, Cozy Fantasy et Young Adult ajoutés au catalogue Pick My Next Read, du plus récent au plus ancien.',
    path: 'nouveautes',
  });

  const {recentBooks, oldestDateIso, newestDateIso} = useMemo(() => {
    const todayIso = formatLocalDateIso(new Date());
    let latestCatalogDateIso = '';
    const datedEntries: {
      livre: (typeof data.livres)[number];
      added: string;
      index: number;
      sagaKey: string;
      tomeNum: number;
    }[] = [];

    for (let index = 0; index < data.livres.length; index += 1) {
      const livre = data.livres[index];
      const added = (livre.dateAjout || '').trim();
      if (!isValidIsoDate(added)) continue;
      if (!latestCatalogDateIso || added > latestCatalogDateIso) {
        latestCatalogDateIso = added;
      }
      const explicitSerie = getBookExplicitSerie(livre);
      const sagaKey = explicitSerie
        ? `${added}::${getNormalizedAuthorKey(livre.auteur)}::${normalizeText(explicitSerie)}`
        : `${added}::oneshot::${index}`;
      const rawTome = getBookTomeNumber(livre);
      const tomeNum =
        rawTome !== undefined && Number.isFinite(Number(rawTome))
          ? Number(rawTome)
          : Number.POSITIVE_INFINITY;
      datedEntries.push({livre, added, index, sagaKey, tomeNum});
    }

    const referenceIso =
      latestCatalogDateIso && todayIso < latestCatalogDateIso
        ? latestCatalogDateIso
        : todayIso;
    const cutoffIso = subtractDaysIso(referenceIso, RECENT_DAYS_WINDOW);

    const withinWindow = datedEntries.filter(
      ({added}) => added >= cutoffIso && added <= referenceIso,
    );

    // Group same-date saga volumes by the most recent addition index of their saga
    // so newest sagas appear first while volumes inside each saga stay in ascending tome order
    const sagaLatestIndex = new Map<string, number>();
    for (const entry of withinWindow) {
      const prev = sagaLatestIndex.get(entry.sagaKey) ?? -1;
      if (entry.index > prev) {
        sagaLatestIndex.set(entry.sagaKey, entry.index);
      }
    }

    const sorted = [...withinWindow].sort((a, b) => {
      const dateCmp = b.added.localeCompare(a.added);
      if (dateCmp !== 0) return dateCmp;

      const groupDiff =
        (sagaLatestIndex.get(b.sagaKey) ?? b.index) -
        (sagaLatestIndex.get(a.sagaKey) ?? a.index);
      if (groupDiff !== 0) return groupDiff;

      if (a.tomeNum !== b.tomeNum) return a.tomeNum - b.tomeNum;

      return a.livre.titre.localeCompare(b.livre.titre, 'fr', {sensitivity: 'base'});
    });

    const capped = sorted.slice(0, MAX_RECENT_BOOKS);
    const newest = capped.length > 0 ? capped[0].added : null;
    const oldest = capped.length > 0 ? capped[capped.length - 1].added : null;

    return {
      recentBooks: capped.map((entry) => entry.livre),
      oldestDateIso: oldest,
      newestDateIso: newest,
    };
  }, [data.livres]);

  const availableGenres = useMemo(() => {
    return taxonomy.genres
      .map((genre) => {
        const normGenre = normalizeText(genre);
        const count = recentBooks.filter((livre) =>
          getBookGenres(livre).some((g) => normalizeText(g) === normGenre),
        ).length;
        return {genre, count};
      })
      .filter((item) => item.count > 0);
  }, [taxonomy.genres, recentBooks]);

  const latestBooks = useMemo(() => {
    if (!selectedGenre) return recentBooks;
    const normSelected = normalizeText(selectedGenre);
    return recentBooks.filter((livre) =>
      getBookGenres(livre).some((g) => normalizeText(g) === normSelected),
    );
  }, [recentBooks, selectedGenre]);

  useEffect(() => {
    setVisibleCount(NEW_ARRIVALS_BATCH_SIZE);
  }, [selectedGenre, recentBooks.length]);

  const visibleBooks = useMemo(
    () => latestBooks.slice(0, visibleCount),
    [latestBooks, visibleCount],
  );
  const hasMoreBooks = visibleCount < latestBooks.length;

  useEffect(() => {
    if (!hasMoreBooks) return;
    const target = loadMoreRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) =>
            Math.min(prev + NEW_ARRIVALS_BATCH_SIZE, latestBooks.length),
          );
        }
      },
      {rootMargin: '500px 0px'},
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMoreBooks, latestBooks.length]);

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* Elegant Editorial Midnight Header Band with Sculpted Golden Arch */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 text-center">
          <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A] tabular-nums">
            {recentBooks.length > 0
              ? `${recentBooks.length.toLocaleString('fr-FR')} derniers romans ajoutés`
              : `Ajouts des ${RECENT_DAYS_WINDOW} derniers jours`}
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
            Derniers ajouts{' '}
            <span className="italic font-normal text-[#DFC07A]">au catalogue</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-serif text-sm sm:text-base text-[#EAE3D2]/85">
            Les {recentBooks.length.toLocaleString('fr-FR')} derniers romans ajoutés aux
            rayonnages (dans la limite des {RECENT_DAYS_WINDOW} derniers jours), classés
            du plus récent au plus ancien.
          </p>

          <div className="mt-5">
            <a
              href={hrefFor('catalogue')}
              onClick={(e) => {
                e.preventDefault();
                navigate('catalogue');
              }}
              className="inline-flex items-center gap-1.5 border-b border-[#C8A252]/65 pb-1 font-serif text-xs sm:text-sm text-[#DFC07A] hover:border-[#F8F5EE] hover:text-[#F8F5EE] transition-colors whitespace-nowrap"
            >
              <span>Voir tout le catalogue</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <DragonCrestDivider tone="gold" className="mt-7" />

          {/* Functional Genre Filter Bar */}
          {recentBooks.length > 0 && (
            <div
              className="mt-8 flex flex-wrap items-center justify-center gap-2"
              role="group"
              aria-label="Filtrer les derniers ajouts par genre"
            >
              <button
                type="button"
                onClick={() => setSelectedGenre('')}
                aria-pressed={selectedGenre === ''}
                className={`min-h-[40px] rounded-full border px-4 py-1.5 font-serif text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  selectedGenre === ''
                    ? 'border-[#DFC07A] bg-[#C8A252] text-[#0D1626] font-semibold'
                    : 'border-[#C8A252]/40 bg-[#152238]/85 text-[#EAE3D2] hover:border-[#DFC07A]'
                }`}
              >
                Tous les genres ({recentBooks.length})
              </button>

              {availableGenres.map(({genre, count}) => {
                const isActive =
                  normalizeText(selectedGenre) === normalizeText(genre);
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setSelectedGenre(isActive ? '' : genre)}
                    aria-pressed={isActive}
                    className={`min-h-[40px] rounded-full border px-4 py-1.5 font-serif text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      isActive
                        ? 'border-[#DFC07A] bg-[#4E1D2B] text-[#F8F5EE]'
                        : 'border-[#C8A252]/40 bg-[#152238]/85 text-[#EAE3D2] hover:border-[#DFC07A]'
                    }`}
                  >
                    {genre} ({count})
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <MidnightArchTransition bottomFill="#F8F5EE" />
      </section>

      {/* Continuous Harmonious Grid (Newest to Oldest, Saga Volumes Ascending on Same Date) */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {latestBooks.length === 0 ? (
          <div className="folio-frame-light bg-[#FAF7F0] px-6 py-14 text-center max-w-xl mx-auto">
            <h2 className="font-display text-2xl font-semibold text-[#141A24]">
              {recentBooks.length === 0
                ? `Aucun ajout au cours des ${RECENT_DAYS_WINDOW} derniers jours`
                : 'Aucun ouvrage dans cette sélection'}
            </h2>
            <p className="mt-2 font-serif text-sm text-[#4A5362]">
              {recentBooks.length === 0
                ? 'Retrouvez l’ensemble des romans fantasy, romantasy et young adult dans le catalogue complet.'
                : 'Essayez un autre genre ou explorez l’ensemble du catalogue.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {selectedGenre && (
                <button
                  type="button"
                  onClick={() => setSelectedGenre('')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C8A252]/70 bg-[#FCFBF7] px-5 py-2 font-serif text-sm text-[#141A24] hover:border-[#4E1D2B] hover:text-[#4E1D2B] transition-colors cursor-pointer"
                >
                  Afficher tous les derniers ajouts
                </button>
              )}
              <a
                href={hrefFor('catalogue')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('catalogue');
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0D1626] px-6 py-2 font-serif text-sm text-[#F8F5EE] hover:bg-[#4E1D2B] transition-colors"
              >
                <span>Voir tout le catalogue</span>
                <ArrowRight className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-7 flex flex-wrap items-baseline justify-between gap-3 border-b border-[#DFD6C3] pb-3">
              <p className="font-serif text-sm text-[#4A5362] tabular-nums">
                {selectedGenre ? (
                  <>
                    <span className="italic text-[#4E1D2B]">Sélection :</span>{' '}
                    <span className="font-semibold text-[#141A24]">{selectedGenre}</span>{' '}
                    · {latestBooks.length.toLocaleString('fr-FR')}{' '}
                    {latestBooks.length > 1 ? 'derniers ajouts' : 'dernier ajout'}
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-[#141A24]">
                      {latestBooks.length.toLocaleString('fr-FR')}
                    </span>{' '}
                    {latestBooks.length > 1 ? 'derniers ajouts au catalogue' : 'dernier ajout au catalogue'}
                    {oldestDateIso && newestDateIso && (
                      <span className="text-[#7A6B4F]">
                        {' '}
                        ({oldestDateIso === newestDateIso
                          ? `ajoutés le ${formatFrenchDate(newestDateIso)}`
                          : `du ${formatFrenchDate(oldestDateIso)} au ${formatFrenchDate(newestDateIso)}`}
                        )
                      </span>
                    )}
                  </>
                )}
              </p>

              <a
                href={hrefFor('catalogue')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('catalogue');
                }}
                className="inline-flex items-center gap-1.5 border-b border-[#4E1D2B]/60 pb-0.5 font-serif text-xs sm:text-sm text-[#4E1D2B] hover:border-[#141A24] hover:text-[#141A24] transition-colors whitespace-nowrap"
              >
                <span>Voir tout le catalogue</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {visibleBooks.map((livre) => (
                <BookCard key={livre.id} livre={livre} compact showDate />
              ))}
            </div>

            {hasMoreBooks && (
              <div ref={loadMoreRef} className="mt-10 flex flex-col items-center gap-3 text-center">
                <p className="font-serif text-xs text-[#4A5362] tabular-nums">
                  {visibleBooks.length} sur {latestBooks.length} derniers ajouts affichés
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) =>
                      Math.min(prev + NEW_ARRIVALS_BATCH_SIZE, latestBooks.length),
                    )
                  }
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C8A252]/75 bg-[#FCFBF7] px-6 py-2 font-serif text-sm text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                >
                  Charger plus de romans
                </button>
              </div>
            )}

            <div className="mt-14 border-t border-[#DFD6C3] pt-10 text-center">
              <a
                href={hrefFor('catalogue')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('catalogue');
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#0D1626] bg-[#0D1626] px-7 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] transition-colors whitespace-nowrap"
              >
                <span>Voir tout le catalogue</span>
                <ArrowRight className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
