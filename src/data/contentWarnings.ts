/**
 * Canonical content-warning taxonomy & mapping table for Pick My Next Read.
 *
 * Architectural contract:
 * - `public/data/bibliotheque.json` is NEVER modified.
 * - Book detail pages continue to display each book's exact original warning
 *   labels (cleaned via parenthesis-aware comma splitting & apostrophe dedup).
 * - Catalogue exclusion filters, Quiz exclusion steps, and legacy `?exclure=`
 *   URLs operate on the 43 canonical parent themes defined below.
 * - Composite labels (e.g. "Mort / Deuil", "Abus sexuel sur mineur / Inceste")
 *   systematically activate ALL relevant canonical themes.
 */

export const CANONICAL_WARNING_THEMES = [
  'Viol et agressions sexuelles',
  'Abus sur mineur',
  'Violence physique',
  'Torture',
  'Meurtre et mort violente',
  'Mort',
  "Deuil et mort d'un proche",
  'Suicide et pensées suicidaires',
  'Automutilation',
  'Troubles alimentaires',
  'Maladie et handicap',
  'Santé mentale',
  'Violence domestique et conjugale',
  'Relation toxique et emprise',
  'Abandon et négligence parentale',
  'Enlèvement et captivité',
  'Esclavage et traite',
  'Guerre et conflits armés',
  'Génocide et persécution',
  'Racisme et discriminations',
  'Homophobie et transphobie',
  'Sexisme et misogynie',
  'Grossesse et fausse couche',
  'Avortement',
  'Alcool et addiction',
  'Drogues',
  'Sang et gore',
  'Mutilation',
  'Cannibalisme',
  'Cruauté animale',
  "Mort d'un animal",
  'Inceste',
  'Adultère et tromperie',
  'Chantage et manipulation',
  'Contenu sexuel explicite',
  'Langage cru',
  'Religion et sectes',
  'Expériences médicales',
  'Catastrophe et fin du monde',
  'Pandémie et maladie contagieuse',
  'Émétophobie et vomissements',
  'Occultisme, magie noire et horreur surnaturelle',
  'Phobies courantes',
] as const;

export type CanonicalWarningTheme = (typeof CANONICAL_WARNING_THEMES)[number];

/**
 * Normalizes warning strings for matching and deduplication:
 * strips accents, unifies typographic apostrophes (`’`, `‘`, `` ` ``) to `'`,
 * unifies ligatures (`œ` -> `oe`), lowercases, and collapses whitespace.
 */
