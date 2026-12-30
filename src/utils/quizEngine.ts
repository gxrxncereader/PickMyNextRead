import {Livre} from '../types/library';
import {
  formatPublicAuthor,
  getBookExplicitSerie,
  getBookGenres,
  getBookTomeNumber,
  hasExcludedContentWarning,
  isOneShotBook,
  normalizeSpicyLevel,
  normalizeText,
} from './libraryEngine';

export type QuizMood = 'cosy' | 'epique' | 'sombre' | 'romantique';
export type QuizRomance = 'centrale' | 'presente' | 'peu';
export type QuizMaxSpicy = 0 | 1 | 2 | 3 | null;
export type QuizFormat = 'oneshot' | 'saga' | 'any';

export interface QuizAnswers {
  mood: QuizMood;
  romance: QuizRomance;
  maxSpicy: QuizMaxSpicy;
  format: QuizFormat;
  excludedWarnings: string[];
}

export interface QuizRecommendation {
  livre: Livre;
  score: number;
  reasons: string[];
  explanation: string;
}

export interface MoodConfig {
  id: QuizMood;
  label: string;
  shortLabel: string;
  subtitle: string;
  /** Strictly from OFFICIAL_AMBIANCES */
  primaryAmbiances: string[];
  secondaryAmbiances: string[];
  /** Strictly from OFFICIAL_GENRES */
  genres: string[];
  /** Strictly from OFFICIAL_TROPES */
  bonusTropes: string[];
}

export const QUIZ_MOOD_OPTIONS: MoodConfig[] = [
  {
    id: 'cosy',
    label: 'Cosy et réconfortant',
    shortLabel: 'cosy',
    subtitle: 'Ambiance douce, chaleureuse, botanique ou teintée d’humour.',
    primaryAmbiances: ['Cozy', 'Printanière', 'Botanique', 'Humoristique'],
    secondaryAmbiances: ['Automnale', 'Féerique'],
    genres: ['Cozy Fantasy'],
    bonusTropes: ['Found Family', 'Small Town', 'Friends to Lovers', 'Grumpy / Sunshine'],
  },
  {
    id: 'epique',
    label: 'Épique et intense',
    shortLabel: 'épique',
    subtitle: 'Grandes quêtes, royaumes en péril, batailles ou mythologies.',
    primaryAmbiances: [
      'Épique',
      'Maritime',
      'Mythologie grecque',
      'Mythologie nordique',
      'Mythologie égyptienne',
      'Antique',
    ],
    secondaryAmbiances: ['Hivernale'],
    genres: ['Epic Fantasy', 'High Fantasy', 'Medieval Fantasy', 'Dystopie'],
    bonusTropes: ['Found Family', 'Morally Grey'],
  },
  {
    id: 'sombre',
    label: 'Sombre et troublant',
    shortLabel: 'sombre',
    subtitle: 'Atmosphère gothique, dark academia, intrigues cruelles ou crépusculaires.',
    primaryAmbiances: ['Gothique', 'Dark Academia'],
    secondaryAmbiances: ['Hivernale', 'Automnale'],
    genres: ['Dark Fantasy', 'Victorian'],
    bonusTropes: ['Morally Grey', 'Forbidden Love', 'Enemies to Lovers'],
  },
  {
    id: 'romantique',
    label: 'Romantique et léger',
    shortLabel: 'romantique et léger',
    subtitle: 'Élan du cœur, féerie, réparties pétillantes ou réécritures enchantées.',
    primaryAmbiances: ['Féerique', 'Printanière', 'Humoristique', 'Cozy'],
    secondaryAmbiances: ['Botanique'],
    genres: ['Romantasy', 'Regency'],
    bonusTropes: [
      'Friends to Lovers',
      'Grumpy / Sunshine',
      'Fake Dating',
      'Second Chance',
      'Slow Burn',
      'Small Town',
      'Réécriture de conte',
    ],
  },
];

