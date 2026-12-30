import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Building2,
  Check,
  Compass,
  ExternalLink,
  Feather,
  Heart,
  Share2,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  BloodAndAshReadingGuide,
  isBloodAndAshUniverseBook,
} from '../components/BloodAndAshReadingGuide';
import {BookCard} from '../components/BookCard';
import {BookCover} from '../components/BookCover';
import {WaxSealHeartIcon} from '../components/WaxSealBadge';
import {getSpicyMeta, SpicyIndicator} from '../components/SpicyIndicator';
import {
  CrownFolioDivider,
  KeyAndVinesDivider,
} from '../components/ornaments/EngravedDividers';
import {IlluminatedDropCap} from '../components/ornaments/IlluminatedDropCap';
import {useLibrary} from '../context/LibraryContext';
import {useReadingList} from '../context/ReadingListContext';
import {useRouter} from '../context/RouterContext';
import {
  buildAbsoluteSiteUrl,
  resolveAbsoluteImageUrl,
  truncateMetaDescription,
  useSEO,
} from '../hooks/useSEO';
import {
  formatBookDisplayTitle,
  formatCleanBookTitle,
  formatFrenchDate,
  formatIndicativePrice,
  formatPublicAuthor,
  getBookExplicitSerie,
  getBookPublics,
  getBookTomeNumber,
  getSafeExternalUrl,
  getSagaBooks,
  getSimilarBooks,
  getUniverseSagaBooks,
  isOneShotBook,
  parseBookContentWarnings,
} from '../utils/libraryEngine';
import {
  fetchOfficialBookSummary,
  getCachedOfficialSummary,
} from '../utils/summaryLookup';