export function normalizeWarningText(value: string): string {
  return value
    .replace(/[œŒ]/g, 'oe')
    .replace(/[æÆ]/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2019\u2018\u02BC`]/g, "'")
    .replace(/[\u2013\u2014]/g, '-')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const CANONICAL_BY_NORMALIZED = new Map<string, CanonicalWarningTheme>(
  CANONICAL_WARNING_THEMES.map((theme) => [normalizeWarningText(theme), theme]),
);

export function findCanonicalWarningTheme(
  value: string,
): CanonicalWarningTheme | undefined {
  return CANONICAL_BY_NORMALIZED.get(normalizeWarningText(value));
}

/**
 * Splits a raw comma-separated warning string without breaking commas inside
 * parentheses `( ... )`, trims each segment, collapses internal whitespace,
 * and deduplicates per-book using accent- and apostrophe-insensitive keys
 * while preserving the original French display label.
 */
export function splitContentWarningsRaw(raw?: string | null): string[] {
  if (!raw || !raw.trim()) return [];

  const segments: string[] = [];
  let current = '';
  let depth = 0;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === '(') {
      depth++;
      current += ch;
    } else if (ch === ')') {
      if (depth > 0) depth--;
      current += ch;
    } else if (ch === ',' && depth === 0) {
      segments.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current) segments.push(current);

  const seen = new Set<string>();
  const result: string[] = [];
  for (const segment of segments) {
    const cleaned = segment.trim().replace(/\s+/g, ' ');
    if (!cleaned) continue;
    const key = normalizeWarningText(cleaned);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
  }
  return result;
}

/**
 * Splits a composite label on `/` outside parentheses so every component of
 * e.g. `"Abus sexuel sur mineur / Inceste (passé)"` or `"Mort / Deuil"` is
 * evaluated independently and activates all relevant canonical themes.
 */
function splitSlashParts(normalized: string): string[] {
  const parts: string[] = [];
  let current = '';
  let depth = 0;
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (ch === '(') {
      depth++;
      current += ch;
    } else if (ch === ')') {
      if (depth > 0) depth--;
      current += ch;
    } else if (ch === '/' && depth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts.length > 0 ? parts : [normalized];
}

/**
 * Explicit exact-match overrides (keyed by `normalizeWarningText(label)`) for
 * arbitrated edge cases, false alarms, and nuanced labels.
 */
const EXACT_OVERRIDES: Record<string, CanonicalWarningTheme[]> = {
  // Arbitrage 5: explicit false alarms excluded from Viol et agressions sexuelles
  'pratiques sexuelles rudes et jeu de douleur consentis': [
    'Contenu sexuel explicite',
  ],
  'violences de genre (sans agression sexuelle)': ['Sexisme et misogynie'],

  // Arbitrage 2: unqualified generic terms (NEVER in Viol et agressions sexuelles)
  harcelement: ['Relation toxique et emprise'],
  'harcelement (mentionne)': ['Relation toxique et emprise'],
  'harcelement (passe)': ['Relation toxique et emprise'],
  coercition: ['Relation toxique et emprise'],
  abus: ['Relation toxique et emprise'],
  'abus (mentionne)': ['Relation toxique et emprise'],
  'abus (passe)': ['Relation toxique et emprise'],
  'abus (evocation)': ['Relation toxique et emprise'],
  'abus passe': ['Relation toxique et emprise'],
  'abus passe (evocations)': ['Relation toxique et emprise'],
  "souvenirs d'abus passes": ['Relation toxique et emprise'],
  agression: ['Violence physique'],
  agressions: ['Violence physique'],
  maltraitance: ['Violence domestique et conjugale'],
  'maltraitance (passe)': ['Violence domestique et conjugale'],
  'maltraitance (mentionnee)': ['Violence domestique et conjugale'],
  'maltraitance passee': ['Violence domestique et conjugale'],
  'maltraitances (passees et presentes)': ['Violence domestique et conjugale'],

  // Arbitrage 1: Mort tout court -> theme "Mort" strictly distinct from Deuil
  mort: ['Mort'],
  morts: ['Mort'],
  'mort (mention)': ['Mort'],
  'mort (mentionnee)': ['Mort'],
  'mort (hors champ)': ['Mort'],
  'mort hors champ': ['Mort'],
  'mort de personnages': ['Mort'],
  'mort de personnages majeurs': ['Mort'],
  "mort d'un personnage majeur": ['Mort'],
  'mort de personnages secondaires': ['Mort'],
  'mort de personnage': ['Mort'],
  "mort d'un personnage": ['Mort'],
  "mort d'un personnage secondaire": ['Mort'],
  "mort d'un personnage principal": ['Mort'],
  'mort de personnages principaux': ['Mort'],
  'mort de personnages importants': ['Mort'],
  'mort de nombreux personnages': ['Mort'],
  'mort de figurants': ['Mort'],
  'morts de personnages': ['Mort'],
  'morts majeures': ['Mort'],
  'morts hors champ': ['Mort'],
  'morts nombreuses': ['Mort'],
  'mort naturelle': ['Mort'],
  'mort subite': ['Mort'],
  'mort imminente': ['Mort'],
  'mort apparente': ['Mort'],
  'fausse mort': ['Mort'],
  'peur de la mort': ['Mort'],
  'themes lies a la mort': ['Mort'],
  'omnipresence de la mort': ['Mort'],
  'presence de la mort': ['Mort'],
  'experiences de mort imminente': ['Mort'],
  'angoisse de mort imminente': ['Mort', 'Santé mentale'],
  'premonitions de mort': ['Mort', 'Occultisme, magie noire et horreur surnaturelle'],
  'mort accidentelle': ['Mort', 'Catastrophe et fin du monde'],
  euthanasie: ['Mort', 'Maladie et handicap'],

  // Composite sexual/physical labels that would lose context if split blindly on `/`
  "tentative d'agression physique / sexuelle": [
    'Viol et agressions sexuelles',
    'Violence physique',
  ],

  // Explicit multi-theme edge labels from the catalog
  "mort (dont parents et enfants)": ['Mort', "Deuil et mort d'un proche"],
  "mort (dont parents et enfant)": ['Mort', "Deuil et mort d'un proche"],
  "mort (dont parent et enfant)": ['Mort', "Deuil et mort d'un proche"],
  "mort (dont enfants et proches)": ['Mort', "Deuil et mort d'un proche"],
  "mort (dont proches et enfants)": ['Mort', "Deuil et mort d'un proche"],
  "mort (dont deces parental)": ['Mort', "Deuil et mort d'un proche"],
  "mort (dont deces infantile et parental)": [
    'Mort',
    "Deuil et mort d'un proche",
  ],
  "mort (dont proche)": ['Mort', "Deuil et mort d'un proche"],
  "mort (dont proche et parents)": ['Mort', "Deuil et mort d'un proche"],
  "mort (parent, enfant / fratrie)": ['Mort', "Deuil et mort d'un proche"],
  "mort (proches, animaux, creatures)": [
    'Mort',
    "Deuil et mort d'un proche",
    "Mort d'un animal",
  ],
  'mort (humaine et animale)': ['Mort', "Mort d'un animal"],
  'mort de personnages majeurs et d\'enfants': [
    'Mort',
    "Deuil et mort d'un proche",
  ],
  'mort de compagnons': ['Mort', "Deuil et mort d'un proche"],
  'pensees suicidaires / souhait de mort': ['Suicide et pensées suicidaires'],
  'mort en couches (evocations)': [
    'Grossesse et fausse couche',
    "Deuil et mort d'un proche",
  ],
  'mort en couche': ['Grossesse et fausse couche', "Deuil et mort d'un proche"],
  'mort en couche (mentionnee)': [
    'Grossesse et fausse couche',
    "Deuil et mort d'un proche",
  ],
  'mort en couches / pendant la grossesse': [
    'Grossesse et fausse couche',
    "Deuil et mort d'un proche",
  ],
  'accouchement traumatique / mort en couches': [
    'Grossesse et fausse couche',
    "Deuil et mort d'un proche",
  ],
  "mort d'une femme enceinte (mentionnee)": [
    'Grossesse et fausse couche',
    'Mort',
  ],

  // Fragments created by unparenthesized French lists in 5 source entries (JSON untouched)
  'emotionnelles et morales': ['Relation toxique et emprise'],
  'emotionnel et physique': ['Relation toxique et emprise', 'Violence physique'],
  'psychologique et emotionnel': ['Relation toxique et emprise'],
  'psychologique et systemique': [
    'Relation toxique et emprise',
    'Racisme et discriminations',
  ],

  // Explicit single-case labels
  "consommation forcee d'excrements": [
    'Torture',
    'Émétophobie et vomissements',
  ],
  foeticide: [
    'Grossesse et fausse couche',
    'Meurtre et mort violente',
    'Avortement',
  ],
  'bandage des pieds': ['Torture', 'Mutilation', 'Sexisme et misogynie'],
  'piercing force (hors scene)': ['Violence physique', 'Torture'],
  'marquage corporel': ['Violence physique', 'Torture'],
  'alimentation forcee': ['Violence physique', 'Torture'],
  'privation forcee de nourriture': ['Catastrophe et fin du monde', 'Torture'],
  'privations alimentaires': ['Catastrophe et fin du monde'],
  'rapports sexuels douloureux': ['Contenu sexuel explicite'],
  'mariage d\'enfant': [
    'Abus sur mineur',
    'Sexisme et misogynie',
    'Relation toxique et emprise',
  ],
  'mariage infantile (mentionne)': [
    'Abus sur mineur',
    'Sexisme et misogynie',
    'Relation toxique et emprise',
  ],
  'mariage politique force': [
    'Sexisme et misogynie',
    'Relation toxique et emprise',
  ],
  'perte d\'ame / ombres': ['Occultisme, magie noire et horreur surnaturelle'],
  'profanation de tombes': ['Occultisme, magie noire et horreur surnaturelle'],
  ossements: [
    'Sang et gore',
    'Occultisme, magie noire et horreur surnaturelle',
  ],
  'transformation forcee': ['Occultisme, magie noire et horreur surnaturelle'],
  'langage validiste': ['Racisme et discriminations', 'Langage cru'],
  specisme: ['Racisme et discriminations'],
  'survie dans la rue': [
    'Catastrophe et fin du monde',
    'Racisme et discriminations',
  ],
  'survie en milieu hostile': ['Catastrophe et fin du monde'],
  'jeux d\'argent': ['Alcool et addiction'],
  'separation d\'un parent et d\'un nourrisson': [
    'Abandon et négligence parentale',
  ],
  'perte d\'un nourrisson': [
    "Deuil et mort d'un proche",
    'Grossesse et fausse couche',
  ],
  'menaces envers la famille': ['Violence physique', 'Chantage et manipulation'],
  // Generic publisher maturity disclaimer (2 books in catalog: not a specific trigger)
  'reserve a un public averti.': [],
};

const MAPPING_CACHE = new Map<string, CanonicalWarningTheme[]>();

function classifySingleSegment(
  seg: string,
  themes: Set<CanonicalWarningTheme>,
): void {
  const s = seg.trim();
  if (!s) return;

  // 1. Direct canonical theme match
  const direct = CANONICAL_BY_NORMALIZED.get(s);
  if (direct) {
    themes.add(direct);
    return;
  }

  // 2. Exact override on segment
  if (Object.prototype.hasOwnProperty.call(EXACT_OVERRIDES, s)) {
    for (const t of EXACT_OVERRIDES[s]) themes.add(t);
    return;
  }

  // Guard: explicit negation of sexual assault ("sans agression sexuelle", "non sexuel")
  const deniesSexualViolence =
    /sans agression sexuelle|sans viol|non sexuel/.test(s);
  // Guard: explicit consensual practices ("consentis", "consenti", "bdsm consenti")
  const isExplicitlyConsensualSex =
    /\bconsenti[es]?\b/.test(s) &&
    !/non[\s-]?consenti|sans consentement|douteux|dub[\s-]?con/.test(s);

  // =========================================================================
  // ARBITRAGE 6: Soumission chimique / droguage sans consentement / forcé / à l'insu
  // -> BOTH Viol et agressions sexuelles AND Drogues
  // =========================================================================
  if (
    /soumission chimique|droguage sans consentement|droguage force|droguage a l'insu|droguage a son insu|drogue[s]? administree[s]? a l'insu|drogue non consentie|boisson droguee|verre drogue|droguee a son insu|drogue a son insu|droguer sans consentement/.test(
      s,
    )
  ) {
    themes.add('Viol et agressions sexuelles');
    themes.add('Drogues');
  }

  // =========================================================================
  // ARBITRAGE 7: Prostitution / travail du sexe
  // =========================================================================
  const hasProstitutionTerm =
    /prostitu|maison[s]? close[s]?|bordel|travail du sexe|travailleuse[s]? du sexe|escort|courtisane|lupanar/.test(
      s,
    );
  const hasForcedSexualExploitation =
    /prostitution forcee|exploitation sexuelle|esclavage sexuel|esclave[s]? sexuel|traite sexuelle|trafic sexuel|vendue.*sex|proxenet|souteneur|prostitution contrainte|prostitution infantile|prostitution de mineur/.test(
      s,
    );
  if (hasForcedSexualExploitation) {
    themes.add('Viol et agressions sexuelles');
    themes.add('Esclavage et traite');
    if (/infantile|mineur|enfant/.test(s)) {
      themes.add('Abus sur mineur');
    }
  } else if (hasProstitutionTerm) {
    themes.add('Contenu sexuel explicite');
  }

  // =========================================================================
  // ARBITRAGE 8: Mariage forcé & mariage arrangé
  // -> BOTH Sexisme et misogynie AND Relation toxique et emprise
  // =========================================================================
  if (
    /mariage[s]? force|mariage[s]? arrange|mariage[s]? politique[s]? force|mariage contraint|fiancailles forcees|fiancailles arrangees|union forcee/.test(
      s,
    )
  ) {
    themes.add('Sexisme et misogynie');
    themes.add('Relation toxique et emprise');
  }

  // =========================================================================
  // ARBITRAGE 3 & 4: Viol et agressions sexuelles (principe de précaution)
  // =========================================================================
  if (!deniesSexualViolence && !isExplicitlyConsensualSex) {
    const isSexualViolence =
      /\bviol\b|\bviols\b|\bviole[es]?\b|\bvioler\b/.test(s) ||
      /agression[s]? sexuel|agression[s]? physique[s]?\s*(?:et|\/)\s*sexuel|abus sexuel|abus physique[s]?\s*(?:et|\/)\s*sexuel|harcelement sexuel|coercition sexuel|violence[s]? sexuel|violence[s]? conjugale[s]?.*sexuel|sevice[s]? sexuel|contrainte[s]? sexuel|contact[s]? sexuel[s]? sous contrainte|chantage sexuel|predation sexuel|predateur sexuel|atteinte[s]? sexuel|assaut[s]? sexuel|menace[s]? sexuel|traumatisme[s]? sexuel|crime[s]? sexuel|brutalite[s]? sexuel|domination sexuel.*non|soumission sexuel.*force|humiliation sexuel|orgasme force|accouplement biologiquement contraint/.test(
        s,
      ) ||
      /attouchement|pelotage|baiser[s]? force|baiser[s]? non consenti|geste[s]? deplace|geste[s]? non consenti|contact[s]? (?:physique[s]? )?non consenti|contact[s]? physique[s]? ambigu|avances? non desirees|avances? insistantes|avances? forcees|insistance sexuel|pression sexuel/.test(
        s,
      ) ||
      /consentement douteux|dub[\s-]?con|non[\s-]?con\b|non[\s-]?consentement|sans consentement|absence de consentement|contenu sexuel non consenti|rapport[s]? non consenti|relation[s]? non consentie|acte[s]? non consenti|sexe non consenti|relation[s]? sexuelle[s]? forcee|relations? forcees/.test(
        s,
      ) ||
      /pedophil|pedocriminal|grooming|detournement de mineur|voyeurisme|exhibitionnisme|revenge porn|diffusion.*intime|photo[s]? intime[s]?.*sans consentement|enregistrement.*intime|mutilation[s]? genitale|excision/.test(
        s,
      );

    if (isSexualViolence) {
      themes.add('Viol et agressions sexuelles');
    }
  }

  // =========================================================================
  // Abus sur mineur
  // =========================================================================
  if (
    /sur mineur|sur enfant|dans l'enfance|maltraitance infantile|maltraitance d'enfant|maltraitance envers (?:un |des |les )?enfant|abus infantile|abus envers (?:un |des |les )?enfant|violence[s]? envers (?:un |des |les )?enfant|violence[s]? sur enfant|violence[s]? infantiles|pedophil|pedocriminal|grooming|enfant[s]? maltraite|enfant[s]? battu|enfant[s]? exploite|enfant[s]? soldat|enfants?-soldats|travail des enfants|exploitation d'enfant|exploitation infantile|trafic d'enfant|enlevement d'enfant|infanticide|meurtre d'enfant|mort d'enfant|mort d'un enfant|mort accidentelle d'enfant|mort accidentelle d'un enfant|mort infantile|deces infantile|mort d'un mineur|blessure d'enfant|torture d'enfant|sacrifice d'enfant|sacrifice infantile|detournement de mineur|mariage d'enfant|mariage infantile|mineur[es]?.*adulte|ecart d'age.*mineur|relation.*mineur/.test(
      s,
    )
  ) {
    themes.add('Abus sur mineur');
  }

  // =========================================================================
  // Inceste
  // =========================================================================
  if (/incest|relation.*frere.*soeur|relation.*consanguin|consanguinite/.test(s)) {
    themes.add('Inceste');
  }

  // =========================================================================
  // Torture
  // =========================================================================
  if (
    /tortur|sevice[s]?|supplice|flagellation|fouettage|coup[s]? de fouet|ecorchement|brulure[s]? infligee|interrogatoire[s]? violent|interrogatoire[s]? brutal|waterboarding|noyade simulee|electrocution|arrachage|ongles arraches|marquage au fer|chatiment[s]? corporel|punition[s]? corporelle|empalement/.test(
      s,
    )
  ) {
    themes.add('Torture');
  }

  // =========================================================================
  // Mutilation
  // =========================================================================
  if (
    /mutilation|amputation|demembrement|decapitation|enucl|crever.*oeil|yeux creves|arrachage|langue coupee|doigt[s]? coupe|main[s]? coupee|membre[s]? coupe|membre[s]? tranche|eviceration|evisceration|defiguration|scarification.*forcee|castration|excision|corps mutile|cadavre[s]? mutile/.test(
      s,
    )
  ) {
    themes.add('Mutilation');
  }

  // =========================================================================
  // Cannibalisme
  // =========================================================================
  if (
    /cannibalisme|anthropophag|chair humaine|manger.*humain|devorer.*humain/.test(
      s,
    )
  ) {
    themes.add('Cannibalisme');
  }

  // =========================================================================
  // Sang et gore
  // =========================================================================
  if (
    /\bsang\b|sanglant|gore|hemorragie|bain de sang|effusion de sang|boucherie|carnage|visceres|entrailles|tripes|evisceration|depecage|corps en decomposition|cadavre|charogne|necrophil|body horror|horreur corporelle|horreur graphique|violence graphique|description[s]? graphique|blessure[s]? graphique|blessure[s]? grave|plaie[s]?|saignement|vampirisme|buveur de sang|morsure.*sang|gangrene|empalement/.test(
      s,
    )
  ) {
    themes.add('Sang et gore');
  }

  // =========================================================================
  // Mort d'un animal & Cruauté animale (checked BEFORE generic Mort!)
  // =========================================================================
  const isAnimalDeath =
    /mort[s]? animale|mort d'un animal|mort d'animaux|mort de l'animal|mort.*animal|animal.*mort|mort du chien|mort du chat|mort du cheval|mort d'un chien|mort d'un chat|mort d'un cheval|mort d'un familier|animal tue|animaux tues|euthanasie.*animal|perte d'un animal|deces d'un animal|sacrifice.*animal|abattage.*animal|mise a mort d'animaux/.test(
      s,
    );
  if (isAnimalDeath) {
    themes.add("Mort d'un animal");
  }
  if (
    /cruaute.*(?:animal|animaux)|maltraitance.*(?:animal|animaux)|violence.*(?:animal|animaux)|torture.*(?:animal|animaux)|souffrance.*(?:animal|animaux)|abus.*(?:animal|animaux)|combat[s]? d'animaux|chasse.*(?:animal|animaux)|chasse aux|braconnage|experimentation.*(?:animal|animaux)|blessure[s]?.*(?:animal|animaux)|animal blesse|animaux maltraites|sacrifice.*(?:animal|animaux)|abattage.*(?:animal|animaux)|attaque[s]?.*(?:animal|animaux)|consommation d'un animal|consommation d'animaux/.test(
      s,
    )
  ) {
    themes.add('Cruauté animale');
  }

  // =========================================================================
  // Meurtre et mort violente
  // =========================================================================
  if (
    /meurtre|assassinat|homicide|tuerie|massacre|boucherie|carnage|execution|mise[s]? a mort|peine de mort|condamnation a mort|pendaison|decapitation|guillotine|bucher|brule[es]? vif|bruler vif|immolation|noyade|etouffement|strangulation|etranglement|asphyxie|empoisonnement|poison|gaz toxique|infanticide|parricide|matricide|patricide|fratricide|regicide|feminicide|femicide|mort[s]? violente|mort[s]? brutale|mort[s]? sanglante|mort[s]? tragique|mort[s]? atroce|mort[s]? graphique|mort[s]? sur scene|mort[s]? en scene|mort[s]? au combat|mort[s]? par|mort[s]? de masse|mort[s]? massives|morts? de civils|combats? a mort|epreuve[s]? mortelle|menace[s]? mortelle|empalement|tueur en serie|serial killer|tueur a gages|crime[s]?|criminel|fusillade|attentat|terrorisme|lynchage|lapidation|sacrifice[s]? humain|sacrifice[s]? rituel|sacrifice[s]? de sang|sacrifice[s]? d'enfant|sacrifice[s]? infantile|^sacrifices?$|mort d'enfant|mort d'un enfant|abattage|coup de poignard|poignarde|egorgement|egorge|ecrasement|chute mortelle|accident mortel|overdose mortelle/.test(
      s,
    ) &&
    !isAnimalDeath
  ) {
    themes.add('Meurtre et mort violente');
  }

  // =========================================================================
  // Deuil et mort d'un proche vs Mort tout court (ARBITRAGE 1)
  // =========================================================================
  const isGriefOrLovedOneDeath =
    /\bdeuil\b|endeuill|funerailles|enterrement|obseques|veuvage|veuf|veuve|orphelin|perte d'un proche|perte d'un etre cher|perte d'un parent|perte d'un enfant|perte d'un nourrisson|perte d'un ami|perte de la mere|perte du pere|perte familiale|perte d'un frere|perte d'une soeur|mort d'un proche|mort de proches|mort d'un etre cher|mort d'un parent|mort de parents|mort des parents|mort de la mere|mort du pere|mort d'une mere|mort d'un pere|mort d'un enfant|mort de l'enfant|mort d'un bebe|mort d'un nourrisson|mort accidentelle d'enfant|mort accidentelle d'un enfant|mort infantile|deces infantile|mort d'un frere|mort d'une soeur|mort d'un jumeau|mort d'une jumelle|mort d'un ami|mort d'une amie|mort d'un meilleur ami|mort du meilleur ami|mort d'un compagnon|mort d'une compagne|mort du conjoint|mort de la conjointe|mort d'un epoux|mort d'une epouse|mort du mari|mort de la femme|mort d'un amant|mort d'un amour|mort d'un partenaire|mort d'un mentor|mort d'un grand-parent|mort de la grand-mere|mort du grand-pere|mort dans la famille|mort familiale|mort de la famille|mort de membres de la famille|mort d'un membre de la famille|mort et disparition d'un parent|disparition de parents|deces d'un proche|deces d'un parent|deces de la mere|deces du pere|deces d'un enfant|deces d'un ami|deces familial|parricide|matricide|patricide|fratricide/.test(
      s,
    );

  if (isGriefOrLovedOneDeath) {
    themes.add("Deuil et mort d'un proche");
  }

  // Standalone "mort" (not animal death, grief-only, childbirth death, violent death, or threats/danger of death)
  const isChildbirthDeath = /mort en couche|deces.*accouchement|mort.*accouchement/.test(s);
  const isThreatOrDangerOfDeath = /menace[s]? de mort|danger de mort|souhait de mort/.test(s);
  if (
    (/\bmort[s]?\b|\bdeces\b|\btrepas\b|\bmourir\b|\bmourant|sacrifice de soi|^sacrifices?$/.test(
      s,
    )) &&
    !isGriefOrLovedOneDeath &&
    !isAnimalDeath &&
    !isChildbirthDeath &&
    !isThreatOrDangerOfDeath &&
    !/suicid/.test(s) &&
    !themes.has('Meurtre et mort violente') &&
    !/mort[\s-]?vivant|morts?[\s-]?vivants?|fausse couche|mort[\s-]?ne/.test(s)
  ) {
    themes.add('Mort');
  }

  // =========================================================================
  // Suicide et pensées suicidaires
  // =========================================================================
  if (
    /suicid|ideation[s]? suicidaire|pensee[s]? suicidaire|envie[s]? de mourir|envie[s]? d'en finir|tentative[s]? de suicide|mettre fin a ses jours|se donner la mort|souhait de mort|auto[\s-]?destruction.*mort/.test(
      s,
    )
  ) {
    themes.add('Suicide et pensées suicidaires');
  }

  // =========================================================================
  // Automutilation
  // =========================================================================
  if (
    /automutilation|auto[\s-]?mutilation|scarification|self[\s-]?harm|se blesser|se couper|se faire du mal|auto[\s-]?flagellation|mutilation volontaire|auto[\s-]?destruction|comportement[s]? autodestructeur|trichotillomanie/.test(
      s,
    )
  ) {
    themes.add('Automutilation');
  }

  // =========================================================================
  // ARBITRAGE 9: Troubles alimentaires (strictly medical: anorexie, boulimie, TCA)
  // =========================================================================
  if (
    /trouble[s]? alimentaire|trouble[s]? du comportement alimentaire|\btca\b|anorex|boulimi|orthorex|hyperphagi|restriction alimentaire.*trouble|privation alimentaire.*trouble|sous[\s-]?alimentation.*trouble|vomissement[s]? provoque|purge alimentaire|dysmorphophobie.*alimentaire|rapport difficile a la nourriture|rapport trouble a la nourriture|refus de s'alimenter/.test(
      s,
    )
  ) {
    themes.add('Troubles alimentaires');
  }

  // =========================================================================
  // Émétophobie et vomissements (validated canonical theme)
  // =========================================================================
  if (/emetophob|vomiss|nausee|haut[s]?[\s-]?le[\s-]?coeur|regurgit/.test(s)) {
    themes.add('Émétophobie et vomissements');
  }

  // =========================================================================
  // Pandémie et maladie contagieuse
  // =========================================================================
  if (
    /pandemi|epidemi|peste|contagion|contagieu|maladie contagieuse|virus|fleau|quarantaine|contamination|infection mortelle|fievre mortelle|fleau sanitaire/.test(
      s,
    )
  ) {
    themes.add('Pandémie et maladie contagieuse');
  }

  // =========================================================================
  // Maladie et handicap
  // =========================================================================
  if (
    /maladie|handicap|cancer|chronique|malade|phase terminale|soins palliatifs|hospitalis|hopital|coma|amnesie|perte de memoire|perte \/ alteration de memoire|alteration de memoire|declin cognitif|demence|alzheimer|epilepsi|crise[s]? d'epilepsie|cecite|aveugle|surdite|sourd|mutisme|muet|paralysi|fauteuil roulant|invalidite|infirmite|douleur chronique|fatigue chronique|infertilite|sterilite|blessure[s]? grave|fracture[s]?|convalescence|chirurgi|operation medicale|acte[s]? medic|soin[s]? medic|traitement[s]? medic|medical|soin[s]? intensif|allergie grave|crise cardiaque|avc|asthme|diabete|lepre|tuberculose|degenerescence|vieillissement accelere|corps affaibli|affaiblissement physique|malformation|cicatrice|gangrene|deshydratation|evanouissement/.test(
      s,
    ) &&
    !/maladie contagieuse|maladie mentale|maladie psychique|experience[s]? medicale|experimentation medicale/.test(
      s,
    )
  ) {
    themes.add('Maladie et handicap');
  }

  // =========================================================================
  // Expériences médicales
  // =========================================================================
  if (
    /experience[s]? medicale|experimentation|cobaye|vivisection|laboratoire|test[s]? sur humain|manipulation[s]? genetique|modification[s]? corporelle.*forcee|torture medicale|abus medical|trauma medical|horreur medicale|chirurgie forcee|prelevement d'organe|trafic d'organe|clonage|eugenisme|sterilisation forcee|lobotomi|internement abusif|asile|hopital psychiatrique|medication forcee|sedation forcee/.test(
      s,
    )
  ) {
    themes.add('Expériences médicales');
  }

  // =========================================================================
  // Santé mentale
  // =========================================================================
  if (
    /sante mentale|depression|depressif|anxiete|angoisse|panique|crise[s]? de panique|crise[s]? d'angoisse|attaque[s]? de panique|tspt|ptsd|stress post[\s-]?traumatique|traumatisme|trauma|flashback|pensee[s]? intrusive|trouble[s]? mental|trouble[s]? psychique|trouble[s]? psychologique|maladie mentale|maladie psychique|psychose|psychotique|schizophren|bipolair|toc\b|trouble[s]? obsessionnel|trichotillomanie|dissociation|depersonnalisation|derealisation|hallucination|delire|paranoi|folie|perte de raison|detresse psychologique|detresse emotionnelle|tension psychologique|ambiance oppressante|souffrance psychologique|souffrance mentale|^souffrance$|desespoir|rage\b|effondrement psychologique|burn[\s-]?out|epuisement mental|epuisement emotionnel|culpabilite|haine de soi|devalorisation|manque d'estime de soi|estime de soi|dysmorphophobie|dysphorie|image corporelle|complexe[s]? physique|insomnie|cauchemar|terreurs nocturnes|syndrome de stockholm|syndrome de l'imposteur|isolement|solitude extreme|solitude profonde|mutisme selectif|neurodivergen|autisme|tdah|phobie sociale|agoraphobie|asile|hopital psychiatrique|internement|therapie|psychiatri|perte de reperes identitaires|questionnements identitaires|declin cognitif|perte \/ alteration de memoire|comportement[s]? autodestructeur/.test(
      s,
    )
  ) {
    themes.add('Santé mentale');
  }

  // =========================================================================
  // Violence domestique et conjugale
  // =========================================================================
  if (
    /violence[s]? domestique|violence[s]? conjugale|violence[s]? familiale|violence[s]? intrafamiliale|violence[s]? parentale|abus domestique|abus physique et domestique|abus conjugal|abus conjugaux|abus familial|abus familiaux|abus parental|abus parentaux|abus maternel|maltraitance familiale|maltraitance parentale|maltraitance conjugale|maltraitance domestique|maltraitance physique|dynamiques familiales abusives|mariage abusif|parent[s]? abusif|parent[s]? violent|pere abusif|pere violent|mere abusive|mere violente|mari abusif|mari violent|conjoint abusif|conjoint violent|partenaire abusif|partenaire violent|famille abusive|famille violente|foyer abusif|foyer violent|coups.*parent|coups.*pere|coups.*mari|femme battue|enfant battu|menaces familiales/.test(
      s,
    )
  ) {
    themes.add('Violence domestique et conjugale');
  }

  // =========================================================================
  // Abandon et négligence parentale
  // =========================================================================
  if (
    /abandon|negligence|parent[s]? absent|parent[s]? negligent|parent[s]? defaillant|parent[s]? toxique|pere absent|mere absente|rejet parental|rejet familial|rejet par la famille|separation familiale|eloignement familial|fugue|desherit|banni.*famille|chasse.*famille|placement en foyer|famille d'accueil|orphelinat|enfance difficile|enfance malheureuse|enfance traumatique|parentification/.test(
      s,
    )
  ) {
    themes.add('Abandon et négligence parentale');
  }

  // =========================================================================
  // Chantage et manipulation
  // =========================================================================
  if (
    /chantage|manipulation|manipulateur|manipulatrice|extorsion|mensonge[s]?|trahison|duperie|tromperie politique|complot|conspiration|intrigue[s]? politique|espionnage|propagande|lavage de cerveau|endoctrinement|conditionnement|controle mental|hypnose|subjugation mentale|effacement de memoire|vol de memoire|memoire effacee|memoire manipulee|abus de pouvoir|corruption|dette[s]?|arnaque|escroquerie|diffamation|rumeur|calomnie|fausse accusation|erreur judiciaire|injustice/.test(
      s,
    )
  ) {
    themes.add('Chantage et manipulation');
  }

  // =========================================================================
  // Relation toxique et emprise
  // =========================================================================
  if (
    /relation[s]? toxique|relation[s]? abusive|relation[s]? familiale[s]? toxique|relation[s]? familiale[s]? difficile|conflit[s]? familiaux|dysfonctionnement familial|dynamiques familiales abusives|abus maternel|tuteur controlant|environnement academique toxique|environnement de travail toxique|emprise|gaslighting|gazlighting|abus psychologique|abus emotionnel|abus mental|abus verbal|abus physique et emotionnel|abus physique et psychologique|abus physique et verbal|violence[s]? psychologique|violence[s]? emotionnelle|violence[s]? morale|violence[s]? verbale|maltraitance psychologique|maltraitance emotionnelle|maltraitance morale|harcelement|cyberharcelement|intimidation|bullying|stalking|traque|obsession|possessivite|ex-partenaire possessif|jalousie maladive|jalousie excessive|jalousie toxique|dependance affective|co[\s-]?dependance|codependance|dynamique[s]? toxique|dynamique[s]? de pouvoir|dynamique[s]? de domination|rapport[s]? de domination|rapport[s]? de force abusif|desequilibre de pouvoir|rapport[s]? de pouvoir|domination|soumission|lien force|perte d'autonomie|coercition|controle|isolement|humiliation|degradation|blame de la victime|victim-blaming|comportement predateur|rabaissement|denigrement|mepris|cruaute psychologique|cruaute mentale|cruaute emotionnelle|pression familiale|pression sociale|pression academique|pression scolaire|famille toxique|ami[es]? toxique|amitie toxique|amour toxique|romance sombre|dark romance|amour obsessionnel|comportement[s]? toxique|comportement[s]? abusif|comportement[s]? possessif|comportement[s]? controle|syndrome de stockholm|rejet social|ostracisme|exclusion sociale|mise au ban|ecart d'age|age gap|mentor.*eleve|professeur.*eleve|professeur-etudiante|rivalite/.test(
      s,
    ) &&
    !/harcelement sexuel|soumission chimique/.test(s)
  ) {
    themes.add('Relation toxique et emprise');
  }

  // =========================================================================
  // Adultère et tromperie
  // =========================================================================
  if (
    /adultere|infidelite|tromperie conjugale|tromperie amoureuse|tromperie sentimentale|\btromperie\b|liaison extraconjugale|relation extraconjugale|trahison amoureuse|trahison sentimentale|coeur brise|rupture douloureuse|divorce|triangle amoureux/.test(
      s,
    )
  ) {
    themes.add('Adultère et tromperie');
  }

  // =========================================================================
  // Enlèvement et captivité
  // =========================================================================
  if (
    /enlevement|kidnapping|rapt|captivite|captif|captive|emprisonnement|prison|cellule|geole|detention|sequestration|enfermement|confinement|contention|otage|prise d'otage|incarcera|bagne|camp de prisonniers|reclusion|isolement cellulaire|privation de liberte|assignation a residence|evasion|traque|chasse a l'homme|disparition/.test(
      s,
    )
  ) {
    themes.add('Enlèvement et captivité');
  }

  // =========================================================================
  // Esclavage et traite
  // =========================================================================
  if (
    /esclavage|esclave|servitude|asservissement|\btraite\b|traite humaine|traite d'etres humains|traite des etres humains|trafic humain|trafic d'etres humains|trafic d'enfant|travail force|travaux forces|exploitation|serf|servage|vente d'humains|marche aux esclaves|collier d'asservissement|soumission forcee|subjugation/.test(
      s,
    )
  ) {
    themes.add('Esclavage et traite');
  }

  // =========================================================================
  // Guerre et conflits armés
  // =========================================================================
  if (
    /guerre|conflit|bataille|combat[s]?|affrontement|siege|invasion|occupation militaire|conscription forcee|militar|soldat|armee|revolution|rebellion|insurrection|guerre civile|coup d'etat|emeute|bombardement|arme[s]? a feu|fusillade|violence armee|duel|tournoi mortel|jeux mortels|arene|gladiateur|piraterie|pillage|raid|conquete|imperialisme|colonialisme|colonisation|nationalisme/.test(
      s,
    ) &&
    !/conflit[s]? familiaux/.test(s)
  ) {
    themes.add('Guerre et conflits armés');
  }

  // =========================================================================
  // Génocide et persécution
  // =========================================================================
  if (
    /genocide|persecution|extermination|epuration|nettoyage ethnique|massacre.*population|camp de concentration|camps? d'internement|deportation|deplacement force|\bexil\b|chasse aux sorcieres|inquisition|pogrom|holocauste|shoah|extinction|eradication|oppression systemique|regime totalitaire|totalitarisme|dictature|fascisme|nazisme|autoritarisme|tyrannie|repressions? politique|police politique|brutalite policiere|violences? policieres?/.test(
      s,
    )
  ) {
    themes.add('Génocide et persécution');
  }

  // =========================================================================
  // Racisme et discriminations (includes grossophobie per Arbitrage 9)
  // =========================================================================
  if (
    /racisme|raciste|xenophobie|xenophobe|antisemitisme|islamophobie|discrimination|prejuge|segregation|apartheid|classisme|elitisme|inegalite[s]? sociale|pauvrete|precarite|misere|sans[\s-]?abri|sdf|validisme|validiste|capacitisme|grossophobie|body[\s-]?shaming|fatphobie|agisme|colorisme|esclavagisme|especisme|specisme|haine.*minorite|intolerance|stigmatisation|marginalisation|oppression|castes?|systeme de castes/.test(
      s,
    )
  ) {
    themes.add('Racisme et discriminations');
  }

  // =========================================================================
  // Homophobie et transphobie
  // =========================================================================
  if (
    /homophob|transphob|biphob|queerphob|lesbophob|lgbt|coming[\s-]?out force|outing|megenrage|deadnaming|therapie de conversion|rejet.*orientation|discrimination.*lgbt|discrimination.*orientation|discrimination.*genre|dysphorie de genre|intolerance.*queer/.test(
      s,
    )
  ) {
    themes.add('Homophobie et transphobie');
  }

  // =========================================================================
  // Sexisme et misogynie
  // =========================================================================
  if (
    /sexism|misogyni|patriarcat|patriarcal|machism|violence[s]? de genre|violence[s]? faites aux femmes|condition feminine|oppression des femmes|slut[\s-]?shaming|objectification|objectivation|chosification|harcelement de rue|feminicide|femicide|inegalite[s]? homme[\s-]?femme|droits des femmes|controle du corps|grossesse forcee|maternite forcee/.test(
      s,
    )
  ) {
    themes.add('Sexisme et misogynie');
  }

  // =========================================================================
  // Grossesse et fausse couche
  // =========================================================================
  if (
    /grossesse|enceinte|fausse couche|accouchement|naissance difficile|mort[\s-]?ne|mortinaissance|deces.*accouchement|mort en couche|mort.*accouchement|complication[s]? de grossesse|grossesse non desiree|grossesse forcee|infertilite|sterilite|maternite difficile|depression post[\s-]?partum|post[\s-]?partum|perte d'un bebe|perte de grossesse/.test(
      s,
    )
  ) {
    themes.add('Grossesse et fausse couche');
  }

  // =========================================================================
  // Avortement
  // =========================================================================
  if (/avortement|ivg|interruption.*grossesse|avorter/.test(s)) {
    themes.add('Avortement');
  }

  // =========================================================================
  // Alcool et addiction
  // =========================================================================
  if (
    /alcool|ivresse|ebriete|beuverie|boisson alcoolisee|addiction|dependance|toxicomanie|sevrage|rechute|tabagisme|tabac|cigarette|jeu[x]? d'argent|addiction au jeu|pari[s]?/.test(
      s,
    )
  ) {
    themes.add('Alcool et addiction');
  }

  // =========================================================================
  // Drogues
  // =========================================================================
  if (
    /drogue|droguage|stupefiant|narcotique|opium|opioide|cocaine|heroine|cannabis|overdose|surdose|substance[s]? illicite|substance[s]? addictive|potion[s]? addictive|elixir.*addictif|trafic de drogue|dealer|consommation de substances|abus de substances|dependance.*substance|medicament.*abus|medication forcee|sedation|sedatif|somnifere|narcotise|droguee|droguer/.test(
      s,
    )
  ) {
    themes.add('Drogues');
  }

  // =========================================================================
  // Contenu sexuel explicite
  // =========================================================================
  if (
    /contenu sexuel|contenu a caractere sexuel|scene[s]? a caractere sexuel|scene[s]? sexuelle|scene[s]? explicite|scene[s]? intime|scene[s]? de sexe|references? sexuelle|sexe explicite|sexualite explicite|erotisme|erotique|spicy|smut|bdsm|bondage|omegaverse|pratique[s]? sexuelle|fetichisme|kink|nudite|explicite|sensualite|tension sexuelle|scenes? charnelles?|scenes? d'amour|polyamorie|trouple|harem|menage a trois|orgie|bordel|maison[s]? close[s]?|prostitution(?!.*force)|travail du sexe|sexe|sexualite/.test(
      s,
    ) &&
    !/agression sexuel|agression physique.*sexuel|abus sexuel|abus physique.*sexuel|violence[s]? sexuel|harcelement sexuel|coercition sexuel|exploitation sexuel|esclavage sexuel|traite sexuel|crime[s]? sexuel|traumatisme[s]? sexuel|sevice[s]? sexuel|predation sexuel|predateur sexuel|chantage sexuel|contrainte[s]? sexuel|contact[s]? sexuel[s]? sous contrainte|humiliation sexuel|non consenti|sans consentement|douteux|dub[\s-]?con|orgasme force/.test(
      s,
    )
  ) {
    themes.add('Contenu sexuel explicite');
  }

  // =========================================================================
  // Langage cru
  // =========================================================================
  if (
    /langage cru|langage vulgaire|langage grossier|langage familier|gros mots|jurons|insultes|injures|vulgarite|blaspheme|propos grossiers|propos vulgaires|profanite/.test(
      s,
    )
  ) {
    themes.add('Langage cru');
  }

  // =========================================================================
  // Religion et sectes
  // =========================================================================
  if (
    /religion|religieu|secte|sectaire|culte|fanatisme|extremisme|integrisme|fondamentalisme|dogme|eglise|clerge|pretre|inquisition|heresi|blaspheme|exorcisme|sacrifice.*dieu|dieu[x]? cruel|theocratie|endoctrinement religieux|abus religieux|trauma religieux|culpabilite religieuse|persecution religieuse|guerre de religion|croisade|apostat|superstition/.test(
      s,
    )
  ) {
    themes.add('Religion et sectes');
  }

  // =========================================================================
  // Catastrophe et fin du monde (includes Famine per Arbitrage 9)
  // =========================================================================
  if (
    /catastrophe|fin du monde|apocalypse|post[\s-]?apocalyptique|effondrement|dystopi|incendie|(?<!armes? a )\bfeu\b|flammes|brulure|inondation|tsunami|seisme|tremblement de terre|tempete|ouragan|naufrage|explosion|eruption|volcan|accident|crash|crash d'avion|accident de voiture|accident de la route|famine|faim|penurie|privation de nourriture|privations alimentaires|sous[\s-]?alimentation|malnutrition|deshydratation|secheresse|crise ecologique|changement climatique|pollution|destruction|ruine|desastre|hiver mortel|froid extreme|hypothermie|survie extreme/.test(
      s,
    )
  ) {
    themes.add('Catastrophe et fin du monde');
  }

  // =========================================================================
  // Occultisme, magie noire et horreur surnaturelle (validated canonical theme)
  // =========================================================================
  if (
    /occult|magie noire|magie de sang|magie interdite|magie sombre|magie mortelle|sorcellerie|necromanci|demon|diable|satan|enfer|possession|exorcisme|malediction|maudit|fantome|spectre|esprit[s]? malefique|hantise|maison hantee|paranormal|surnaturel|horreur|epouvante|effroi|angoissant|macabre|gothique|monstre|creature[s]? effrayante|creature[s]? monstrueuse|cauchemar|rituel[s]? sombre|rituel[s]? sanglant|rituel[s]? occulte|rituel[s]? de sang|pacte.*demon|pacte.*sang|pacte.*sombre|mort[\s-]?vivant|zombie|vampire|loup[\s-]?garou|metamorphose douloureuse|transformation corporelle|parasite|corruption magique|folklore sombre|entite[s]?|abysses|tenebres|ombre[s]? malefique/.test(
      s,
    )
  ) {
    themes.add('Occultisme, magie noire et horreur surnaturelle');
  }

  // =========================================================================
  // ARBITRAGE 10: Phobies courantes (strictly real phobias & phobia triggers)
  // =========================================================================
  const hasFireNotGun =
    (/incendie|\bflammes?\b|pyrophob|mort par le feu|blessures? par le feu|lie au feu|execution par le feu|feu \/|\/ feu|^feu$/.test(
      s,
    ) ||
      (/\bfeu\b/.test(s) && !/arme[s]? a feu/.test(s)));

  if (
    /\bphobie[s]?\b|\barachnophob|\bclaustrophob|\bthalassophob|\baquaphob|\bacrophob|\bnyctophob|\btrypophob|\bhematophob|\bhemophob|\bophidiophob|\bhaphephob|\btrypanophob|\bpyrophob|\bagoraphob|\bentomophob|\bthanatophob|\bmysophob/.test(
      s,
    ) ||
    /\baraignee[s]?\b|\bserpent[s]?\b|\binsecte[s]?\b|\basticot[s]?\b|\bcafard[s]?\b|\bscorpion[s]?\b|\bguepe[s]?\b|\babeille[s]?\b|\brats?\b|\bsouris\b|\brongeur[s]?\b|\bchauve[\s-]?souris\b|\bparasite[s]?\b|\bmoisissure[s]?\b/.test(
      s,
    ) ||
    /\baiguille[s]?\b|\bseringue[s]?\b|\bpiqure[s]?\b|\binjection[s]?\b|\bprise de sang\b|\bprelevement[s]? de sang\b/.test(
      s,
    ) ||
    /\benfermement\b|\bespace[s]? clos\b|\bespace[s]? confine|\benterre[es]? vivant|\bensevelissement\b|\bconfinement\b/.test(
      s,
    ) ||
    /\bnoyade\b|\bsubmersion\b|\bocean profond\b|\beau profonde\b|\bvertige\b|\bhauteur[s]?\b|\bobscurite\b|\bnoir complet\b|\bclown[s]?\b|\bpoupee[s]?\b|\bmarionnette[s]?\b|\bdentiste\b|\betouffement\b|\basphyxie\b|\bmanque d'air\b/.test(
      s,
    ) ||
    hasFireNotGun
  ) {
    themes.add('Phobies courantes');
  }

  // =========================================================================
  // Violence physique (general violence, assaults, fights, brutality, weapons)
  // =========================================================================
  const sForPhysical = s
    .replace(/agression[s]? sexuelle[s]?/g, '')
    .replace(/violence[s]? sexuelle[s]?/g, '')
    .replace(/violence[s]? psychologique[s]?/g, '')
    .replace(/violence[s]? emotionnelle[s]?/g, '')
    .replace(/violence[s]? morale[s]?/g, '')
    .replace(/violence[s]? verbale[s]?/g, '')
    .replace(/violence[s]? domestique[s]?/g, '')
    .replace(/violence[s]? conjugale[s]?/g, '')
    .replace(/violence[s]? familiale[s]?/g, '')
    .replace(/violence[s]? intrafamiliale[s]?/g, '')
    .replace(/violence[s]? parentale[s]?/g, '')
    .replace(/violence[s]? de genre/g, '')
    .replace(/violence[s]? envers (?:les |des |un )?animaux/g, '')
    .replace(/cruaute(?:s)? (?:psychologique|mentale|emotionnelle|animale)/g, '')
    .replace(/cruaute et mort animale[s]?/g, '');

  if (
    /violence|violent|agression|abus physique|physique|bagarre|rixe|coups?\b|coup de|frappe|battu|passage a tabac|brutalite|brutal|cruaute|blessure|fracture[s]?|douleur physique|souffrance physique|morsure[s]?|arme[s]?|epee|couteau|poignard|fleche|combat|lutte|affrontement|attaque|embuscade|assaut|braquage|vol avec violence|gangs?|criminalite|violation de domicile|danger de mort|menace[s]? de mort|menace[s]? mortelle|menace[s]? physique|^menaces?$|tentative de meurtre|tentative d'assassinat|tentative d'empoisonnement|epreuve[s]? mortelle|chasse|traque|poursuite|danger|peril|action intense|scene[s]? d'action|scene[s]? violente|vendetta|vengeance|represailles|chatiment[s]? corporel|punition[s]? corporelle|punition physique|fouet|gifle|etrangle|bousculade/.test(
      sForPhysical,
    ) &&
    !/contact[s]? physique[s]? (?:non consenti|sans consentement|ambigu)|complexe[s]? physique|affaiblissement physique/.test(
      s,
    )
  ) {
    themes.add('Violence physique');
  }
}

/**
 * Maps any raw or canonical warning label to all matching canonical themes
 * (always deduplicated and ordered according to CANONICAL_WARNING_THEMES).
 */
export function mapWarningLabelToCanonicalThemes(
  label: string,
): CanonicalWarningTheme[] {
  const normalized = normalizeWarningText(label);
  if (!normalized) return [];

  const cached = MAPPING_CACHE.get(normalized);
  if (cached) return cached;

  const themes = new Set<CanonicalWarningTheme>();

  // 1. Direct canonical match
  const direct = CANONICAL_BY_NORMALIZED.get(normalized);
  if (direct) {
    themes.add(direct);
  } else if (Object.prototype.hasOwnProperty.call(EXACT_OVERRIDES, normalized)) {
    // 2. Full-label exact override (handles false alarms & arbitrated labels)
    for (const t of EXACT_OVERRIDES[normalized]) themes.add(t);
  } else {
    // 3. Split composite labels on `/` outside parentheses and classify every part
    const parts = splitSlashParts(normalized);
    for (const part of parts) {
      classifySingleSegment(part, themes);
    }
    // If the slash connects adjectives sharing a noun (e.g. "Agression physique / sexuelle"),
    // also evaluate the full normalized string when no override short-circuited it.
    if (parts.length > 1 && /\/\s*sexuel/.test(normalized)) {
      classifySingleSegment(normalized, themes);
    }
  }

  const ordered = CANONICAL_WARNING_THEMES.filter((t) => themes.has(t));
  MAPPING_CACHE.set(normalized, ordered);
  return ordered;
}

/**
 * Extracts the unique set of canonical warning themes triggered by a book's
 * raw `infosComplementaires.avertissements` field.
 */
export function getBookCanonicalWarningThemes(
  rawWarnings?: string | null,
): CanonicalWarningTheme[] {
  const parsed = splitContentWarningsRaw(rawWarnings);
  if (parsed.length === 0) return [];
  const themes = new Set<CanonicalWarningTheme>();
  for (const label of parsed) {
    for (const theme of mapWarningLabelToCanonicalThemes(label)) {
      themes.add(theme);
    }
  }
  return CANONICAL_WARNING_THEMES.filter((t) => themes.has(t));
}

/**
 * Resolves any list of excluded warning selections (canonical theme names OR
 * legacy raw warning labels from old `?exclure=` URLs or book-detail clicks)
 * into a deduplicated list of canonical theme names.
 * Any unrecognized custom string is preserved as-is as a safe fallback.
 */
export function resolveExcludedWarningSelections(items?: string[]): string[] {
  if (!items || items.length === 0) return [];
  const seen = new Set<string>();
  const resolved: string[] = [];

  for (const raw of items) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const directCanonical = findCanonicalWarningTheme(trimmed);
    if (directCanonical) {
      const key = normalizeWarningText(directCanonical);
      if (!seen.has(key)) {
        seen.add(key);
        resolved.push(directCanonical);
      }
      continue;
    }

    const mapped = mapWarningLabelToCanonicalThemes(trimmed);
    if (mapped.length > 0) {
      for (const theme of mapped) {
        const key = normalizeWarningText(theme);
        if (!seen.has(key)) {
          seen.add(key);
          resolved.push(theme);
        }
      }
    } else {
      const key = normalizeWarningText(trimmed);
      if (key && !seen.has(key)) {
        seen.add(key);
        resolved.push(trimmed);
      }
    }
  }

  return resolved;
}