export const QUIZ_ROMANCE_OPTIONS: {
  id: QuizRomance;
  label: string;
  shortLabel: string;
  subtitle: string;
}[] = [
  {
    id: 'centrale',
    label: 'Au centre de l’histoire',
    shortLabel: 'romance centrale',
    subtitle: 'Romantasy et tropes romantiques au premier plan.',
  },
  {
    id: 'presente',
    label: 'Présente mais pas centrale',
    shortLabel: 'romance présente',
    subtitle: 'Une histoire d’amour en filigrane portée par l’intrigue.',
  },
  {
    id: 'peu',
    label: 'Très peu (voire absente)',
    shortLabel: 'très peu de romance',
    subtitle: 'Priorité à l’aventure, à la magie et à l’univers.',
  },
];

export const QUIZ_SPICY_OPTIONS: {
  id: QuizMaxSpicy;
  label: string;
  shortLabel: string;
  subtitle: string;
}[] = [
  {
    id: 0,
    label: '0 — Sans spicy',
    shortLabel: 'sans spicy',
    subtitle: 'Sans contenu explicite / douceur ou Young Adult.',
  },
  {
    id: 1,
    label: '1 — Romance douce',
    shortLabel: 'romance douce',
    subtitle: 'Maximum niveau 1 (scènes suggérées ou très douces).',
  },
  {
    id: 2,
    label: '2 — Spicy modéré',
    shortLabel: 'spicy modéré',
    subtitle: 'Maximum niveau 2 (tension et scènes modérées).',
  },
  {
    id: 3,
    label: '3 — Très spicy',
    shortLabel: 'très spicy accepté',
    subtitle: 'Jusqu’au niveau 3 inclus.',
  },
  {
    id: null,
    label: 'Peu importe',
    shortLabel: 'peu importe le spicy',
    subtitle: 'Tous les niveaux de spicy me conviennent.',
  },
];

export const QUIZ_FORMAT_OPTIONS: {
  id: QuizFormat;
  label: string;
  shortLabel: string;
  subtitle: string;
}[] = [
  {
    id: 'oneshot',
    label: 'One-shot',
    shortLabel: 'one-shot',
    subtitle: 'Une histoire complète en un seul tome.',
  },
  {
    id: 'saga',
    label: 'Saga / Série',
    shortLabel: 'saga',
    subtitle: 'Un univers dans lequel plonger sur plusieurs tomes.',
  },
  {
    id: 'any',
    label: 'Peu importe',
    shortLabel: 'peu importe le format',
    subtitle: 'One-shot ou saga, tant que le livre me correspond.',
  },
];

/** Official tropes strongly associated with romantic storylines */
const ROMANCE_FOCUSED_TROPES = new Set(
  [
    'Enemies to Lovers',
    'Friends to Lovers',
    'Slow Burn',
    'Forced Proximity',
    'Arranged Marriage',
    'Second Chance',
    'Grumpy / Sunshine',
    'Soulmates',
    'Forbidden Love',
    'Age Gap',
    'Fake Dating',
    'Small Town',
    'Reverse Harem',
  ].map(normalizeText),
);

function getSpicyLabel(level: number): string {
  if (level <= 0) return 'sans spicy';
  if (level === 1) return 'romance douce';
  if (level === 2) return 'spicy modéré';
  return 'très spicy';
}

