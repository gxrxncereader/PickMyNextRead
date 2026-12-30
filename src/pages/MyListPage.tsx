import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useLocation} from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  Eye,
  Heart,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import {BookCard} from '../components/BookCard';
import {CrownFolioDivider} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useLibrary} from '../context/LibraryContext';
import {
  parseSharedListSearch,
  serializeSharedListSearch,
  useReadingList,
} from '../context/ReadingListContext';
import {useRouter} from '../context/RouterContext';
import {useSEO} from '../hooks/useSEO';
import {Livre} from '../types/library';

export function MyListPage() {
  const {data} = useLibrary();
  const {validBookIds, removeBook, clearList} = useReadingList();
  const {navigate, hrefFor} = useRouter();
  const location = useLocation();

  const [shareFeedback, setShareFeedback] = useState<'idle' | 'shared' | 'copied' | 'error'>(
    'idle',
  );
  const [confirmClear, setConfirmClear] = useState(false);
  const shareTimerRef = useRef<number | null>(null);

  const sharedIds = useMemo(
    () => parseSharedListSearch(location.search),
    [location.search],
  );
  const isSharedMode = sharedIds !== null;

  useSEO({
    title: isSharedMode
      ? 'Liste de lecture partagée | Pick My Next Read'
      : 'Ma liste de lecture | Pick My Next Read',
    description: isSharedMode
      ? 'Découvrez une sélection personnalisée de romans Fantasy, Romantasy et Young Adult partagée depuis Pick My Next Read.'
      : 'Retrouvez les romans Fantasy, Romantasy et Young Adult enregistrés dans votre liste personnelle sur Pick My Next Read, sans création de compte.',
    path: 'ma-liste',
  });

  useEffect(() => {
    setConfirmClear(false);
    setShareFeedback('idle');
  }, [isSharedMode, location.search]);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

  const booksById = useMemo(() => {
    const map = new Map<string, Livre>();
    for (const livre of data.livres) {
      map.set(livre.id, livre);
    }
    return map;
  }, [data.livres]);

  const activeIds = isSharedMode ? sharedIds : validBookIds;

  const displayedBooks = useMemo(() => {
    const list: Livre[] = [];
    for (const id of activeIds) {
      const found = booksById.get(id);
      if (found) list.push(found);
    }
    return list;
  }, [activeIds, booksById]);

  const handleShareList = useCallback(async () => {
    const idsToShare = displayedBooks.map((b) => b.id);
    if (idsToShare.length === 0) return;

    const search = serializeSharedListSearch(idsToShare);
    const shareUrl = `${window.location.origin}${hrefFor('ma-liste')}${search}`;
    const shareTitle = isSharedMode
      ? 'Liste de lecture partagée — Pick My Next Read'
      : 'Ma liste de lecture — Pick My Next Read';
    const shareText = `Voici ma sélection de ${idsToShare.length} ${
      idsToShare.length > 1 ? 'romans' : 'roman'
    } sur Pick My Next Read`;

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
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        triggerFeedback('shared');
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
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
  }, [displayedBooks, hrefFor, isSharedMode]);

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* 1. MIDNIGHT BLUE EDITORIAL HEADER WITH GOLDEN ARCH */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14 text-center">
          {isSharedMode ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DFC07A]/60 bg-[#152238]/90 px-4 py-1 font-serif text-xs text-[#DFC07A]">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Liste partagée · Lecture seule</span>
            </div>
          ) : (
            <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
              Carnet personnel sans compte
            </p>
          )}

          <h1 className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
            {isSharedMode ? (
              <>
                Liste de lecture{' '}
                <span className="italic font-normal text-[#DFC07A]">partagée</span>
              </>
            ) : (
              <>
                Ma liste{' '}
                <span className="italic font-normal text-[#DFC07A]">de lecture</span>
              </>
            )}
          </h1>

          <p className="mx-auto mt-3 max-w-2xl font-serif text-sm sm:text-base text-[#EAE3D2]/88">
            {isSharedMode
              ? 'Vous consultez une sélection partagée en lecture seule. Vous pouvez ouvrir chaque fiche ou cliquer sur le cœur pour enregistrer un titre dans votre propre liste.'
              : 'Retrouvez ici vos romans mis de côté. Votre sélection est sauvegardée automatiquement sur cet appareil, sans inscription, et peut être partagée en un clic.'}
          </p>

          {/* Header Action Bar */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {displayedBooks.length > 0 && (
              <button
                type="button"
                onClick={handleShareList}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-5 py-2 font-serif text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  shareFeedback === 'copied' || shareFeedback === 'shared'
                    ? 'border-[#DFC07A] bg-[#1B3B2B] text-[#F8F5EE]'
                    : 'border-[#DFC07A] bg-[#C8A252] text-[#0D1626] hover:bg-[#DFC07A]'
                }`}
              >
                {shareFeedback === 'copied' || shareFeedback === 'shared' ? (
                  <Check className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
                ) : (
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {shareFeedback === 'copied'
                    ? 'Lien de la liste copié !'
                    : shareFeedback === 'shared'
                      ? 'Liste partagée !'
                      : shareFeedback === 'error'
                        ? 'Copie indisponible'
                        : isSharedMode
                          ? 'Partager cette liste'
                          : 'Partager ma liste'}
                </span>
              </button>
            )}

            {isSharedMode && (
              <a
                href={hrefFor('ma-liste')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('ma-liste');
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C8A252]/65 bg-[#152238]/90 px-5 py-2 font-serif text-sm text-[#F8F5EE] hover:border-[#DFC07A] hover:text-[#DFC07A] transition-colors whitespace-nowrap"
              >
                <Heart className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
                <span>Voir ma propre liste ({validBookIds.length})</span>
              </a>
            )}

            <a
              href={hrefFor('catalogue')}
              onClick={(e) => {
                e.preventDefault();
                navigate('catalogue');
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C8A252]/55 bg-[#152238]/75 px-5 py-2 font-serif text-sm text-[#EAE3D2] hover:border-[#DFC07A] hover:text-[#F8F5EE] transition-colors whitespace-nowrap"
            >
              <span>Explorer le catalogue</span>
              <ArrowRight className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
            </a>
          </div>
        </div>
        <MidnightArchTransition bottomFill="#F8F5EE" />
      </section>

      {/* 2. LIST CONTENT OR REFINED EMPTY STATE */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {displayedBooks.length === 0 ? (
          <div className="folio-frame-light mx-auto max-w-xl bg-[#FCFBF7] px-6 py-12 sm:px-10 sm:py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#C8A252]/65 bg-[#4E1D2B]/10 text-[#4E1D2B]">
              <Heart className="h-6 w-6" aria-hidden="true" />
            </div>

            <h2 className="mt-5 font-display text-2xl sm:text-3xl font-semibold text-[#141A24]">
              {isSharedMode
                ? 'Cette liste partagée est vide'
                : 'Votre liste de lecture est encore vide'}
            </h2>

            <p className="mx-auto mt-3 max-w-md font-serif text-sm sm:text-base leading-relaxed text-[#4A5362]">
              {isSharedMode
                ? 'Aucun ouvrage du catalogue ne correspond à ce lien partagé. Parcourez la bibliothèque pour composer votre propre sélection.'
                : 'Cliquez sur le cœur présent sur n’importe quelle carte ou fiche de roman pour garder vos prochaines lectures précieusement de côté.'}
            </p>

            <CrownFolioDivider tone="burgundy" className="my-7" />

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={hrefFor('catalogue')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('catalogue');
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#0D1626] bg-[#0D1626] px-7 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] transition-colors whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
                <span>Explorer le catalogue</span>
                <ArrowRight className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
              </a>

              {isSharedMode && (
                <a
                  href={hrefFor('ma-liste')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('ma-liste');
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C8A252] bg-[#FCFBF7] px-6 py-2.5 font-serif text-sm text-[#141A24] hover:border-[#4E1D2B] hover:text-[#4E1D2B] transition-colors whitespace-nowrap"
                >
                  <span>Ouvrir ma liste</span>
                </a>
              )}
            </div>
          </div>
        ) : (
          <div>
            {/* Status & Utility Bar */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD6C3] pb-4">
              <p className="font-serif text-sm text-[#4A5362] tabular-nums">
                <strong className="font-semibold text-[#141A24]">
                  {displayedBooks.length}
                </strong>{' '}
                {displayedBooks.length > 1 ? 'romans' : 'roman'}{' '}
                {isSharedMode ? 'dans cette liste partagée' : 'dans votre liste'}
              </p>

              {!isSharedMode && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {confirmClear ? (
                    <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#4E1D2B]/35 bg-[#4E1D2B]/8 px-3.5 py-1">
                      <span className="font-serif text-xs text-[#4E1D2B]">
                        Tout retirer ?
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          clearList();
                          setConfirmClear(false);
                        }}
                        className="rounded-full bg-[#4E1D2B] px-3 py-1 font-serif text-xs font-medium text-[#F8F5EE] hover:bg-[#38131E] transition-colors cursor-pointer"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-serif text-xs text-[#4A5362] hover:text-[#141A24] transition-colors cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Annuler</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#DFD6C3] bg-[#FCFBF7] px-3.5 py-1.5 font-serif text-xs text-[#4A5362] hover:border-[#4E1D2B]/55 hover:text-[#4E1D2B] transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Vider ma liste</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Book Grid */}
            <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {displayedBooks.map((livre) => (
                <div key={livre.id} className="flex flex-col">
                  <BookCard livre={livre} compact />
                  {!isSharedMode && (
                    <div className="mx-auto mt-2.5 w-full max-w-[195px]">
                      <button
                        type="button"
                        onClick={() => removeBook(livre.id)}
                        className="inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-full border border-[#DFD6C3] bg-[#FCFBF7] px-3 py-1 font-serif text-xs text-[#4A5362] hover:border-[#4E1D2B]/60 hover:bg-[#4E1D2B]/6 hover:text-[#4E1D2B] transition-colors cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Retirer</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
