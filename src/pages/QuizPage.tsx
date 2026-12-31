import React, {useMemo, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Heart,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {BookCard} from '../components/BookCard';
import {BookCover} from '../components/BookCover';
import {SpicyIndicator} from '../components/SpicyIndicator';
import {CrownFolioDivider} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useLibrary} from '../context/LibraryContext';
import {useReadingList} from '../context/ReadingListContext';
import {useRouter} from '../context/RouterContext';
import {useSEO} from '../hooks/useSEO';
import {
  mapWarningLabelToCanonicalThemes,
  normalizeWarningText,
} from '../data/contentWarnings';
import {
  buildContentWarningOptions,
  formatBookDisplayTitle,
  formatPublicAuthor,
  normalizeSpicyLevel,
} from '../utils/libraryEngine';
import {
  evaluateQuizBooks,
  QUIZ_FORMAT_OPTIONS,
  QUIZ_MOOD_OPTIONS,
  QUIZ_ROMANCE_OPTIONS,
  QUIZ_SPICY_OPTIONS,
  QuizAnswers,
  QuizFormat,
  QuizMaxSpicy,
  QuizMood,
  QuizRomance,
} from '../utils/quizEngine';

const TOTAL_STEPS = 5;
const INITIAL_WARNINGS_VISIBLE = 16;
const ALL_RESULTS_BATCH_SIZE = 24;

interface DraftAnswers {
  mood: QuizMood | null;
  romance: QuizRomance | null;
  maxSpicy: QuizMaxSpicy | undefined;
  format: QuizFormat | null;
  excludedWarnings: string[];
}

const EMPTY_DRAFT: DraftAnswers = {
  mood: null,
  romance: null,
  maxSpicy: undefined,
  format: null,
  excludedWarnings: [],
};