function scoreBookForQuiz(
  livre: Livre,
  answers: QuizAnswers,
  moodCfg: MoodConfig,
): {score: number; reasons: string[]; explanation: string} {
  let score = 0;
  const reasons: string[] = [];

  const bookAmbiances = livre.ambiances ?? [];
  const bookAmbianceNorms = new Set(bookAmbiances.map(normalizeText));
  const bookGenres = getBookGenres(livre);
  const bookGenreNorms = new Set(bookGenres.map(normalizeText));
  const bookTropes = livre.tropes ?? [];
  const bookTropeNorms = new Set(bookTropes.map(normalizeText));
  const bookSpicy = normalizeSpicyLevel(livre.spicy ?? 0);
  const oneShot = isOneShotBook(livre);

  // 1. Mood & Ambiance scoring (highest soft weight)
  const matchedPrimaryAmbiances = moodCfg.primaryAmbiances.filter((a) =>
    bookAmbianceNorms.has(normalizeText(a)),
  );
  const matchedSecondaryAmbiances = moodCfg.secondaryAmbiances.filter((a) =>
    bookAmbianceNorms.has(normalizeText(a)),
  );
  const matchedMoodGenres = moodCfg.genres.filter((g) =>
    bookGenreNorms.has(normalizeText(g)),
  );
  const matchedMoodTropes = moodCfg.bonusTropes.filter((t) =>
    bookTropeNorms.has(normalizeText(t)),
  );

  if (matchedPrimaryAmbiances.length > 0) {
    score += 28 + Math.min(matchedPrimaryAmbiances.length - 1, 2) * 8;
  } else if (matchedSecondaryAmbiances.length > 0) {
    score += 14 + Math.min(matchedSecondaryAmbiances.length - 1, 1) * 5;
  }

  if (matchedMoodGenres.length > 0) {
    const primaryMatch = moodCfg.genres.some(
      (g) => normalizeText(g) === normalizeText(livre.genrePrincipal),
    );
    score += primaryMatch ? 18 : 11;
  }

  if (matchedMoodTropes.length > 0) {
    score += Math.min(matchedMoodTropes.length, 2) * 4;
  }

  // Soft penalty when "romantique et léger" encounters Dark Fantasy / Gothique
  if (answers.mood === 'romantique' || answers.mood === 'cosy') {
    if (bookGenreNorms.has('dark fantasy') || bookAmbianceNorms.has('gothique')) {
      score -= 16;
    }
  }
  // Soft penalty when "sombre" encounters Cozy Fantasy / Humoristique
  if (answers.mood === 'sombre') {
    if (bookGenreNorms.has('cozy fantasy') || bookAmbianceNorms.has('cozy')) {
      score -= 14;
    }
  }

  if (matchedPrimaryAmbiances.length > 0 || matchedMoodGenres.length > 0) {
    const highlight = matchedPrimaryAmbiances[0] || matchedMoodGenres[0];
    reasons.push(
      highlight && normalizeText(highlight) !== normalizeText(moodCfg.shortLabel)
        ? `${moodCfg.shortLabel} (${highlight})`
        : moodCfg.shortLabel,
    );
  } else if (matchedSecondaryAmbiances.length > 0) {
    reasons.push(`${moodCfg.shortLabel} (${matchedSecondaryAmbiances[0]})`);
  }

  // 2. Romance weight (Romantasy + romance tropes)
  const isPrimaryRomantasy = normalizeText(livre.genrePrincipal) === 'romantasy';
  const hasRomantasyTag = bookGenreNorms.has('romantasy');
  const matchedRomanceTropes = bookTropes.filter((t) =>
    ROMANCE_FOCUSED_TROPES.has(normalizeText(t)),
  );

  if (answers.romance === 'centrale') {
    if (isPrimaryRomantasy) {
      score += 24;
    } else if (hasRomantasyTag) {
      score += 17;
    }
    if (matchedRomanceTropes.length > 0) {
      score += Math.min(matchedRomanceTropes.length, 3) * 6;
    }
    if (bookSpicy >= 1) {
      score += 4;
    }
    if (isPrimaryRomantasy || hasRomantasyTag || matchedRomanceTropes.length > 0) {
      const topTrope = matchedRomanceTropes[0];
      reasons.push(
        topTrope ? `romance centrale (${topTrope})` : 'romance centrale',
      );
    }
  } else if (answers.romance === 'presente') {
    if (!isPrimaryRomantasy && (matchedRomanceTropes.length > 0 || hasRomantasyTag)) {
      score += 22;
      const topTrope = matchedRomanceTropes[0];
      reasons.push(
        topTrope ? `romance en filigrane (${topTrope})` : 'romance présente',
      );
    } else if (!isPrimaryRomantasy && bookSpicy === 1) {
      score += 16;
      reasons.push('romance présente');
    } else if (isPrimaryRomantasy && matchedRomanceTropes.length <= 2) {
      score += 10;
      reasons.push('romance présente');
    } else if (!isPrimaryRomantasy) {
      score += 6;
    }
  } else {
    // 'peu'
    if (!hasRomantasyTag && matchedRomanceTropes.length === 0 && bookSpicy === 0) {
      score += 26;
      reasons.push('très peu de romance');
    } else if (!isPrimaryRomantasy && matchedRomanceTropes.length <= 1 && bookSpicy === 0) {
      score += 16;
      reasons.push('peu de romance');
    } else if (isPrimaryRomantasy) {
      score -= 18;
    } else if (matchedRomanceTropes.length >= 2) {
      score -= 8;
    }
  }

  // 3. Spicy fit (ceiling already strictly enforced before scoring!)
  if (answers.maxSpicy !== null) {
    if (answers.maxSpicy === 0 && bookSpicy === 0) {
      score += 8;
      reasons.push('sans spicy');
    } else if (answers.maxSpicy === 1) {
      score += bookSpicy === 1 ? 8 : 5;
      reasons.push(bookSpicy === 1 ? 'romance douce' : 'sans spicy');
    } else if (answers.maxSpicy === 2) {
      score += bookSpicy === 2 ? 9 : bookSpicy === 1 ? 6 : 3;
      reasons.push(getSpicyLabel(bookSpicy));
    } else if (answers.maxSpicy === 3) {
      score += bookSpicy === 3 ? 9 : bookSpicy === 2 ? 7 : 4;
      reasons.push(getSpicyLabel(bookSpicy));
    }
  } else if (bookSpicy > 0 && reasons.length < 3) {
    reasons.push(getSpicyLabel(bookSpicy));
  }

  // 4. Format (one-shot vs saga)
  const tomeNum = getBookTomeNumber(livre);
  if (answers.format === 'oneshot') {
    if (oneShot) {
      score += 20;
      reasons.push('one-shot');
    } else {
      score -= 12;
    }
  } else if (answers.format === 'saga') {
    if (!oneShot) {
      score += 18;
      // Strongly prefer entry points (Tome 1 or 0.5) so readers can start at the beginning
      if (tomeNum === 1) {
        score += 9;
        reasons.push('début de saga (tome 1)');
      } else if (tomeNum === 0 || tomeNum === 0.5) {
        score += 5;
        reasons.push('saga');
      } else if (tomeNum !== undefined && tomeNum > 1) {
        score -= 7;
        reasons.push('saga');
      } else {
        reasons.push('saga');
      }
    } else {
      score -= 12;
    }
  } else {
    // Format = 'any': gently prefer one-shots or Tome 1 over mid-series sequels
    if (!oneShot && tomeNum !== undefined && tomeNum > 1) {
      score -= 6;
    } else if (!oneShot && tomeNum === 1) {
      score += 3;
    }
  }

  // 5. Gentle polish tie-breakers (cover + synopsis available)
  if (livre.couverture?.trim()) score += 2;
  if (livre.resume?.trim()) score += 2;

  // Build concise, natural French explanation sentence
  const uniqueReasons = Array.from(new Set(reasons)).slice(0, 4);
  const fallbackParts: string[] = [];
  if (uniqueReasons.length === 0) {
    fallbackParts.push(livre.genrePrincipal);
    if (answers.maxSpicy !== null) {
      fallbackParts.push(getSpicyLabel(bookSpicy));
    }
    if (oneShot) fallbackParts.push('one-shot');
  }
  const finalReasons = uniqueReasons.length > 0 ? uniqueReasons : fallbackParts;
  const explanation = `Parce que tu voulais : ${finalReasons.join(', ')}.`;

  return {score, reasons: finalReasons, explanation};
}