export function BookDetailPage() {
  const {data} = useLibrary();
  const {isInList, toggleBook} = useReadingList();
  const {route, navigate, openBook, openCatalogueWith, returnToCatalogue, hrefFor} =
    useRouter();

  const livre = useMemo(() => {
    if (!route.bookId) return data.livres[0] ?? null;
    return data.livres.find((item) => item.id === route.bookId) ?? null;
  }, [data.livres, route.bookId]);

  const sagaCollection = useMemo(() => {
    if (!livre) return null;
    return getSagaBooks(livre, data.livres);
  }, [livre, data.livres]);

  const universeVolumes = useMemo(() => {
    if (!livre?.univers) return [];
    return getUniverseSagaBooks(livre.univers, data.livres, livre.id);
  }, [livre?.id, livre?.univers, data.livres]);

  const recommendations = useMemo(() => {
    if (!livre) return [];
    return getSimilarBooks(livre, data.livres, 6);
  }, [livre, data.livres]);

  const primaryTrope = livre?.tropes?.[0]?.trim() || '';

  const normalizedAuthor = livre ? formatPublicAuthor(livre.auteur) : '';

  const [officialSummary, setOfficialSummary] = useState<string | null>(() =>
    livre ? getCachedOfficialSummary(livre.titre, normalizedAuthor) : null,
  );

  useEffect(() => {
    if (!livre) {
      setOfficialSummary(null);
      return;
    }

    const cached = getCachedOfficialSummary(livre.titre, normalizedAuthor);
    setOfficialSummary(cached);
    if (cached) return;

    let cancelled = false;
    fetchOfficialBookSummary(livre.titre, normalizedAuthor).then((found) => {
      if (!cancelled && found) {
        setOfficialSummary(found);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [livre?.id, livre?.titre, normalizedAuthor]);

  const [shareFeedback, setShareFeedback] = useState<'idle' | 'shared' | 'copied' | 'error'>(
    'idle',
  );
  const shareTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setShareFeedback('idle');
    if (shareTimerRef.current !== null) {
      window.clearTimeout(shareTimerRef.current);
      shareTimerRef.current = null;
    }
  }, [livre?.id]);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

  const effectiveSummary = useMemo(() => {
    if (!livre) return '';
    return (officialSummary || livre.resume || '').trim();
  }, [livre, officialSummary]);

  const cleanBookTitle = livre ? formatCleanBookTitle(livre.titre) : '';
  const isFromRandom = Boolean(route.fromRandom);

  const handleAnotherRandomBook = useCallback(() => {
    if (data.livres.length === 0) return;
    const pool =
      livre && data.livres.length > 1
        ? data.livres.filter((item) => item.id !== livre.id)
        : data.livres;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (chosen) {
      openBook(chosen.id, {fromRandom: true});
    }
  }, [data.livres, livre, openBook]);

  const handleShareBook = useCallback(async () => {
    if (!livre) return;
    const cleanTitle = formatCleanBookTitle(livre.titre);
    const authorLabel = formatPublicAuthor(livre.auteur);
    const shareUrl = `${window.location.origin}${hrefFor('livre', livre.id)}`;
    const shareText = `Découvre « ${cleanTitle} » de ${authorLabel} sur Pick My Next Read`;

    const triggerFeedback = (status: 'shared' | 'copied' | 'error') => {
      setShareFeedback(status);
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
      shareTimerRef.current = window.setTimeout(() => {
        setShareFeedback('idle');
        shareTimerRef.current = null;
      }, 2800);
    };

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: cleanTitle,
          text: shareText,
          url: shareUrl,
        });
        triggerFeedback('shared');
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // Fall back to clipboard copy when Web Share is rejected or unavailable
      }
    }

    let copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = shareUrl;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.top = '-9999px';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        textarea.setSelectionRange(0, shareUrl.length);
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    triggerFeedback(copied ? 'copied' : 'error');
  }, [livre, hrefFor]);

  const bookSeoPath = livre
    ? `livre/${encodeURIComponent(livre.id)}`
    : 'catalogue';

  const bookJsonLd = useMemo(() => {
    if (!livre) return null;
    const bookUrl = buildAbsoluteSiteUrl(bookSeoPath);
    const coverImage = resolveAbsoluteImageUrl(livre.couverture);
    const genres = Array.from(
      new Set([livre.genrePrincipal, ...(livre.tags ?? [])].filter(Boolean)),
    );
    const extraInfo = livre.infosComplementaires ?? {};

    const schema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Book',
      name: cleanBookTitle || livre.titre,
      url: bookUrl,
      inLanguage: extraInfo.langue || 'fr',
      author: {
        '@type': 'Person',
        name: normalizedAuthor || livre.auteur,
      },
    };

    if (livre.editeur?.trim()) {
      schema.publisher = {
        '@type': 'Organization',
        name: livre.editeur.trim(),
      };
    }

    if (effectiveSummary) {
      schema.description = effectiveSummary;
    }

    if (coverImage) {
      schema.image = coverImage;
    }

    if (genres.length > 0) {
      schema.genre = genres;
    }

    const keywords = Array.from(
      new Set([...(livre.tropes ?? []), ...(livre.ambiances ?? [])].filter(Boolean)),
    );
    if (keywords.length > 0) {
      schema.keywords = keywords.join(', ');
    }

    const jsonLdIsbn = livre.isbn?.trim() || extraInfo.isbn?.trim();
    const jsonLdPages = livre.pages ?? extraInfo.pages;
    const jsonLdDate = livre.dateParution?.trim() || extraInfo.anneeParution?.trim();

    if (jsonLdIsbn) {
      schema.isbn = jsonLdIsbn;
    }

    if (jsonLdPages) {
      schema.numberOfPages = jsonLdPages;
    }

    if (jsonLdDate) {
      schema.datePublished = String(jsonLdDate);
    }

    return schema;
  }, [livre, cleanBookTitle, bookSeoPath, normalizedAuthor, effectiveSummary]);

  const bookMetaDescription = useMemo(() => {
    if (!livre) {
      return "Cet ouvrage ne figure plus dans le catalogue Pick My Next Read.";
    }
    const authorLabel = normalizedAuthor || livre.auteur;
    const topTropes = (livre.tropes ?? []).filter(Boolean).slice(0, 3);
    const tropesPrefix =
      topTropes.length > 0 ? `Tropes : ${topTropes.join(', ')}. ` : '';
    const summaryText = effectiveSummary.replace(/\s+/g, ' ').trim();
    if (summaryText) {
      return truncateMetaDescription(`${tropesPrefix}${summaryText}`, 155);
    }
    const ambiances = (livre.ambiances ?? []).filter(Boolean).slice(0, 2);
    const ambiancePart =
      ambiances.length > 0 ? ` Ambiance : ${ambiances.join(', ')}.` : '';
    return truncateMetaDescription(
      `${cleanBookTitle || livre.titre} de ${authorLabel} (${livre.genrePrincipal}). ${tropesPrefix}${ambiancePart} Avertissements et univers sur Pick My Next Read.`,
      155,
    );
  }, [livre, cleanBookTitle, normalizedAuthor, effectiveSummary]);

  useSEO({
    title: livre
      ? `${cleanBookTitle || livre.titre} de ${normalizedAuthor || livre.auteur} — tropes, ambiance, avertissements | Pick My Next Read`
      : 'Ouvrage introuvable | Pick My Next Read',
    description: bookMetaDescription,
    image: livre?.couverture,
    path: bookSeoPath,
    type: livre ? 'book' : 'website',
    jsonLd: bookJsonLd,
  });

  if (!livre) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="folio-frame-light bg-[#FAF7F0] p-10">
          <h1 className="font-display text-2xl font-semibold text-[#141A24]">
            Ouvrage introuvable
          </h1>
          <p className="mt-3 font-serif text-sm text-[#4A5362]">
            Ce livre ne figure plus dans les rayonnages ou son identifiant a été
            modifié.
          </p>
          <button
            type="button"
            onClick={() => navigate('catalogue')}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 bg-[#0D1626] px-6 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour au catalogue</span>
          </button>
        </div>
      </div>
    );
  }

  const publicAuthor = formatPublicAuthor(livre.auteur);
  const displayTitle = formatBookDisplayTitle(livre.titre);
  const spicyLevel = livre.spicy ?? 0;
  const spicyMeta = getSpicyMeta(spicyLevel);
  const bookPublics = getBookPublics(livre);
  const creatures = livre.creatures ?? [];
  const geographie = livre.geographie ?? [];
  const info = livre.infosComplementaires ?? {};
  const contentWarnings = parseBookContentWarnings(livre);
  const displaySerie = getBookExplicitSerie(livre) ?? sagaCollection?.serieNom;
  const isOneShot = isOneShotBook(livre);
  const showBloodAndAshGuide = isBloodAndAshUniverseBook(livre);
  const displayTomeNum = getBookTomeNumber(livre);
  const displayTome =
    displayTomeNum !== undefined
      ? displayTomeNum < 1
        ? info.tome && !/^tome\b/i.test(info.tome)
          ? info.tome
          : 'Prélude'
        : `Tome ${displayTomeNum}`
      : info.tome;

  const effectivePagesRaw = livre.pages ?? info.pages;
  const effectivePages =
    effectivePagesRaw !== undefined &&
    effectivePagesRaw !== null &&
    String(effectivePagesRaw).trim() !== ''
      ? /page/i.test(String(effectivePagesRaw))
        ? String(effectivePagesRaw).trim()
        : `${String(effectivePagesRaw).trim()} pages`
      : null;

  const effectiveDateParutionRaw =
    livre.dateParution?.trim() || info.anneeParution?.trim() || '';
  const effectiveDateParution = effectiveDateParutionRaw
    ? /^\d{4}-\d{2}-\d{2}$/.test(effectiveDateParutionRaw)
      ? formatFrenchDate(effectiveDateParutionRaw)
      : effectiveDateParutionRaw
    : null;

  const effectiveIsbn = livre.isbn?.trim() || info.isbn?.trim() || null;
  const effectivePrix = formatIndicativePrice(livre.prixIndicatif);

  const sagaVolumeCount = sagaCollection?.volumes.length ?? 0;
  const hasExplicitSagaStatus = typeof livre.sagaTerminee === 'boolean';
  const sagaStatusValue = hasExplicitSagaStatus
    ? `${livre.sagaTerminee ? 'Saga terminée' : 'Saga en cours'}${
        sagaVolumeCount > 0
          ? ` (${sagaVolumeCount} ${sagaVolumeCount > 1 ? 'tomes' : 'tome'} au catalogue)`
          : ''
      }`
    : null;

  const safeLibrairieUrl = getSafeExternalUrl(livre.lienLibrairie);
  const safeEditeurUrl = getSafeExternalUrl(livre.lienEditeur);
  const hasPurchaseLinks = Boolean(safeLibrairieUrl || safeEditeurUrl);

  const universeEntryVolume =
    universeVolumes.find((v) => v.tome === 1) ?? universeVolumes[0] ?? null;

  const accessionRows: {label: string; value: string}[] = [
    ...(livre.editeur?.trim()
      ? [{label: 'Maison d’édition', value: livre.editeur.trim()}]
      : []),
    {label: 'Niveau Spicy', value: spicyMeta.description},
    ...(livre.dateAjout?.trim()
      ? [{label: 'Ajouté le', value: formatFrenchDate(livre.dateAjout)}]
      : []),
    ...(displaySerie
      ? [{label: 'Série / Saga', value: displaySerie}]
      : isOneShot
        ? [{label: 'Type d’ouvrage', value: 'One-shot (roman indépendant)'}]
        : []),
    ...(livre.univers && !displaySerie
      ? [{label: 'Univers', value: livre.univers}]
      : []),
    ...(displayTome ? [{label: 'Volume', value: displayTome}] : []),
    ...(sagaStatusValue
      ? [{label: 'Statut de la saga', value: sagaStatusValue}]
      : displaySerie && sagaVolumeCount > 1
        ? [{label: 'Tomes au catalogue', value: `${sagaVolumeCount} tomes`}]
        : []),
    ...(effectivePages ? [{label: 'Pagination', value: effectivePages}] : []),
    ...(effectiveDateParution
      ? [{label: 'Date de parution', value: effectiveDateParution}]
      : []),
    ...(effectivePrix ? [{label: 'Prix indicatif', value: effectivePrix}] : []),
    ...(info.langue?.trim() ? [{label: 'Langue', value: info.langue.trim()}] : []),
    ...(info.format?.trim() ? [{label: 'Format', value: info.format.trim()}] : []),
    ...(info.publicCible?.trim()
      ? [{label: 'Public', value: info.publicCible.trim()}]
      : []),
    ...(effectiveIsbn ? [{label: 'ISBN', value: effectiveIsbn}] : []),
  ];

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* Breadcrumb Bar in Midnight Blue */}
      <div className="border-b border-[#C8A252]/30 bg-[#152238] text-[#EAE3D2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 font-serif text-xs">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <a
              href={hrefFor('catalogue')}
              onClick={(e) => {
                e.preventDefault();
                returnToCatalogue();
              }}
              className="inline-flex items-center gap-1.5 text-[#DFC07A] hover:text-[#F8F5EE] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Catalogue</span>
            </a>
            <span aria-hidden="true" className="text-[#C8A252]/55">
              /
            </span>
            <button
              type="button"
              onClick={() => openCatalogueWith({genres: [livre.genrePrincipal]})}
              className="hover:text-[#DFC07A] transition-colors cursor-pointer"
            >
              {livre.genrePrincipal}
            </button>
            <span aria-hidden="true" className="text-[#C8A252]/55">
              /
            </span>
            <span className="text-[#F8F5EE] truncate max-w-xs sm:max-w-md">
              {cleanBookTitle}
            </span>
          </div>

          {isFromRandom && data.livres.length > 1 && (
            <button
              type="button"
              onClick={handleAnotherRandomBook}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#DFC07A]/80 bg-gradient-to-r from-[#1B3B2B] via-[#224A36] to-[#1B3B2B] px-4 py-1 font-serif text-xs font-medium text-[#F5E1A8] hover:border-[#F2DCA2] hover:from-[#244D39] hover:to-[#244D39] hover:text-[#FFF8E4] transition-all whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#DFC07A]" aria-hidden="true" />
              <span>Un autre au hasard</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Book Folio Presentation on Light Parchment */}
      <article className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Framed Book Cover, Archival Notice & Conditional Purchase Block */}
          <div className="lg:col-span-4 space-y-6">
            <div className="mx-auto max-w-[300px] lg:max-w-none folio-frame-light bg-[#FCFBF7] p-3.5">
              <BookCover key={livre.id} livre={livre} size="lg" />
            </div>

            {/* Archival Definition List */}
            <div className="border border-[#DFD6C3] bg-[#F1ECE1] p-5">
              <h2 className="font-display text-base font-semibold text-[#141A24]">
                Notice de l’ouvrage
              </h2>
              <dl className="mt-4 divide-y divide-[#DFD6C3] text-sm">
                {accessionRows.map((row) => (
                  <div
                    key={row.label}
                    className="py-2.5 flex items-baseline justify-between gap-4"
                  >
                    <dt className="font-serif text-xs text-[#4A5362] shrink-0">
                      {row.label}
                    </dt>
                    <dd className="font-serif text-xs sm:text-sm text-right text-[#141A24] tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Conditional "Où le trouver" block — rendered strictly when at least one link exists */}
            {hasPurchaseLinks && (
              <section
                aria-label="Où le trouver"
                className="border border-[#C8A252]/65 bg-[#FCFBF7] p-5"
              >
                <h2 className="font-display text-base font-semibold text-[#141A24]">
                  Où le trouver
                </h2>
                <div className="mt-3.5 flex flex-col gap-2.5">
                  {safeLibrairieUrl && (
                    <a
                      href={safeLibrairieUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-between gap-2 border border-[#0D1626] bg-[#0D1626] px-4 py-2.5 font-serif text-xs sm:text-sm font-medium text-[#F8F5EE] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ShoppingBag
                          className="h-4 w-4 shrink-0 text-[#DFC07A]"
                          aria-hidden="true"
                        />
                        <span>Commander en librairie</span>
                      </span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0 text-[#DFC07A]"
                        aria-hidden="true"
                      />
                    </a>
                  )}

                  {safeEditeurUrl && (
                    <a
                      href={safeEditeurUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-between gap-2 border border-[#C8A252] bg-[#F8F5EE] px-4 py-2.5 font-serif text-xs sm:text-sm font-medium text-[#141A24] hover:border-[#152238] hover:bg-[#152238] hover:text-[#F8F5EE] transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Building2
                          className="h-4 w-4 shrink-0 text-[#9E7D38]"
                          aria-hidden="true"
                        />
                        <span>Site de l’éditeur</span>
                      </span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0 opacity-75"
                        aria-hidden="true"
                      />
                    </a>
                  )}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Title, Author, Illuminated Summary, Interactive Taxonomy */}
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3 font-serif text-xs tracking-wide text-[#4E1D2B]">
              <button
                type="button"
                onClick={() => openCatalogueWith({genres: [livre.genrePrincipal]})}
                className="font-semibold hover:underline underline-offset-4 cursor-pointer"
              >
                {livre.genrePrincipal}
              </button>
              {bookPublics.map((pub) => (
                <React.Fragment key={pub}>
                  <span aria-hidden="true" className="text-[#C8A252]">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => openCatalogueWith({publics: [pub]})}
                    className="border border-[#152238]/30 bg-[#FCFBF7] px-2.5 py-0.5 text-[#152238] hover:border-[#152238] hover:bg-[#152238] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                  >
                    {pub}
                  </button>
                </React.Fragment>
              ))}
              <span aria-hidden="true" className="text-[#C8A252]">
                ·
              </span>
              <button
                type="button"
                onClick={() => openCatalogueWith({spicy: spicyLevel})}
                title={spicyMeta.description}
                className="inline-flex items-center gap-1.5 border border-[#C8A252]/55 bg-[#FCFBF7] px-2.5 py-0.5 hover:border-[#4E1D2B] transition-colors cursor-pointer"
              >
                <SpicyIndicator
                  level={spicyLevel}
                  size="sm"
                  showLabel
                  showZero
                />
              </button>
              {livre.coupDeCoeur && (
                <>
                  <span aria-hidden="true" className="text-[#C8A252]">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => openCatalogueWith({coupDeCoeurUniquement: true})}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#4E1D2B] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <WaxSealHeartIcon className="h-3.5 w-3.5" />
                    <span>Coup de cœur de Garance</span>
                  </button>
                </>
              )}
              {livre.fantasyFrancophone && (
                <>
                  <span aria-hidden="true" className="text-[#C8A252]">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      openCatalogueWith({fantasyFrancophoneUniquement: true})
                    }
                    title="Roman écrit par une plume francophone (France, Suisse, Belgique, Canada)"
                    className="inline-flex items-center gap-1.5 border border-[#1B3B2B]/40 bg-[#1B3B2B]/10 px-2.5 py-0.5 font-serif text-xs font-semibold text-[#1B3B2B] hover:border-[#1B3B2B] hover:bg-[#1B3B2B] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                  >
                    <Feather className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Plume francophone</span>
                  </button>
                </>
              )}
              {isOneShot && (
                <>
                  <span aria-hidden="true" className="text-[#C8A252]">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => openCatalogueWith({format: 'oneshot'})}
                    title="Roman indépendant se lisant en un seul tome"
                    className="inline-flex items-center gap-1.5 border border-[#C8A252]/65 bg-[#FCFBF7] px-2.5 py-0.5 font-serif text-xs font-medium text-[#152238] hover:border-[#152238] hover:bg-[#152238] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                  >
                    <BookMarked className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>One-shot</span>
                  </button>
                </>
              )}
              {livre.selection && (
                <>
                  <span aria-hidden="true" className="text-[#C8A252]">
                    ·
                  </span>
                  <span className="italic text-[#1B3B2B]">
                    Sélection de la bibliothèque
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.95rem] font-semibold leading-[1.12] text-[#141A24]">
              {displayTitle.title}
            </h1>

            {displayTitle.subtitle && (
              <p className="mt-1.5 font-display text-lg sm:text-xl italic text-[#4E1D2B]">
                {displayTitle.subtitle}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="font-serif text-lg sm:text-xl italic text-[#4A5362]">
                par{' '}
                <button
                  type="button"
                  onClick={() => openCatalogueWith({recherche: publicAuthor})}
                  className="not-italic font-medium text-[#152238] hover:text-[#4E1D2B] hover:underline underline-offset-4 cursor-pointer"
                >
                  {publicAuthor}
                </button>
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                {isFromRandom && data.livres.length > 1 && (
                  <button
                    type="button"
                    onClick={handleAnotherRandomBook}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#DFC07A] bg-gradient-to-r from-[#1B3B2B] via-[#224A36] to-[#1B3B2B] px-4 py-1.5 font-serif text-xs font-medium text-[#F5E1A8] hover:border-[#C8A252] hover:from-[#244D39] hover:to-[#244D39] hover:text-[#FFF8E4] transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#DFC07A]" aria-hidden="true" />
                    <span>Un autre au hasard</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => toggleBook(livre.id)}
                  aria-pressed={isInList(livre.id)}
                  title={
                    isInList(livre.id)
                      ? 'Dans ma liste (cliquer pour retirer)'
                      : 'Ajouter à ma liste'
                  }
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 py-1.5 font-serif text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isInList(livre.id)
                      ? 'border-[#C8A252] bg-[#4E1D2B] text-[#F8F5EE] hover:bg-[#3A1420]'
                      : 'border-[#C8A252] bg-[#FCFBF7] text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE]'
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isInList(livre.id)
                        ? 'fill-[#DFC07A] text-[#DFC07A]'
                        : 'text-[#4E1D2B]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {isInList(livre.id) ? 'Dans ma liste' : 'Ajouter à ma liste'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleShareBook}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 py-1.5 font-serif text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    shareFeedback === 'copied' || shareFeedback === 'shared'
                      ? 'border-[#C8A252] bg-[#1B3B2B] text-[#F8F5EE]'
                      : 'border-[#C8A252] bg-[#FCFBF7] text-[#141A24] hover:bg-[#152238] hover:text-[#F8F5EE]'
                  }`}
                >
                  {shareFeedback === 'copied' || shareFeedback === 'shared' ? (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-[#DFC07A]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Share2
                      className="h-3.5 w-3.5 shrink-0 text-[#9E7D38]"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {shareFeedback === 'shared'
                      ? 'Fiche partagée !'
                      : shareFeedback === 'copied'
                        ? 'Lien copié !'
                        : 'Partager cette fiche'}
                  </span>
                </button>
              </div>
            </div>

            <div
              role="status"
              aria-live="polite"
              className={shareFeedback === 'idle' ? 'sr-only' : 'mt-2'}
            >
              {shareFeedback === 'copied' && (
                <p className="inline-flex items-center gap-1.5 font-serif text-xs text-[#1B3B2B]">
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Lien de la fiche copié dans le presse-papiers.</span>
                </p>
              )}
              {shareFeedback === 'shared' && (
                <p className="inline-flex items-center gap-1.5 font-serif text-xs text-[#1B3B2B]">
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Fiche prête à être partagée.</span>
                </p>
              )}
              {shareFeedback === 'error' && (
                <p className="font-serif text-xs text-[#4E1D2B]">
                  Impossible de copier automatiquement. Copiez l’adresse dans la barre de votre navigateur.
                </p>
              )}
            </div>

            <KeyAndVinesDivider tone="burgundy" className="my-7" />

            {/* Illuminated Summary Sheet */}
            <section
              aria-label="Résumé du livre"
              className="folio-frame-light bg-[#FCFBF7] p-6 sm:p-9"
            >
              <h2 className="font-display text-base font-semibold italic text-[#4E1D2B]">
                Résumé
              </h2>
              <div className="mt-4 max-w-prose font-serif text-[15px] sm:text-base text-[#141A24]">
                <IlluminatedDropCap
                  variant="midnight"
                  text={
                    officialSummary ||
                    livre.resume ||
                    'Aucun résumé n’a encore été rédigé pour cet ouvrage.'
                  }
                />
              </div>
            </section>

            {/* Avertissements de contenu — encadré distinct juste sous le résumé */}
            <section
              aria-label="Avertissements de contenu"
              className="mt-6 border border-[#C8A252]/70 border-l-4 border-l-[#9E5A1E] bg-[#FBF4E6] px-5 py-4 sm:px-6 sm:py-5"
            >
              {contentWarnings.length > 0 ? (
                <>
                  <div className="flex items-center gap-2">
                    <span aria-hidden="true" className="text-base leading-none">
                      ⚠️
                    </span>
                    <h2 className="font-display text-base font-semibold text-[#4E1D2B]">
                      Avertissements de contenu
                    </h2>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {contentWarnings.map((warning) => (
                      <button
                        key={warning}
                        type="button"
                        onClick={() =>
                          openCatalogueWith({avertissementsExclus: [warning]})
                        }
                        title={`Exclure « ${warning} » dans le catalogue`}
                        className="inline-flex items-center rounded-full border border-[#9E5A1E]/35 bg-[#FCFBF7] px-2.5 py-1 font-serif text-xs text-[#2B3340] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                      >
                        {warning}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2.5 font-serif text-[11px] italic text-[#5C4B32]">
                    Cliquez sur un thème pour l’exclure dans le catalogue.
                  </p>
                </>
              ) : (
                <div className="flex items-center gap-2 font-serif text-sm text-[#4A5362]">
                  <span aria-hidden="true" className="text-base leading-none">
                    ⚠️
                  </span>
                  <p>
                    <span className="font-display font-semibold text-[#4E1D2B]">
                      Avertissements de contenu :
                    </span>{' '}
                    <span className="italic">non renseignés</span>
                  </p>
                </div>
              )}
            </section>

            {/* L'avis de Garance (affiché uniquement si une note de lecture est renseignée) */}
            {info.notePersonnelle?.trim() && (
              <aside
                aria-label="L'avis de Garance"
                className="mt-6 border border-[#6E2236]/20 border-l-4 border-l-[#6E2236] bg-[#F5E8EC] px-6 py-5 sm:px-7 sm:py-6 shadow-[0_8px_22px_-16px_rgba(78,29,43,0.28)]"
              >
                <div className="flex items-center gap-2.5 border-b border-[#C8A252]/40 pb-2.5">
                  <Feather
                    className="h-4 w-4 shrink-0 text-[#6E2236]"
                    aria-hidden="true"
                  />
                  <h2 className="font-display text-lg font-semibold tracking-tight text-[#4E1D2B]">
                    L’avis de Garance
                  </h2>
                </div>
                <p className="mt-3.5 max-w-prose whitespace-pre-line font-serif text-[15px] sm:text-base italic leading-relaxed text-[#2A151D]">
                  {info.notePersonnelle.trim()}
                </p>
              </aside>
            )}

            {/* Discreet Shared Universe Editorial Cross-Reference (Standalone in a Saga World) */}
            {livre.univers && (
              <aside
                aria-label="Univers partagé"
                className="mt-6 border border-[#C8A252]/55 bg-[#FCFBF7] px-5 py-4 sm:px-6 sm:py-5"
              >
                <div className="flex items-start gap-3">
                  <Compass
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#4E1D2B]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 font-serif text-sm leading-relaxed text-[#2B3340]">
                    <p>
                      Roman indépendant se déroulant dans le même univers que la saga{' '}
                      {universeEntryVolume ? (
                        <a
                          href={hrefFor('livre', universeEntryVolume.livre.id)}
                          onClick={(e) => {
                            e.preventDefault();
                            openBook(universeEntryVolume.livre.id);
                          }}
                          className="font-semibold text-[#4E1D2B] underline decoration-[#C8A252]/75 underline-offset-4 hover:text-[#152238] hover:decoration-[#152238] transition-colors"
                        >
                          {livre.univers}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openCatalogueWith({recherche: livre.univers})}
                          className="font-semibold text-[#4E1D2B] underline decoration-[#C8A252]/75 underline-offset-4 hover:text-[#152238] hover:decoration-[#152238] transition-colors cursor-pointer"
                        >
                          {livre.univers}
                        </button>
                      )}
                      .
                    </p>
                    {universeVolumes.length > 0 && (
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4A5362]">
                        <span className="italic">Découvrir la saga :</span>
                        {universeVolumes.map((vol, idx) => (
                          <React.Fragment key={vol.livre.id}>
                            {idx > 0 && (
                              <span aria-hidden="true" className="text-[#C8A252]">
                                ·
                              </span>
                            )}
                            <a
                              href={hrefFor('livre', vol.livre.id)}
                              onClick={(e) => {
                                e.preventDefault();
                                openBook(vol.livre.id);
                              }}
                              className="text-[#152238] underline decoration-[#C8A252]/65 underline-offset-4 hover:text-[#4E1D2B] hover:decoration-[#4E1D2B] transition-colors"
                            >
                              {vol.tomeLabel} — {formatCleanBookTitle(vol.livre.titre)}
                            </a>
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </aside>
            )}

            {/* Structured Editorial Index of Tropes, Univers, Ambiances & Tags */}
            <section
              aria-label="Classification littéraire"
              className="mt-8 border border-[#DFD6C3] bg-[#F1ECE1] p-6 sm:p-8"
            >
              <h2 className="font-display text-xl font-semibold text-[#141A24]">
                Cartographie <span className="italic font-normal text-[#1B3B2B]">du roman</span>
              </h2>
              <p className="mt-1 font-serif text-xs text-[#4A5362]">
                Cliquez sur un thème pour afficher tous les ouvrages correspondants dans
                le catalogue.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {livre.tropes.length > 0 && (
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#4E1D2B]">
                      Tropes
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                      {livre.tropes.map((trope, idx) => (
                        <React.Fragment key={trope}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C8A252]">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({tropes: [trope]})}
                            className="text-[#141A24] hover:text-[#4E1D2B] underline decoration-[#C8A252]/65 underline-offset-4 hover:decoration-[#4E1D2B] transition-colors cursor-pointer"
                          >
                            {trope}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}

                {livre.ambiances.length > 0 && (
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#1B3B2B]">
                      Ambiances
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                      {livre.ambiances.map((a, idx) => (
                        <React.Fragment key={a}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C8A252]">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({ambiances: [a]})}
                            className="text-[#141A24] hover:text-[#1B3B2B] underline decoration-[#C8A252]/65 underline-offset-4 hover:decoration-[#1B3B2B] transition-colors cursor-pointer"
                          >
                            {a}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}

                {geographie && geographie.length > 0 && (
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#244435]">
                      Géographie
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                      {geographie.map((geo, idx) => (
                        <React.Fragment key={geo}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C8A252]">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({geographie: [geo]})}
                            className="text-[#141A24] hover:text-[#1B3B2B] underline decoration-[#C8A252]/65 underline-offset-4 hover:decoration-[#1B3B2B] transition-colors cursor-pointer"
                          >
                            {geo}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}

                {creatures && creatures.length > 0 && (
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#4E1D2B]">
                      Créatures
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                      {creatures.map((creature, idx) => (
                        <React.Fragment key={creature}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C8A252]">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({creatures: [creature]})}
                            className="text-[#141A24] hover:text-[#4E1D2B] underline decoration-[#C8A252]/65 underline-offset-4 hover:decoration-[#4E1D2B] transition-colors cursor-pointer"
                          >
                            {creature}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}

                <div className="sm:col-span-2 border-t border-[#DFD6C3] pt-4">
                  <h3 className="font-display text-sm font-semibold text-[#152238]">
                    Mots-clés & tags
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                    {livre.tags.length > 0 ? (
                      livre.tags.map((tag, idx) => (
                        <React.Fragment key={tag}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C8A252]">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({tags: [tag]})}
                            className="text-[#2B3340] hover:text-[#1B3B2B] underline decoration-[#C8A252]/55 underline-offset-4 hover:decoration-[#1B3B2B] transition-colors cursor-pointer"
                          >
                            {tag}
                          </button>
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="italic text-[#4A5362]">Aucun tag</span>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </article>

      {/* Intertwined Reading Order Editorial Guide for Blood and Ash / Flesh and Fire */}
      {showBloodAndAshGuide && (
        <BloodAndAshReadingGuide currentBook={livre} allBooks={data.livres} />
      )}

      {/* Ordered Saga Timeline Section: "Les autres tomes de la saga" */}
      {sagaCollection && sagaCollection.volumes.length > 1 && (
        <section
          aria-label="Les autres tomes de la saga"
          className="parchment-paper-surface border-t border-[#DFD6C3] py-14 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="font-serif text-xs italic tracking-[0.14em] text-[#4E1D2B]">
                  Frise de la série · {sagaCollection.serieNom}
                </p>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#141A24]">
                  Les autres tomes{' '}
                  <span className="italic font-normal text-[#1B3B2B]">de la saga</span>
                </h2>
              </div>
              <p className="font-serif text-xs text-[#4A5362] tabular-nums">
                {sagaCollection.volumes.length} tomes présents dans la bibliothèque
              </p>
            </div>

            {/* Ordered Timeline Ribbon */}
            <div className="relative mt-9">
              {/* Connecting golden horizontal line on larger viewports */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute left-6 right-6 top-5 h-px bg-gradient-to-r from-[#C8A252]/30 via-[#C8A252]/80 to-[#C8A252]/30"
              />

              <ol className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 sm:gap-6">
                {sagaCollection.volumes.map((vol) => {
                  const isCurrent = vol.livre.id === livre.id;
                  const cardContent = (
                    <>
                      {/* Timeline Node */}
                      <div className="relative z-10 mb-4 flex items-center justify-center">
                        <span
                          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3.5 py-1 font-serif text-xs tabular-nums transition-colors ${
                            isCurrent
                              ? 'border-[#DFC07A] bg-[#0D1626] text-[#DFC07A] font-semibold shadow-sm'
                              : 'border-[#C8A252]/70 bg-[#FCFBF7] text-[#141A24] group-hover:border-[#4E1D2B] group-hover:bg-[#4E1D2B] group-hover:text-[#F8F5EE]'
                          }`}
                        >
                          <span>{vol.tomeLabel}</span>
                          {isCurrent && (
                            <span className="text-[10px] italic text-[#EAE3D2]/80">
                              · actuel
                            </span>
                          )}
                        </span>
                      </div>

                      {/* Miniature Book Cover & Title */}
                      <div
                        className={`flex flex-1 flex-col rounded-[12px] border p-3 transition-all duration-200 ${
                          isCurrent
                            ? 'border-[#C8A252] bg-[#FAF7F0] shadow-[0_12px_26px_-14px_rgba(200,162,82,0.45)]'
                            : 'border-[#DFD6C3] bg-[#FCFBF7] group-hover:-translate-y-1 group-hover:border-[#C8A252] group-hover:shadow-[0_14px_26px_-16px_rgba(13,22,38,0.28)]'
                        }`}
                      >
                        <div className="mx-auto w-full max-w-[132px]">
                          <BookCover livre={vol.livre} size="sm" />
                        </div>
                        <h3
                          className={`mt-3 text-center font-display text-sm font-semibold leading-snug line-clamp-2 ${
                            isCurrent
                              ? 'text-[#4E1D2B]'
                              : 'text-[#141A24] group-hover:text-[#4E1D2B]'
                          }`}
                        >
                          {formatBookDisplayTitle(vol.livre.titre).title}
                        </h3>
                      </div>
                    </>
                  );

                  return (
                    <li key={vol.livre.id} className="flex flex-col">
                      {isCurrent ? (
                        <div
                          aria-current="page"
                          className="flex flex-1 flex-col"
                        >
                          {cardContent}
                        </div>
                      ) : (
                        <a
                          href={hrefFor('livre', vol.livre.id)}
                          onClick={(e) => {
                            e.preventDefault();
                            openBook(vol.livre.id);
                          }}
                          className="group flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A252]"
                        >
                          {cardContent}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>
      )}

      {/* Similar Books Recommendations (6 weighted picks, same saga strictly excluded) */}
      {recommendations.length > 0 && (
        <section className="parchment-warm-surface border-t border-[#DFD6C3] py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <CrownFolioDivider tone="ink" className="mb-8" />
            <div className="text-center">
              <p className="font-serif text-xs italic tracking-[0.14em] text-[#4E1D2B]">
                Dans le même esprit
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-semibold text-[#141A24]">
                Recommandations{' '}
                <span className="italic font-normal text-[#1B3B2B]">similaires</span>
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3">
              {recommendations.map((rec) => (
                <BookCard
                  key={rec.livre.id}
                  livre={rec.livre}
                  compact
                  subtitleNote={
                    rec.raisons.length > 0
                      ? `En commun : ${rec.raisons.slice(0, 3).join(' · ')}`
                      : undefined
                  }
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* "Tu as aimé ce livre ?" Discovery Callout (Quiz + Primary Trope Catalogue) */}
      <section className="parchment-paper-surface border-t border-[#DFD6C3] py-12 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="folio-frame-dark bg-[#0D1626] px-6 py-9 sm:px-10 sm:py-11 text-center text-[#F8F5EE]">
            <p className="inline-flex items-center gap-2 font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Prolonger la lecture</span>
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#F8F5EE]">
              Tu as aimé{' '}
              <span className="italic font-normal text-[#DFC07A]">ce livre ?</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl font-serif text-sm sm:text-base text-[#EAE3D2]/85">
              {primaryTrope
                ? `Explore d’autres romans portés par le trope « ${primaryTrope} » ou laisse le quiz te guider vers 6 nouvelles lectures en 1 minute.`
                : 'Laisse le quiz te guider vers 6 nouvelles lectures en 1 minute ou explore d’autres titres du même genre au catalogue.'}
            </p>

            <div className="mt-7 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
              <a
                href={hrefFor('quiz')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('quiz');
                }}
                className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#DFC07A] bg-[#C8A252] px-6 py-2.5 font-serif text-sm font-semibold text-[#0D1626] hover:bg-[#DFC07A] transition-colors whitespace-nowrap"
              >
                <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Trouver ma prochaine lecture (Quiz 1 min)</span>
              </a>

              {primaryTrope ? (
                <button
                  type="button"
                  onClick={() => openCatalogueWith({tropes: [primaryTrope]})}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#C8A252]/65 bg-[#152238] px-6 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:border-[#DFC07A] hover:text-[#DFC07A] transition-colors cursor-pointer"
                >
                  <span>Voir plus de « {primaryTrope} »</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#DFC07A]" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openCatalogueWith({genres: [livre.genrePrincipal]})}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#C8A252]/65 bg-[#152238] px-6 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:border-[#DFC07A] hover:text-[#DFC07A] transition-colors cursor-pointer"
                >
                  <span>Voir plus de {livre.genrePrincipal}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#DFC07A]" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