export function QuizPage() {
  const {data} = useLibrary();
  const {isInList, toggleBook, count: readingListCount} = useReadingList();
  const {navigate, openBook, hrefFor} = useRouter();

  const [step, setStep] = useState<number>(1);
  const [draft, setDraft] = useState<DraftAnswers>(EMPTY_DRAFT);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [warningQuery, setWarningQuery] = useState<string>('');
  const [showAllWarnings, setShowAllWarnings] = useState<boolean>(false);
  const [showAllMatchingResults, setShowAllMatchingResults] = useState<boolean>(false);
  const [visibleAllResultsCount, setVisibleAllResultsCount] = useState<number>(
    ALL_RESULTS_BATCH_SIZE,
  );

  useSEO({
    title: 'Quiz : Trouve ta prochaine lecture en 1 minute | Pick My Next Read',
    description:
      'Réponds à 5 questions rapides (humeur, romance, niveau spicy, format, avertissements à éviter) pour obtenir 6 recommandations personnalisées issues du catalogue.',
    path: 'quiz',
  });

  const warningOptions = useMemo(
    () => buildContentWarningOptions(data.livres),
    [data.livres],
  );

  const filteredWarnings = useMemo(() => {
    const q = normalizeWarningText(warningQuery);
    if (!q) return warningOptions;
    const mapped =
      q.length >= 3
        ? new Set(
            mapWarningLabelToCanonicalThemes(warningQuery).map(
              normalizeWarningText,
            ),
          )
        : null;
    return warningOptions.filter(
      (opt) => opt.normalized.includes(q) || Boolean(mapped?.has(opt.normalized)),
    );
  }, [warningOptions, warningQuery]);

  const visibleWarnings =
    warningQuery.trim() || showAllWarnings
      ? filteredWarnings
      : filteredWarnings.slice(0, INITIAL_WARNINGS_VISIBLE);

  const finalizedAnswers: QuizAnswers | null = useMemo(() => {
    if (
      !showResults ||
      !draft.mood ||
      !draft.romance ||
      draft.maxSpicy === undefined ||
      !draft.format
    ) {
      return null;
    }
    return {
      mood: draft.mood,
      romance: draft.romance,
      maxSpicy: draft.maxSpicy,
      format: draft.format,
      excludedWarnings: draft.excludedWarnings,
    };
  }, [showResults, draft]);

  const quizEvaluation = useMemo(() => {
    if (!finalizedAnswers) {
      return {recommendations: [], allMatches: [], totalMatching: 0};
    }
    return evaluateQuizBooks(data.livres, finalizedAnswers, 6);
  }, [data.livres, finalizedAnswers]);

  const recommendations = quizEvaluation.recommendations;
  const allMatches = quizEvaluation.allMatches;
  const totalMatching = quizEvaluation.totalMatching;

  const progressPercent = showResults
    ? 100
    : Math.round((step / TOTAL_STEPS) * 100);

  const scrollTopSoft = () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const selectMood = (mood: QuizMood) => {
    setDraft((prev) => ({...prev, mood}));
    setStep(2);
    scrollTopSoft();
  };

  const selectRomance = (romance: QuizRomance) => {
    setDraft((prev) => ({...prev, romance}));
    setStep(3);
    scrollTopSoft();
  };

  const selectMaxSpicy = (maxSpicy: QuizMaxSpicy) => {
    setDraft((prev) => ({...prev, maxSpicy}));
    setStep(4);
    scrollTopSoft();
  };

  const selectFormat = (format: QuizFormat) => {
    setDraft((prev) => ({...prev, format}));
    setStep(5);
    scrollTopSoft();
  };

  const toggleWarning = (label: string) => {
    const norm = normalizeWarningText(label);
    setDraft((prev) => {
      const exists = prev.excludedWarnings.some(
        (w) => normalizeWarningText(w) === norm,
      );
      return {
        ...prev,
        excludedWarnings: exists
          ? prev.excludedWarnings.filter(
              (w) => normalizeWarningText(w) !== norm,
            )
          : [...prev.excludedWarnings, label],
      };
    });
  };

  const finishWithNothingToAvoid = () => {
    setDraft((prev) => ({...prev, excludedWarnings: []}));
    setShowAllMatchingResults(false);
    setVisibleAllResultsCount(ALL_RESULTS_BATCH_SIZE);
    setShowResults(true);
    scrollTopSoft();
  };

  const finishQuiz = () => {
    setShowAllMatchingResults(false);
    setVisibleAllResultsCount(ALL_RESULTS_BATCH_SIZE);
    setShowResults(true);
    scrollTopSoft();
  };

  const resetQuiz = () => {
    setDraft(EMPTY_DRAFT);
    setStep(1);
    setShowResults(false);
    setShowAllMatchingResults(false);
    setVisibleAllResultsCount(ALL_RESULTS_BATCH_SIZE);
    setWarningQuery('');
    setShowAllWarnings(false);
    scrollTopSoft();
  };

  const moodSummaryLabel = QUIZ_MOOD_OPTIONS.find(
    (m) => m.id === draft.mood,
  )?.shortLabel;
  const romanceSummaryLabel = QUIZ_ROMANCE_OPTIONS.find(
    (r) => r.id === draft.romance,
  )?.shortLabel;
  const spicySummaryLabel = QUIZ_SPICY_OPTIONS.find(
    (s) => s.id === draft.maxSpicy,
  )?.shortLabel;
  const formatSummaryLabel = QUIZ_FORMAT_OPTIONS.find(
    (f) => f.id === draft.format,
  )?.shortLabel;

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* 1. MIDNIGHT EDITORIAL HEADER WITH PROGRESS BAR */}
      <section className="midnight-header-surface relative overflow-hidden pt-10 sm:pt-14 text-[#F8F5EE]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-10 sm:pb-12 text-center">
          <p className="inline-flex items-center gap-2 font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Boussole littéraire · 1 minute</span>
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
            {showResults ? (
              <>
                Ta sélection{' '}
                <span className="italic font-normal text-[#DFC07A]">sur mesure</span>
              </>
            ) : (
              <>
                Trouve ta prochaine lecture{' '}
                <span className="italic font-normal text-[#DFC07A]">en 1 minute</span>
              </>
            )}
          </h1>

          {/* Progress Bar */}
          <div className="mx-auto mt-6 max-w-md">
            <div className="flex items-center justify-between font-serif text-xs text-[#EAE3D2]/85 tabular-nums">
              <span>
                {showResults
                  ? 'Résultats prêts'
                  : `Question ${step} sur ${TOTAL_STEPS}`}
              </span>
              <span className="text-[#DFC07A] font-medium">{progressPercent} %</span>
            </div>
            <div
              className="mt-2 h-2 w-full overflow-hidden rounded-full border border-[#C8A252]/40 bg-[#09101D]/80"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
              aria-label="Progression du quiz"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C8A252] via-[#DFC07A] to-[#C8A252] transition-all duration-300 ease-out"
                style={{width: `${progressPercent}%`}}
              />
            </div>
          </div>
        </div>
        <MidnightArchTransition bottomFill="#F8F5EE" />
      </section>

      {/* 2. QUESTION FLOW OR RESULTS */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {!showResults ? (
          <div className="mx-auto max-w-2xl">
            <div className="folio-frame-light bg-[#FCFBF7] p-5 sm:p-8 md:p-10">
              {/* STEP 1: MOOD */}
              {step === 1 && (
                <div>
                  <p className="font-serif text-xs uppercase tracking-[0.14em] text-[#4E1D2B]">
                    Étape 1 / 5 · Humeur
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#141A24]">
                    De quelle atmosphère as-tu envie ?
                  </h2>
                  <p className="mt-2 font-serif text-sm text-[#4A5362]">
                    Choisis l’ambiance qui te fait le plus vibrer en ce moment.
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {QUIZ_MOOD_OPTIONS.map((option) => {
                      const active = draft.mood === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => selectMood(option.id)}
                          aria-pressed={active}
                          className={`group flex min-h-[84px] flex-col justify-between rounded-[14px] border p-4 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#4E1D2B] bg-[#4E1D2B] text-[#F8F5EE] shadow-md'
                              : 'border-[#C8A252]/55 bg-[#F8F5EE]/75 text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#FCFBF7] hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-display text-lg font-semibold leading-snug">
                              {option.label}
                            </span>
                            <ArrowRight
                              className={`mt-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                                active ? 'text-[#DFC07A]' : 'text-[#9E7D38]'
                              }`}
                              aria-hidden="true"
                            />
                          </div>
                          <span
                            className={`mt-1.5 font-serif text-xs leading-relaxed ${
                              active ? 'text-[#EAE3D2]/90' : 'text-[#4A5362]'
                            }`}
                          >
                            {option.subtitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: ROMANCE */}
              {step === 2 && (
                <div>
                  <p className="font-serif text-xs uppercase tracking-[0.14em] text-[#4E1D2B]">
                    Étape 2 / 5 · Romance
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#141A24]">
                    Quelle place pour la romance ?
                  </h2>
                  <p className="mt-2 font-serif text-sm text-[#4A5362]">
                    Indique à quel point l’histoire d’amour doit compter dans le récit.
                  </p>

                  <div className="mt-6 space-y-3">
                    {QUIZ_ROMANCE_OPTIONS.map((option) => {
                      const active = draft.romance === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => selectRomance(option.id)}
                          aria-pressed={active}
                          className={`group flex min-h-[68px] w-full items-center justify-between gap-4 rounded-[14px] border px-4 py-3.5 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#4E1D2B] bg-[#4E1D2B] text-[#F8F5EE] shadow-md'
                              : 'border-[#C8A252]/55 bg-[#F8F5EE]/75 text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#FCFBF7]'
                          }`}
                        >
                          <div>
                            <p className="font-display text-lg font-semibold leading-snug">
                              {option.label}
                            </p>
                            <p
                              className={`mt-0.5 font-serif text-xs sm:text-sm ${
                                active ? 'text-[#EAE3D2]/90' : 'text-[#4A5362]'
                              }`}
                            >
                              {option.subtitle}
                            </p>
                          </div>
                          <ArrowRight
                            className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                              active ? 'text-[#DFC07A]' : 'text-[#9E7D38]'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: MAX SPICY */}
              {step === 3 && (
                <div>
                  <p className="font-serif text-xs uppercase tracking-[0.14em] text-[#4E1D2B]">
                    Étape 3 / 5 · Niveau spicy maximum
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#141A24]">
                    Quel niveau de spicy maximum acceptes-tu ?
                  </h2>
                  <p className="mt-2 font-serif text-sm text-[#4A5362]">
                    Aucun roman au-dessus de ce plafond ne te sera proposé.
                  </p>

                  <div className="mt-6 space-y-2.5">
                    {QUIZ_SPICY_OPTIONS.map((option) => {
                      const active = draft.maxSpicy === option.id;
                      return (
                        <button
                          key={String(option.id)}
                          type="button"
                          onClick={() => selectMaxSpicy(option.id)}
                          aria-pressed={active}
                          className={`group flex min-h-[62px] w-full items-center justify-between gap-4 rounded-[14px] border px-4 py-3 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#4E1D2B] bg-[#4E1D2B] text-[#F8F5EE] shadow-md'
                              : 'border-[#C8A252]/55 bg-[#F8F5EE]/75 text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#FCFBF7]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-display text-base sm:text-lg font-semibold leading-snug">
                                {option.label}
                              </span>
                              {option.id !== null && (
                                <SpicyIndicator
                                  level={option.id}
                                  size="xs"
                                  showZero
                                />
                              )}
                            </div>
                            <p
                              className={`mt-0.5 font-serif text-xs ${
                                active ? 'text-[#EAE3D2]/90' : 'text-[#4A5362]'
                              }`}
                            >
                              {option.subtitle}
                            </p>
                          </div>
                          <ArrowRight
                            className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                              active ? 'text-[#DFC07A]' : 'text-[#9E7D38]'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 4: FORMAT */}
              {step === 4 && (
                <div>
                  <p className="font-serif text-xs uppercase tracking-[0.14em] text-[#4E1D2B]">
                    Étape 4 / 5 · Format
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#141A24]">
                    Plutôt one-shot ou saga ?
                  </h2>
                  <p className="mt-2 font-serif text-sm text-[#4A5362]">
                    Une histoire bouclée en un tome ou une série dans laquelle s’installer ?
                  </p>

                  <div className="mt-6 space-y-3">
                    {QUIZ_FORMAT_OPTIONS.map((option) => {
                      const active = draft.format === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => selectFormat(option.id)}
                          aria-pressed={active}
                          className={`group flex min-h-[68px] w-full items-center justify-between gap-4 rounded-[14px] border px-4 py-3.5 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#4E1D2B] bg-[#4E1D2B] text-[#F8F5EE] shadow-md'
                              : 'border-[#C8A252]/55 bg-[#F8F5EE]/75 text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#FCFBF7]'
                          }`}
                        >
                          <div>
                            <p className="font-display text-lg font-semibold leading-snug">
                              {option.label}
                            </p>
                            <p
                              className={`mt-0.5 font-serif text-xs sm:text-sm ${
                                active ? 'text-[#EAE3D2]/90' : 'text-[#4A5362]'
                              }`}
                            >
                              {option.subtitle}
                            </p>
                          </div>
                          <ArrowRight
                            className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                              active ? 'text-[#DFC07A]' : 'text-[#9E7D38]'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 5: CONTENT WARNINGS TO AVOID */}
              {step === 5 && (
                <div>
                  <p className="font-serif text-xs uppercase tracking-[0.14em] text-[#4E1D2B]">
                    Étape 5 / 5 · Avertissements de contenu
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#141A24]">
                    Des thèmes à éviter absolument ?
                  </h2>
                  <p className="mt-2 font-serif text-sm text-[#4A5362]">
                    Coche les sujets que tu ne souhaites pas rencontrer, ou clique
                    directement sur « Rien de particulier ».
                  </p>
                  <p className="mt-1 font-serif text-xs italic text-[#7A6B4F]">
                    Les avertissements ne sont pas encore renseignés pour tous les livres.
                  </p>

                  {/* Fast 1-tap option for mobile visitors (hidden once an exclusion is checked) */}
                  {draft.excludedWarnings.length === 0 && (
                    <button
                      type="button"
                      onClick={finishWithNothingToAvoid}
                      className="mt-5 flex min-h-[52px] w-full items-center justify-between gap-3 rounded-[14px] border border-[#1B3B2B] bg-[#1B3B2B] px-5 py-3 font-serif text-sm font-semibold text-[#F8F5EE] hover:bg-[#244D39] transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ShieldCheck
                          className="h-4 w-4 shrink-0 text-[#DFC07A]"
                          aria-hidden="true"
                        />
                        <span>Rien de particulier — voir mes 6 recommandations</span>
                      </span>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-[#DFC07A]"
                        aria-hidden="true"
                      />
                    </button>
                  )}

                  {warningOptions.length > 0 && (
                    <div className="mt-5 border-t border-[#DFD6C3] pt-5">
                      <div className="relative">
                        <label htmlFor="quiz-warning-search" className="sr-only">
                          Rechercher un thème à éviter
                        </label>
                        <Search
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9E7D38]"
                          aria-hidden="true"
                        />
                        <input
                          id="quiz-warning-search"
                          type="text"
                          value={warningQuery}
                          onChange={(e) => setWarningQuery(e.target.value)}
                          placeholder="Filtrer les thèmes (ex. deuil, viol, phobies, guerre…)"
                          className="h-10 w-full rounded-full border border-[#C8A252]/55 bg-[#F8F5EE] pl-10 pr-9 font-serif text-xs sm:text-sm text-[#141A24] placeholder:text-[#4A5362]/70 focus:border-[#4E1D2B] focus:outline-none"
                        />
                        {warningQuery && (
                          <button
                            type="button"
                            onClick={() => setWarningQuery('')}
                            aria-label="Effacer le filtre"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5362] hover:text-[#141A24] cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      {draft.excludedWarnings.length > 0 && (
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <span className="font-serif text-xs text-[#4E1D2B] font-medium">
                            Exclus ({draft.excludedWarnings.length}) :
                          </span>
                          {draft.excludedWarnings.map((label) => (
                            <button
                              key={label}
                              type="button"
                              onClick={() => toggleWarning(label)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#4E1D2B] px-2.5 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#3A1420] cursor-pointer"
                            >
                              <span>{label}</span>
                              <X className="h-3 w-3" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap gap-2">
                        {visibleWarnings.map((opt) => {
                          const checked = draft.excludedWarnings.some(
                            (w) => normalizeWarningText(w) === opt.normalized,
                          );
                          return (
                            <button
                              key={opt.normalized}
                              type="button"
                              onClick={() => toggleWarning(opt.label)}
                              aria-pressed={checked}
                              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1 font-serif text-xs transition-colors cursor-pointer ${
                                checked
                                  ? 'border-[#4E1D2B] bg-[#4E1D2B] text-[#F8F5EE]'
                                  : 'border-[#C8A252]/55 bg-[#F8F5EE] text-[#141A24] hover:border-[#4E1D2B] hover:text-[#4E1D2B]'
                              }`}
                            >
                              {checked && (
                                <Check
                                  className="h-3 w-3 shrink-0 text-[#DFC07A]"
                                  aria-hidden="true"
                                />
                              )}
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {!warningQuery.trim() &&
                        filteredWarnings.length > INITIAL_WARNINGS_VISIBLE && (
                          <button
                            type="button"
                            onClick={() => setShowAllWarnings((prev) => !prev)}
                            className="mt-3 font-serif text-xs italic text-[#4E1D2B] underline underline-offset-4 hover:text-[#141A24] cursor-pointer"
                          >
                            {showAllWarnings
                              ? 'Afficher moins de thèmes d’avertissement'
                              : `Afficher tous les thèmes (${filteredWarnings.length})`}
                          </button>
                        )}
                    </div>
                  )}

                  {draft.excludedWarnings.length > 0 && (
                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={finishQuiz}
                        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#DFC07A] bg-[#C8A252] px-6 py-2.5 font-serif text-sm font-semibold text-[#0D1626] shadow-sm hover:bg-[#DFC07A] transition-colors cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        <span>
                          Voir mes 6 recommandations ({draft.excludedWarnings.length}{' '}
                          {draft.excludedWarnings.length > 1
                            ? 'thèmes exclus'
                            : 'thème exclu'}
                          )
                        </span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Step Footer Navigation */}
              <div className="mt-7 flex items-center justify-between gap-3 border-t border-[#DFD6C3] pt-4">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStep((s) => Math.max(1, s - 1));
                      scrollTopSoft();
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 font-serif text-sm text-[#4A5362] hover:text-[#4E1D2B] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Précédent</span>
                  </button>
                ) : (
                  <a
                    href={hrefFor('catalogue')}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('catalogue');
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 font-serif text-xs sm:text-sm text-[#4A5362] hover:text-[#4E1D2B] transition-colors"
                  >
                    <span>Parcourir le catalogue</span>
                  </a>
                )}

                <span className="font-serif text-xs italic text-[#7A6B4F]">
                  100 % basé sur les tags du catalogue
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* RESULTS VIEW */
          <div>
            {/* Chosen Criteria Summary + Restart CTA */}
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[16px] border border-[#C8A252]/55 bg-[#FCFBF7] p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2 font-serif text-xs text-[#141A24]">
                <span className="italic text-[#4E1D2B] mr-1">Tes critères :</span>
                {moodSummaryLabel && (
                  <span className="rounded-full border border-[#C8A252]/55 bg-[#F8F5EE] px-3 py-1">
                    {moodSummaryLabel}
                  </span>
                )}
                {romanceSummaryLabel && (
                  <span className="rounded-full border border-[#C8A252]/55 bg-[#F8F5EE] px-3 py-1">
                    {romanceSummaryLabel}
                  </span>
                )}
                {spicySummaryLabel && (
                  <span className="rounded-full border border-[#C8A252]/55 bg-[#F8F5EE] px-3 py-1">
                    {spicySummaryLabel}
                  </span>
                )}
                {formatSummaryLabel && (
                  <span className="rounded-full border border-[#C8A252]/55 bg-[#F8F5EE] px-3 py-1">
                    {formatSummaryLabel}
                  </span>
                )}
                {draft.excludedWarnings.map((theme) => (
                  <span
                    key={theme}
                    className="rounded-full border border-[#4E1D2B]/35 bg-[#4E1D2B]/8 px-3 py-1 text-[#4E1D2B]"
                  >
                    Sans : {theme}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={resetQuiz}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#0D1626] bg-[#0D1626] px-5 py-1.5 font-serif text-xs sm:text-sm font-medium text-[#F8F5EE] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#DFC07A]" aria-hidden="true" />
                <span>Refaire le quiz</span>
              </button>
            </div>

            {recommendations.length === 0 ? (
              <div className="folio-frame-light mx-auto max-w-xl bg-[#FCFBF7] px-6 py-12 text-center">
                <h2 className="font-display text-2xl font-semibold text-[#141A24]">
                  Aucun roman ne correspond à toutes ces exclusions
                </h2>
                <p className="mt-2.5 font-serif text-sm text-[#4A5362]">
                  Essaie d’assouplir légèrement le plafond spicy ou les avertissements
                  exclus pour découvrir des lectures adaptées.
                </p>
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0D1626] px-6 py-2.5 font-serif text-sm text-[#F8F5EE] hover:bg-[#4E1D2B] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
                  <span>Refaire le quiz</span>
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recommendations.map(({livre, explanation}, idx) => {
                    const displayTitle = formatBookDisplayTitle(livre.titre);
                    const publicAuthor = formatPublicAuthor(livre.auteur);
                    const spicyLevel = normalizeSpicyLevel(livre.spicy ?? 0);
                    const saved = isInList(livre.id);

                    return (
                      <article
                        key={livre.id}
                        className="group flex flex-col justify-between rounded-[20px] border border-[#C8A252]/55 bg-[#FCFBF7] p-5 shadow-[0_14px_32px_-22px_rgba(13,22,38,0.24)] transition-all hover:border-[#C8A252]"
                      >
                        <div>
                          {/* Top card row: Cover + Core Metadata */}
                          <div className="flex items-start gap-4">
                            <a
                              href={hrefFor('livre', livre.id)}
                              onClick={(e) => {
                                e.preventDefault();
                                openBook(livre.id);
                              }}
                              className="w-24 sm:w-28 shrink-0 block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A252]"
                            >
                              <BookCover livre={livre} size="sm" />
                            </a>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-serif text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9E7D38] tabular-nums">
                                  Choix n°{idx + 1}
                                </span>
                                <SpicyIndicator
                                  level={spicyLevel}
                                  size="xs"
                                  showZero
                                />
                              </div>

                              <p className="mt-1 font-serif text-xs font-medium text-[#4E1D2B] leading-snug break-words">
                                {livre.genrePrincipal}
                                {livre.editeur && (
                                  <>
                                    <span aria-hidden="true" className="mx-1 text-[#C8A252]">
                                      ·
                                    </span>
                                    <span className="font-normal text-[#4A5362]">
                                      {livre.editeur}
                                    </span>
                                  </>
                                )}
                              </p>

                              <a
                                href={hrefFor('livre', livre.id)}
                                onClick={(e) => {
                                  e.preventDefault();
                                  openBook(livre.id);
                                }}
                                className="mt-1 block"
                              >
                                <h2 className="font-display text-lg font-semibold leading-snug text-[#141A24] group-hover:text-[#4E1D2B] transition-colors break-words">
                                  {displayTitle.title}
                                </h2>
                                {displayTitle.subtitle && (
                                  <p className="mt-0.5 font-serif text-xs text-[#7A6B4F] break-words">
                                    {displayTitle.subtitle}
                                  </p>
                                )}
                              </a>

                              <p className="mt-1 font-serif text-xs italic text-[#4A5362] break-words">
                                {publicAuthor}
                              </p>
                            </div>
                          </div>

                          {/* Personalized Explanation Box */}
                          <div className="mt-4 rounded-[12px] border border-[#DFD6C3] bg-[#F8F5EE] px-3.5 py-2.5">
                            <p className="font-serif text-xs sm:text-[13px] leading-relaxed text-[#2B3340]">
                              <span className="italic text-[#4E1D2B] font-medium">
                                {explanation}
                              </span>
                            </p>
                          </div>
                        </div>

                        {/* Actions: Ajouter à ma liste + Voir la fiche */}
                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#DFD6C3]/85 pt-3.5">
                          <button
                            type="button"
                            onClick={() => toggleBook(livre.id)}
                            aria-pressed={saved}
                            className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full border px-3.5 py-1.5 font-serif text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              saved
                                ? 'border-[#C8A252] bg-[#4E1D2B] text-[#F8F5EE] hover:bg-[#3A1420]'
                                : 'border-[#C8A252] bg-[#FCFBF7] text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE]'
                            }`}
                          >
                            <Heart
                              className={`h-3.5 w-3.5 shrink-0 ${
                                saved
                                  ? 'fill-[#DFC07A] text-[#DFC07A]'
                                  : 'text-[#4E1D2B]'
                              }`}
                              aria-hidden="true"
                            />
                            <span>
                              {saved ? 'Dans ma liste' : 'Ajouter à ma liste'}
                            </span>
                          </button>

                          <a
                            href={hrefFor('livre', livre.id)}
                            onClick={(e) => {
                              e.preventDefault();
                              openBook(livre.id);
                            }}
                            className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-full border border-[#0D1626] bg-[#0D1626] px-4 py-1.5 font-serif text-xs font-medium text-[#F8F5EE] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] transition-colors whitespace-nowrap"
                          >
                            <span>Voir la fiche</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 text-[#DFC07A]"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Exact real matching results counter & expandable full list */}
                {totalMatching > recommendations.length && (
                  <div className="mt-8 text-center">
                    <p className="font-serif text-sm text-[#4A5362] tabular-nums">
                      Top {recommendations.length} affiché sur{' '}
                      <span className="font-semibold text-[#141A24]">
                        {totalMatching.toLocaleString('fr-FR')}
                      </span>{' '}
                      {totalMatching > 1
                        ? 'romans correspondant à tes réponses'
                        : 'roman correspondant à tes réponses'}{' '}
                      (sur {data.livres.length.toLocaleString('fr-FR')} au catalogue).
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAllMatchingResults((prev) => !prev);
                        setVisibleAllResultsCount(ALL_RESULTS_BATCH_SIZE);
                      }}
                      className="mt-3 inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#4E1D2B] bg-[#FCFBF7] px-6 py-2 font-serif text-sm font-medium text-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer tabular-nums"
                    >
                      <span>
                        {showAllMatchingResults
                          ? 'Masquer la liste complète'
                          : `Voir tous les résultats (${totalMatching.toLocaleString('fr-FR')})`}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {showAllMatchingResults && allMatches.length > 0 && (
                  <div className="mt-10 border-t border-[#DFD6C3] pt-8">
                    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="font-display text-2xl font-semibold text-[#141A24]">
                        Tous les romans correspondants{' '}
                        <span className="italic font-normal text-[#4E1D2B] tabular-nums">
                          ({totalMatching.toLocaleString('fr-FR')})
                        </span>
                      </h2>
                      <p className="font-serif text-xs text-[#4A5362]">
                        Classés par pertinence selon tes réponses
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                      {allMatches
                        .slice(0, visibleAllResultsCount)
                        .map(({livre}) => (
                          <BookCard key={livre.id} livre={livre} compact />
                        ))}
                    </div>

                    {visibleAllResultsCount < allMatches.length && (
                      <div className="mt-8 flex flex-col items-center gap-2.5 text-center">
                        <p className="font-serif text-xs text-[#4A5362] tabular-nums">
                          {Math.min(visibleAllResultsCount, allMatches.length).toLocaleString(
                            'fr-FR',
                          )}{' '}
                          sur {allMatches.length.toLocaleString('fr-FR')} résultats affichés
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleAllResultsCount((prev) =>
                              Math.min(prev + ALL_RESULTS_BATCH_SIZE, allMatches.length),
                            )
                          }
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C8A252]/75 bg-[#FCFBF7] px-6 py-2 font-serif text-sm text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                        >
                          Charger plus de résultats
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <CrownFolioDivider tone="burgundy" className="my-10" />

                {/* Bottom Results Actions */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetQuiz}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C8A252] bg-[#C8A252] px-6 py-2.5 font-serif text-sm font-semibold text-[#0D1626] hover:bg-[#DFC07A] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Refaire le quiz</span>
                  </button>

                  {readingListCount > 0 && (
                    <a
                      href={hrefFor('ma-liste')}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('ma-liste');
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#4E1D2B] bg-[#4E1D2B] px-6 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#3A1420] transition-colors whitespace-nowrap"
                    >
                      <Heart
                        className="h-4 w-4 fill-[#DFC07A] text-[#DFC07A]"
                        aria-hidden="true"
                      />
                      <span>Voir ma liste ({readingListCount})</span>
                    </a>
                  )}

                  <a
                    href={hrefFor('catalogue')}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('catalogue');
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#0D1626] bg-[#FCFBF7] px-6 py-2.5 font-serif text-sm text-[#141A24] hover:bg-[#0D1626] hover:text-[#F8F5EE] transition-colors whitespace-nowrap"
                  >
                    <BookOpen className="h-4 w-4 text-[#9E7D38]" aria-hidden="true" />
                    <span>Explorer le catalogue</span>
                  </a>
                </div>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