/**
 * Strict AND predicate matching the Catalogue's filtering philosophy:
 * a book counts in "Voir tous les résultats" ONLY if it genuinely matches
 * every answer selected by the user (mood AND romance AND spicy ceiling
 * AND format AND zero excluded content warnings).
 */
function matchesQuizCriteriaStrict(
  livre: Livre,
  answers: QuizAnswers,
  moodCfg: MoodConfig,
): boolean {
  // 1. Excluded content warnings (already filtered in eligible, kept for safety)
  if (
    answers.excludedWarnings.length > 0 &&
    hasExcludedContentWarning(livre, answers.excludedWarnings)
  ) {
    return false;
  }

  // 2. Spicy ceiling
  const bookSpicy = normalizeSpicyLevel(livre.spicy ?? 0);
  if (answers.maxSpicy !== null && bookSpicy > answers.maxSpicy) {
    return false;
  }

  // 3. Format (one-shot vs saga)
  const oneShot = isOneShotBook(livre);
  if (answers.format === 'oneshot' && !oneShot) return false;
  if (answers.format === 'saga' && oneShot) return false;

  // 4. Mood (strict alignment with catalogue genre/ambiance tags)
  const bookGenreNorms = new Set(getBookGenres(livre).map(normalizeText));
  const bookAmbianceNorms = new Set((livre.ambiances ?? []).map(normalizeText));

  if (answers.mood === 'cosy') {
    const isCozy =
      bookGenreNorms.has('cozy fantasy') || bookAmbianceNorms.has('cozy');
    if (!isCozy) return false;
  } else if (answers.mood === 'romantique') {
    if (bookGenreNorms.has('dark fantasy') || bookAmbianceNorms.has('gothique')) {
      return false;
    }
    const matchesMood =
      moodCfg.genres.some((g) => bookGenreNorms.has(normalizeText(g))) ||
      moodCfg.primaryAmbiances.some((a) => bookAmbianceNorms.has(normalizeText(a)));
    if (!matchesMood) return false;
  } else {
    const matchesMood =
      moodCfg.genres.some((g) => bookGenreNorms.has(normalizeText(g))) ||
      moodCfg.primaryAmbiances.some((a) => bookAmbianceNorms.has(normalizeText(a)));
    if (!matchesMood) return false;
  }

  // 5. Romance preference
  const isPrimaryRomantasy = normalizeText(livre.genrePrincipal) === 'romantasy';
  const hasRomantasyTag = bookGenreNorms.has('romantasy');
  const hasRomanceTrope = (livre.tropes ?? []).some((t) =>
    ROMANCE_FOCUSED_TROPES.has(normalizeText(t)),
  );

  if (answers.romance === 'centrale') {
    if (!hasRomantasyTag && !hasRomanceTrope) return false;
  } else if (answers.romance === 'presente') {
    if (isPrimaryRomantasy && bookSpicy >= 3) return false;
    if (!hasRomantasyTag && !hasRomanceTrope && bookSpicy === 0) return false;
  } else {
    // 'peu'
    if (hasRomantasyTag || bookSpicy > 0) return false;
  }

  return true;
}

export interface QuizEvaluationResult {
  recommendations: QuizRecommendation[];
  allMatches: QuizRecommendation[];
  totalMatching: number;
}

/**
 * Pure, offline recommendation engine strictly using bibliotheque.json fields.
 * Hard constraints (NEVER violated):
 *  1. Zero books containing any excluded content warning.
 *  2. Zero books with spicy > answers.maxSpicy (when maxSpicy !== null).
 *  3. Deduplicated strictly by book ID (totalMatching is ALWAYS <= livres.length).
 * `allMatches` & `totalMatching` strictly apply AND logic across every answer.
 * `recommendations` (Top 6) are ranked by relevance score.
 */
export function evaluateQuizBooks(
  livres: Livre[],
  answers: QuizAnswers,
  limit = 6,
): QuizEvaluationResult {
  const moodCfg =
    QUIZ_MOOD_OPTIONS.find((m) => m.id === answers.mood) ?? QUIZ_MOOD_OPTIONS[0];

  // Deduplicate input by book ID so no book can ever be counted twice
  const uniqueBooks: Livre[] = [];
  const seenInputIds = new Set<string>();
  for (const livre of livres) {
    if (!livre.id || seenInputIds.has(livre.id)) continue;
    seenInputIds.add(livre.id);
    uniqueBooks.push(livre);
  }

  // Stage 1: Hard filters (content warnings & spicy ceiling)
  const eligible = uniqueBooks.filter((livre) => {
    if (
      answers.excludedWarnings.length > 0 &&
      hasExcludedContentWarning(livre, answers.excludedWarnings)
    ) {
      return false;
    }
    if (answers.maxSpicy !== null) {
      const bookSpicy = normalizeSpicyLevel(livre.spicy ?? 0);
      if (bookSpicy > answers.maxSpicy) {
        return false;
      }
    }
    return true;
  });

  if (eligible.length === 0) {
    return {recommendations: [], allMatches: [], totalMatching: 0};
  }

  // Stage 2: Score every eligible book for relevance ranking
  const scored: QuizRecommendation[] = eligible.map((livre) => {
    const result = scoreBookForQuiz(livre, answers, moodCfg);
    return {
      livre,
      score: result.score,
      reasons: result.reasons,
      explanation: result.explanation,
    };
  });

  // Stable deterministic ordering (score desc, then title)
  scored.sort(
    (a, b) =>
      b.score - a.score ||
      a.livre.titre.localeCompare(b.livre.titre, 'fr', {sensitivity: 'base'}),
  );

  // Stage 2b: Strict AND matching books (exact count for "Voir tous les résultats")
  const allMatches = scored.filter(({livre}) =>
    matchesQuizCriteriaStrict(livre, answers, moodCfg),
  );

  // Stage 3: Pick top `limit` (ranked by relevance, preferring strict matches first)
  const poolForTopPicks = allMatches.length > 0 ? allMatches : scored;
  const picked: QuizRecommendation[] = [];
  const usedIds = new Set<string>();
  const usedSeries = new Set<string>();
  const usedAuthors = new Set<string>();

  const pickFromPool = (pool: QuizRecommendation[]) => {
    // Pass 1: unique author AND unique series
    for (const item of pool) {
      if (picked.length >= limit) break;
      if (usedIds.has(item.livre.id)) continue;
      const serieKey = normalizeText(getBookExplicitSerie(item.livre) ?? '');
      const authorKey = normalizeText(formatPublicAuthor(item.livre.auteur));

      if (serieKey && usedSeries.has(serieKey)) continue;
      if (authorKey && usedAuthors.has(authorKey)) continue;

      picked.push(item);
      usedIds.add(item.livre.id);
      if (serieKey) usedSeries.add(serieKey);
      if (authorKey) usedAuthors.add(authorKey);
    }

    // Pass 2: unique series (if fewer than `limit` unique authors exist)
    if (picked.length < limit) {
      for (const item of pool) {
        if (picked.length >= limit) break;
        if (usedIds.has(item.livre.id)) continue;
        const serieKey = normalizeText(getBookExplicitSerie(item.livre) ?? '');
        if (serieKey && usedSeries.has(serieKey)) continue;
        picked.push(item);
        usedIds.add(item.livre.id);
        if (serieKey) usedSeries.add(serieKey);
      }
    }

    // Pass 3: fill remaining slots with best remaining books from pool
    if (picked.length < limit) {
      for (const item of pool) {
        if (picked.length >= limit) break;
        if (usedIds.has(item.livre.id)) continue;
        picked.push(item);
        usedIds.add(item.livre.id);
      }
    }
  };

  pickFromPool(poolForTopPicks);

  return {
    recommendations: picked,
    allMatches,
    totalMatching: allMatches.length,
  };
}

export function recommendQuizBooks(
  livres: Livre[],
  answers: QuizAnswers,
  limit = 6,
): QuizRecommendation[] {
  return evaluateQuizBooks(livres, answers, limit).recommendations;
}
