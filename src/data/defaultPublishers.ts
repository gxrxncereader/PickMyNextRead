import {
  Livre,
  MaisonEdition,
  MaisonEditionCategorie,
} from '../types/library';

export const PUBLISHER_CATEGORIES: {
  id: 'tous' | MaisonEditionCategorie;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'tous',
    label: 'Toutes les maisons',
    shortLabel: 'Toutes',
    description: 'L’ensemble des maisons d’édition et labels de l’imaginaire répertoriés.',
  },
  {
    id: 'specialise',
    label: 'Imaginaire & Spécialisées',
    shortLabel: 'Imaginaire',
    description:
      'Éditeurs dédiés à la fantasy épique, historique, sombre, mythologique ou littéraire.',
  },
  {
    id: 'romantasy',
    label: 'Romantasy & New Adult',
    shortLabel: 'Romantasy',
    description:
      'Maisons phares de la romantasy, de la romance fantastique et des éditions collector.',
  },
  {
    id: 'jeunesse',
    label: 'Jeunesse & Young Adult',
    shortLabel: 'Young Adult',
    description:
      'Catalogues incontournables des sagas initiatiques, mondes magiques et fantasy YA.',
  },
  {
    id: 'generaliste',
    label: 'Grandes maisons & Poche',
    shortLabel: 'Grandes maisons',
    description:
      'Maisons historiques et labels grand format ou poche ouvrant la fantasy au plus grand nombre.',
  },
];

export const DEFAULT_PUBLISHERS: MaisonEdition[] = [
  {
    id: 'bragelonne',
    nom: 'Bragelonne',
    categorie: 'specialise',
    description:
      'Pilier historique de la fantasy francophone depuis l’an 2000, Bragelonne publie aussi bien les grands cycles d’heroic et d’epic fantasy que la fantasy sombre, la romantasy et les plumes francophones de premier plan.',
    labels: [
      {
        nom: 'Milady',
        description:
          'Label dédié à la fantasy accessible, à l’urban fantasy, à la bit-lit et à la romance paranormale, célèbre pour ses sagas cultes.',
      },
      {
        nom: 'Big Bang',
        description:
          'Collection dédiée à la littérature Young Adult, proposant des récits de fantasy, de fantastique et de science-fiction destinés aux adolescents et jeunes adultes.',
      },
      {
        nom: 'Castelmore',
        description:
          'Label jeunesse et young adult consacré aux romans d’aventure, aux mondes magiques et aux récits initiatiques.',
      },
    ],
    editeursAssocies: ['Bragelonne', 'Milady', 'Big Bang', 'Castelmore', 'Bragelonne Poche'],
  },
  {
    id: 'de-saxus',
    nom: 'De Saxus',
    categorie: 'romantasy',
    description:
      'Maison incontournable de la fantasy contemporaine et de la romantasy, reconnue pour ses éditions reliées à jaspage soigné, ses grands succès internationaux et ses univers sombres ou mythologiques.',
    labels: [
      {
        nom: 'Sabran',
        description:
          'Label de fantasy adulte consacré aux réécritures, aux récits mythologiques ainsi qu’aux contes et légendes revisités.',
      },
      {
        nom: 'PAL',
        description:
          'Label de format poche rééditant les titres phares du catalogue d’imaginaire et de romantasy.',
      },
    ],
    editeursAssocies: [
      'De Saxus',
      'Éditions De Saxus',
      'Sabran',
      'Éditions Sabran',
      'PAL',
      'Pal',
      'Éditions Pal',
    ],
  },
  {
    id: 'ronciere',
    nom: 'Roncière',
    categorie: 'romantasy',
    description:
      'Maison consacrée aux univers sombres, au folklore, à la dark fantasy, à la romantasy et aux récits aux accents mythologiques.',
    labels: [],
    editeursAssocies: ['Roncière', 'Éditions Roncière'],
  },
  {
    id: 'editions-bookmark',
    nom: 'Éditions Bookmark',
    categorie: 'romantasy',
    description:
      'Maison dynamique très présente dans l’imaginaire, l’urban fantasy et la romantasy, qui décline son catalogue en plusieurs labels allant du young adult aux romances surnaturelles adultes.',
    labels: [
      {
        nom: 'Teen Spirit',
        description:
          'Collection young adult dédiée à la fantasy adolescente, aux académies magiques et aux récits d’aventure.',
      },
      {
        nom: 'Infinity',
        description:
          'Label spécialisé en urban fantasy, romantasy adulte et récits surnaturels.',
      },
      {
        nom: 'MxM Bookmark',
        description:
          'Collection dédiée aux romances M/M, riche en sagas de fantasy, de bit-lit et d’univers fantastiques queer.',
      },
      {
        nom: 'Lost Kingdom',
        description:
          'Label tourné vers la fantasy épique, la romantasy sombre et les royaumes imaginaires en éditions soignées.',
      },
    ],
    editeursAssocies: [
      'Éditions Bookmark',
      'Bookmark',
      'Teen Spirit',
      'Infinity',
      'Collection Infinity',
      'MxM Bookmark',
      'Lost Kingdom',
    ],
  },
  {
    id: 'editions-olympe',
    nom: 'Éditions Olympe',
    categorie: 'romantasy',
    description:
      'Maison consacrée à la fantasy, à la romantasy et aux univers mythologiques, proposant principalement des traductions de sagas d’imaginaire.',
    labels: [],
    editeursAssocies: ['Éditions Olympe', 'Olympe'],
  },
  {
    id: 'lumen',
    nom: 'Lumen',
    categorie: 'jeunesse',
    description:
      'Maison spécialisée en littérature young adult et imaginaire, reconnue pour ses grandes sagas de fantasy.',
    labels: [],
    editeursAssocies: ['Lumen', 'Lumen Éditions', 'Éditions Lumen'],
  },
  {
    id: 'actusf',
    nom: 'ActuSF',
    categorie: 'specialise',
    description:
      'Maison indépendante de référence en littératures de l’imaginaire, mêlant fantasy, steampunk, mythologie, récits engagés et essais critiques, avec une grande attention portée aux auteurs francophones.',
    labels: [],
    editeursAssocies: ['ActuSF', 'Éditions ActuSF', 'Actusf'],
  },
  {
    id: 'la-martiniere',
    nom: 'La Martinière Jeunesse / Fiction',
    categorie: 'jeunesse',
    description:
      'Catalogue majeur du roman ado et young adult, qui publie des romans de fantasy féerique, de dark academia, de romantasy et des récits fantastiques d’auteurs internationaux comme francophones.',
    labels: [
      {
        nom: 'La Martinière Jeunesse',
        description:
          'Romans d’imaginaire, fantasy initiatique et sagas young adult devenus des incontournables des librairies.',
      },
      {
        nom: 'La Martinière Fiction',
        description:
          'Branche fiction orientée grands adolescents et jeunes adultes, mêlant romantasy, suspense fantastique et récits sombres.',
      },
    ],
    editeursAssocies: [
      'La Martinière Jeunesse / Fiction',
      'La Martinière Jeunesse',
      'La Martinière Fiction',
      'La Martinière',
    ],
  },
  {
    id: 'rageot',
    nom: 'Rageot',
    categorie: 'jeunesse',
    description:
      'Maison emblématique de la littérature jeunesse et ado qui propose un catalogue riche en fantasy francophone, quêtes initiatiques, univers ensorcelés et romantasy young adult.',
    labels: [],
    editeursAssocies: ['Rageot', 'Rageot Éditeur'],
  },
  {
    id: 'gulf-stream-editeur',
    nom: 'Gulf Stream Éditeur',
    categorie: 'jeunesse',
    description:
      'Maison indépendante nantaise reconnue pour la qualité de sa fantasy jeunesse et young adult, valorisant fortement les plumes francophones et les univers originaux, poétiques ou engagés.',
    labels: [],
    editeursAssocies: ['Gulf Stream Éditeur', 'Gulf Stream'],
  },
  {
    id: 'hugo-roman-stardust',
    nom: 'Hugo Roman / Stardust',
    categorie: 'romantasy',
    description:
      'Acteur majeur de la romance et de l’imaginaire contemporain, Hugo publie à travers ses différents labels des titres de romantasy, de fantasy Young Adult et de littérature contemporaine.',
    labels: [
      {
        nom: 'Stardust',
        description:
          'Label Young Adult de Hugo Publishing consacré à la fantasy et au fantastique.',
      },
      {
        nom: 'Hugo Roman',
        description:
          'Catalogue accueillant de la littérature contemporaine, de la romance et des récits teintés de fantastique.',
      },
      {
        nom: 'Hugo Romantasy',
        description:
          'Label adulte et New Adult consacré à la romantasy et aux univers de fantasy où la romance occupe une place centrale.',
      },
    ],
    editeursAssocies: [
      'Hugo Roman / Stardust',
      'Hugo Roman',
      'Stardust',
      'Hugo Stardust',
      'Hugo Romantasy',
      'Hugo Publishing',
      'Hugo New Romance',
      'Hugo Poche',
    ],
  },
  {
    id: 'mnemos',
    nom: 'Mnémos',
    categorie: 'specialise',
    description:
      'Maison indépendante fondatrice des littératures de l’imaginaire en France, célèbre pour sa fantasy exigeante, ses univers foisonnants, ses intégrales patrimoniaux et son soutien historique aux auteurs francophones.',
    labels: [],
    editeursAssocies: ['Mnémos', 'Mnemos', 'Éditions Mnémos'],
  },
  {
    id: 'l-atalante',
    nom: "L'Atalante",
    categorie: 'specialise',
    description:
      'Éditeur indépendant emblématique basé à Nantes, réputé pour sa ligne éditoriale littéraire et audacieuse en fantasy, science-fiction et fantastique, avec des œuvres cultes et des voix francophones singulières.',
    labels: [],
    editeursAssocies: ["L'Atalante", 'L’Atalante', 'Atalante'],
  },
  {
    id: 'editions-du-chat-noir',
    nom: 'Éditions du Chat Noir',
    categorie: 'specialise',
    description:
      'Maison indépendante spécialisée dans le fantastique, la dark fantasy, le gothique et la fantasy onirique, offrant une place de choix aux plumes francophones et aux atmosphères envoûtantes.',
    labels: [],
    editeursAssocies: ['Éditions du Chat Noir', 'Chat Noir', 'Du Chat Noir'],
  },
  {
    id: 'plume-blanche',
    nom: 'Plume Blanche',
    categorie: 'specialise',
    description:
      'Maison indépendante consacrée aux littératures de l’imaginaire francophones : fantasy, romantasy, fantastique et steampunk.',
    labels: [],
    editeursAssocies: ['Plume Blanche', 'Plume Blanche Éditions', 'Éditions Plume Blanche'],
  },
  {
    id: 'rivka',
    nom: 'Rivka',
    categorie: 'jeunesse',
    description:
      'Maison dédiée à la littérature Young Adult d’imaginaire, mettant à l’honneur des univers fantastiques et de fantasy pour adolescents et jeunes adultes, où la romance n’est pas au premier plan.',
    labels: [],
    editeursAssocies: ['Rivka', 'Éditions Rivka', 'Rivka Éditions'],
  },
  {
    id: 'alter-real',
    nom: 'Alter Real',
    categorie: 'romantasy',
    description:
      'Maison indépendante spécialisée en urban fantasy, bit-lit, romantasy et romance paranormale, très appréciée pour ses héroïnes combatives et son catalogue francophone actif.',
    labels: [],
    editeursAssocies: ['Alter Real', 'Alter Real Éditions', 'Éditions Alter Real'],
  },
  {
    id: 'addictasy',
    nom: 'Addictasy',
    categorie: 'romantasy',
    description:
      'Label imaginaire consacré à la romantasy et à la fantasy, réunissant des auteurs francophones et des traductions.',
    labels: [],
    editeursAssocies: ['Addictasy', 'Éditions Addictasy'],
  },
  {
    id: 'bmr',
    nom: 'BMR',
    categorie: 'romantasy',
    description:
      'Maison d’édition du groupe Hachette dédiée à la romance contemporaine, dark, paranormale et à la romantasy, qui rassemble également ses labels d’imaginaire Yra et Ito.',
    labels: [
      {
        nom: 'Yra',
        description:
          'Label imaginaire de BMR dédié à la romantasy, à la fantasy sombre ou féerique et aux romances fantastiques.',
      },
      {
        nom: 'Ito',
        description:
          'Label de BMR consacré à la romance et aux récits contemporains ou d’imaginaire.',
      },
    ],
    editeursAssocies: [
      'BMR',
      'Collection BMR',
      'Hachette BMR',
      'Yra',
      'Éditions Yra',
      'Yra (BMR)',
      'BMR (Yra)',
      'Ito',
      'Éditions Ito',
    ],
  },
  {
    id: 'j-ai-lu',
    nom: "J'ai Lu",
    categorie: 'generaliste',
    description:
      'Acteur historique du livre de poche en fantasy, romantasy et science-fiction, qui rend accessibles les grandes sagas de l’imaginaire.',
    labels: [],
    editeursAssocies: ["J'ai Lu", 'J’ai Lu'],
  },
  {
    id: 'calix',
    nom: 'Calix',
    categorie: 'romantasy',
    description:
      'Maison d’édition dédiée aux littératures de l’imaginaire et à la romantasy, créée conjointement par les maisons J’ai Lu et Pygmalion.',
    labels: [],
    editeursAssocies: ['Calix', 'Éditions Calix', "J'ai Lu / Calix"],
  },
  {
    id: 'pygmalion',
    nom: 'Pygmalion',
    categorie: 'generaliste',
    description:
      'Maison historique à l’origine de la publication française de cycles légendaires de high et d’epic fantasy, toujours présente sur les grandes sagas de fantasy médiévale et épique.',
    labels: [],
    editeursAssocies: ['Pygmalion', 'Éditions Pygmalion'],
  },
  {
    id: 'scrineo',
    nom: 'Scrineo',
    categorie: 'jeunesse',
    description:
      'Maison indépendante reconnue pour ses romans d’imaginaire, sa fantasy historique ou initiatique et sa mise en valeur constante d’auteurs francophones en jeunesse, young adult et adulte.',
    labels: [],
    editeursAssocies: ['Scrineo', 'Scrinéo', 'Éditions Scrineo'],
  },
  {
    id: 'leha-editions',
    nom: 'Leha Éditions',
    categorie: 'specialise',
    description:
      'Maison indépendante dédiée à la fantasy épique, sombre et de qualité littéraire, publiant aussi bien des sagas francophones ambitieuses que de grands noms de la fantasy anglo-saxonne.',
    labels: [],
    editeursAssocies: ['Leha Éditions', 'Éditions Leha', 'Leha'],
  },
  {
    id: 'argyll',
    nom: 'Argyll',
    categorie: 'specialise',
    description:
      'Maison indépendante rennaise à l’esthétique soignée, engagée dans une fantasy littéraire, poétique, étrange ou politique, où se croisent voix francophones et traductions exigeantes.',
    labels: [],
    editeursAssocies: ['Argyll', 'Éditions Argyll'],
  },
  {
    id: 'critic',
    nom: 'Critic',
    categorie: 'specialise',
    description:
      'Éditeur indépendant breton issu d’une librairie spécialisée, réputé pour ses romans de fantasy nerveuse, de space opera et d’imaginaire francophone à l’efficacité redoutable.',
    labels: [],
    editeursAssocies: ['Critic', 'Éditions Critic'],
  },
  {
    id: 'elixyria',
    nom: 'Elixyria',
    categorie: 'romantasy',
    description:
      'Maison indépendante dédiée à la fantasy, au fantastique et à la romance de l’imaginaire, mettant en avant de nombreuses plumes francophones et des univers magiques accessibles.',
    labels: [],
    editeursAssocies: ['Elixyria', 'Éditions Elixyria'],
  },
  {
    id: 'collection-r',
    nom: 'Collection R',
    categorie: 'jeunesse',
    description:
      'Collection phare de Robert Laffont consacrée au young adult et à l’imaginaire, célèbre pour ses best-sellers de fantasy, de dystopie et de romantasy aux univers marquants.',
    labels: [],
    editeursAssocies: ['Collection R', 'Robert Laffont - Collection R'],
  },
  {
    id: 'hachette-romans',
    nom: 'Hachette Romans',
    categorie: 'jeunesse',
    description:
      'Label young adult et crossover d’Hachette, qui publie de grands titres de fantasy, de romantasy et de récits fantastiques contemporains destinés aux lecteurs adolescents et jeunes adultes.',
    labels: [
      {
        nom: 'Hachette Heroes',
        description:
          'Label d’Hachette dédié à la pop culture, aux licences cultes, aux univers fantastiques et aux romans d’imaginaire.',
      },
    ],
    editeursAssocies: ['Hachette Romans', 'Hachette Jeunesse', 'Hachette Heroes'],
  },
  {
    id: 'flammarion',
    nom: 'Flammarion',
    categorie: 'generaliste',
    description:
      'Grande maison généraliste dont les catalogues fiction et jeunesse accueillent des romans de fantasy, des réécritures de contes, des univers gothiques et des sagas d’imaginaire remarquées.',
    labels: [
      {
        nom: 'Flammarion Jeunesse',
        description:
          'Branche jeunesse et young adult publiant des séries de fantasy initiatique, de magie et d’aventures fantastiques.',
      },
    ],
    editeursAssocies: ['Flammarion', 'Flammarion Jeunesse', 'Éditions Flammarion'],
  },
  {
    id: 'pocket-jeunesse',
    nom: 'Pocket Jeunesse',
    categorie: 'jeunesse',
    description:
      'Maison incontournable du catalogue jeunesse et young adult (PKJ), à l’origine de nombreuses grandes sagas de fantasy, de dystopie et de romantasy.',
    labels: [],
    editeursAssocies: ['Pocket Jeunesse', 'PKJ'],
  },
];

function normalizePublisherString(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'`]/g, "'")
    .toLowerCase()
    .replace(/[^a-z0-9']+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Returns every normalized search/match term belonging to a publisher
 * (its main name, all its labels, and any explicit associated aliases).
 */
export function getPublisherMatchTerms(publisher: MaisonEdition): string[] {
  const seen = new Set<string>();
  const terms: string[] = [];

  const candidates = [
    publisher.nom,
    ...publisher.labels.map((l) => l.nom),
    ...(publisher.editeursAssocies ?? []),
  ];

  for (const raw of candidates) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const norm = normalizePublisherString(cleaned);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    terms.push(cleaned);
  }

  return terms;
}

/**
 * Matches a book's `editeur` string against a single publisher/label term.
 * Prefixing a term with `=` enforces exact normalized equality (used for
 * auto-generated catalog publishers so e.g. "Pocket" never absorbs
 * "Pocket Jeunesse"). Otherwise uses word-boundary matching so short names
 * like "Pal" or "Yra" never trigger false positives on unrelated words.
 */
export function matchesPublisherTerm(bookEditeur: string, term: string): boolean {
  const normBook = normalizePublisherString(bookEditeur);
  if (!normBook || !term) return false;

  if (term.startsWith('=')) {
    const exactTerm = normalizePublisherString(term.slice(1));
    return Boolean(exactTerm && normBook === exactTerm);
  }

  const normTerm = normalizePublisherString(term);
  if (!normTerm) return false;
  if (normBook === normTerm) return true;

  // Allow whole-phrase match bounded by start/end or whitespace
  const pattern = new RegExp(`(?:^|\\s)${escapeRegex(normTerm)}(?:\\s|$)`);
  if (pattern.test(normBook)) return true;

  // Also handle "l'atalante" vs "atalante" if apostrophe differs
  const bookNoApos = normBook.replace(/'/g, ' ').replace(/\s+/g, ' ').trim();
  const termNoApos = normTerm.replace(/'/g, ' ').replace(/\s+/g, ' ').trim();
  if (bookNoApos === termNoApos) return true;
  if (termNoApos.length >= 4) {
    const relaxedPattern = new RegExp(`(?:^|\\s)${escapeRegex(termNoApos)}(?:\\s|$)`);
    if (relaxedPattern.test(bookNoApos)) return true;
  }

  return false;
}

export function matchesAnyPublisherTerm(bookEditeur: string, terms: string[]): boolean {
  if (terms.length === 0) return true;
  return terms.some((term) => matchesPublisherTerm(bookEditeur, term));
}

export function matchesPublisher(bookEditeur: string, publisher: MaisonEdition): boolean {
  return matchesAnyPublisherTerm(bookEditeur, getPublisherMatchTerms(publisher));
}

export function countBooksForPublisher(
  livres: Livre[],
  publisher: MaisonEdition,
): number {
  const terms = getPublisherMatchTerms(publisher);
  let count = 0;
  for (const livre of livres) {
    if (matchesAnyPublisherTerm(livre.editeur, terms)) {
      count += 1;
    }
  }
  return count;
}

export interface CatalogPublisherLabelEntry {
  nom: string;
  description: string;
  count: number;
  matchTerms: string[];
}

export interface CatalogPublisherEntry {
  publisher: MaisonEdition;
  count: number;
  matchTerms: string[];
  labelEntries: CatalogPublisherLabelEntry[];
  isAutoGenerated: boolean;
  topGenres: string[];
}

const CANONICAL_DE_SAXUS_HOUSE: MaisonEdition =
  DEFAULT_PUBLISHERS.find((p) => p.id === 'de-saxus')!;
const CANONICAL_RONCIERE_HOUSE: MaisonEdition =
  DEFAULT_PUBLISHERS.find((p) => p.id === 'ronciere')!;
const CANONICAL_BMR_HOUSE: MaisonEdition =
  DEFAULT_PUBLISHERS.find((p) => p.id === 'bmr')!;
const CANONICAL_HACHETTE_ROMANS_HOUSE: MaisonEdition =
  DEFAULT_PUBLISHERS.find((p) => p.id === 'hachette-romans')!;

const ABSORBED_STANDALONE_LABEL_NORMS = new Set([
  'yra',
  'ito',
  'bmr yra',
  'yra bmr',
  'hachette heroes',
]);

/**
 * Front-end publisher hierarchy normalization (without touching bibliotheque.json):
 * - Ensures Roncière has its own standalone house card (separated from De Saxus).
 * - Ensures BMR is the parent house grouping labels Yra and Ito.
 * - Ensures Hachette Romans is the parent house grouping label Hachette Heroes.
 * - Prevents absorbed labels from appearing as separate standalone houses.
 */
export function normalizePublisherHierarchy(
  publishers: MaisonEdition[],
): MaisonEdition[] {
  const result: MaisonEdition[] = [];
  let hasDeSaxus = false;
  let hasRonciere = false;
  let hasBmr = false;
  let hasHachetteRomans = false;

  for (const house of publishers) {
    const normId = normalizePublisherString(house.id);
    const normName = normalizePublisherString(house.nom);

    if (normId === 'de saxus' || normName === 'de saxus') {
      if (!hasDeSaxus) {
        result.push(CANONICAL_DE_SAXUS_HOUSE);
        hasDeSaxus = true;
      }
      continue;
    }

    if (normId === 'ronciere' || normName === 'ronciere') {
      if (!hasRonciere) {
        result.push(CANONICAL_RONCIERE_HOUSE);
        hasRonciere = true;
      }
      continue;
    }

    if (
      normId === 'yra bmr' ||
      normName === 'yra bmr' ||
      normId === 'bmr' ||
      normName === 'bmr'
    ) {
      if (!hasBmr) {
        result.push(CANONICAL_BMR_HOUSE);
        hasBmr = true;
      }
      continue;
    }

    if (normId === 'hachette romans' || normName === 'hachette romans') {
      if (!hasHachetteRomans) {
        result.push(CANONICAL_HACHETTE_ROMANS_HOUSE);
        hasHachetteRomans = true;
      }
      continue;
    }

    if (ABSORBED_STANDALONE_LABEL_NORMS.has(normName)) {
      continue;
    }

    result.push(house);
  }

  if (!hasDeSaxus) {
    result.push(CANONICAL_DE_SAXUS_HOUSE);
  }
  if (!hasRonciere) {
    result.push(CANONICAL_RONCIERE_HOUSE);
  }
  if (!hasBmr) {
    result.push(CANONICAL_BMR_HOUSE);
  }
  if (!hasHachetteRomans) {
    result.push(CANONICAL_HACHETTE_ROMANS_HOUSE);
  }

  return result;
}

const LABEL_EXTRA_ALIASES: Record<string, string[]> = {
  yra: ['Yra', 'Éditions Yra', 'Yra (BMR)', 'BMR (Yra)'],
  ito: ['Ito', 'Éditions Ito'],
  'hachette heroes': ['Hachette Heroes'],
  sabran: ['Sabran', 'Éditions Sabran'],
  pal: ['PAL', 'Pal', 'Éditions Pal'],
  ronciere: ['Roncière', 'Éditions Roncière'],
  stardust: ['Stardust', 'Hugo Stardust'],
  infinity: ['Infinity', 'Collection Infinity'],
};

export function getLabelMatchTerms(labelNom: string): string[] {
  const norm = normalizePublisherString(labelNom);
  const aliases = LABEL_EXTRA_ALIASES[norm];
  if (aliases && aliases.length > 0) {
    return aliases;
  }
  const cleaned = labelNom.trim();
  return cleaned ? [cleaned] : [];
}

/**
 * Resolves a publisher OR label name (e.g. from URL ?editeur=...) into its
 * canonical display name and catalogue match terms.
 */
export function resolvePublisherFilterTerms(
  editeurNom: string,
  publishers: MaisonEdition[],
): {nom: string; terms: string[]} {
  const normalizedHouses = normalizePublisherHierarchy(publishers);
  const targetNorm = normalizePublisherString(editeurNom);

  const matchedHouse = normalizedHouses.find(
    (m) =>
      normalizePublisherString(m.id) === targetNorm ||
      normalizePublisherString(m.nom) === targetNorm,
  );
  if (matchedHouse) {
    return {
      nom: matchedHouse.nom,
      terms: getPublisherMatchTerms(matchedHouse),
    };
  }

  for (const house of normalizedHouses) {
    const matchedLabel = house.labels.find(
      (label) => normalizePublisherString(label.nom) === targetNorm,
    );
    if (matchedLabel) {
      return {
        nom: matchedLabel.nom,
        terms: getLabelMatchTerms(matchedLabel.nom),
      };
    }
  }

  return {
    nom: editeurNom.trim(),
    terms: [`=${editeurNom.trim()}`],
  };
}

function collectTopGenres(books: Livre[], limit = 3): string[] {
  const genreCounts = new Map<string, number>();
  for (const book of books) {
    const g = (book.genrePrincipal || '').trim();
    if (!g) continue;
    genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
  }
  return Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fr', {sensitivity: 'base'}))
    .slice(0, limit)
    .map(([genre]) => genre);
}

function inferPublisherCategory(nom: string, books: Livre[]): MaisonEditionCategorie {
  const normName = normalizePublisherString(nom);
  if (
    /\b(jeunesse|ado|loisirs|milan|bayard|casterman|nathan|auzou|slalom)\b/.test(
      normName,
    )
  ) {
    return 'jeunesse';
  }
  if (
    /\b(poche|folio|laffont|albin michel|harpercollins|fleuve|rivages|michel lafon)\b/.test(
      normName,
    )
  ) {
    return 'generaliste';
  }

  let yaCount = 0;
  let romantasyCount = 0;
  for (const book of books) {
    const publicCible = normalizePublisherString(
      book.infosComplementaires?.publicCible || '',
    );
    const hasYaTag = (book.tags ?? []).some(
      (t) => normalizePublisherString(t) === 'young adult',
    );
    if (publicCible.includes('young adult') || hasYaTag) {
      yaCount += 1;
    }
    const genreNorm = normalizePublisherString(book.genrePrincipal || '');
    const hasRomantasyTag = (book.tags ?? []).some(
      (t) => normalizePublisherString(t) === 'romantasy',
    );
    if (genreNorm === 'romantasy' || hasRomantasyTag) {
      romantasyCount += 1;
    }
  }

  if (books.length > 0 && yaCount / books.length >= 0.6) {
    return 'jeunesse';
  }
  if (books.length > 0 && romantasyCount / books.length >= 0.45) {
    return 'romantasy';
  }
  return 'specialise';
}

/**
 * Generates the live list of publishers strictly from the catalog books:
 * - Preserves editorial descriptions, labels and groupings from `catalogMetadata`
 *   ONLY for houses that have at least 1 book in `livres` (never displays 0-book houses).
 * - Automatically creates publisher entries for every remaining `editeur` found in
 *   `livres` (e.g. Korrigan), with exact book counts and exact match terms.
 * - Sorts all publishers strictly descending by book count, then alphabetically.
 */
export function buildCatalogPublishers(
  livres: Livre[],
  catalogMetadata: MaisonEdition[],
): CatalogPublisherEntry[] {
  const normalizedMetadata = normalizePublisherHierarchy(catalogMetadata);
  const entries: CatalogPublisherEntry[] = [];
  const coveredBookIds = new Set<string>();
  const usedIds = new Set<string>();

  for (const house of normalizedMetadata) {
    const terms = getPublisherMatchTerms(house);
    const matchedBooks: Livre[] = [];
    for (const livre of livres) {
      if (matchesAnyPublisherTerm(livre.editeur, terms)) {
        matchedBooks.push(livre);
      }
    }
    if (matchedBooks.length === 0) continue;

    for (const book of matchedBooks) {
      coveredBookIds.add(book.id);
    }
    usedIds.add(house.id);

    const labelEntries: CatalogPublisherLabelEntry[] = house.labels
      .map((label) => {
        const labelTerms = getLabelMatchTerms(label.nom);
        let labelCount = 0;
        for (const book of matchedBooks) {
          if (matchesAnyPublisherTerm(book.editeur, labelTerms)) {
            labelCount += 1;
          }
        }
        return {
          nom: label.nom,
          description: label.description,
          count: labelCount,
          matchTerms: labelTerms,
        };
      })
      .filter((label) => label.count > 0)
      .sort(
        (a, b) =>
          b.count - a.count ||
          a.nom.localeCompare(b.nom, 'fr', {sensitivity: 'base'}),
      );

    entries.push({
      publisher: house,
      count: matchedBooks.length,
      matchTerms: terms,
      labelEntries,
      isAutoGenerated: false,
      topGenres: collectTopGenres(matchedBooks),
    });
  }

  // Group all remaining books by normalized publisher name
  const remainingGroups = new Map<
    string,
    {books: Livre[]; labelCounts: Map<string, number>}
  >();

  for (const livre of livres) {
    if (coveredBookIds.has(livre.id)) continue;
    const rawEditeur = (livre.editeur || '').trim();
    if (!rawEditeur) continue;
    const norm = normalizePublisherString(rawEditeur);
    if (!norm) continue;

    let group = remainingGroups.get(norm);
    if (!group) {
      group = {books: [], labelCounts: new Map()};
      remainingGroups.set(norm, group);
    }
    group.books.push(livre);
    group.labelCounts.set(rawEditeur, (group.labelCounts.get(rawEditeur) ?? 0) + 1);
  }

  for (const [norm, group] of remainingGroups.entries()) {
    const bestName = Array.from(group.labelCounts.entries()).sort(
      (a, b) =>
        b[1] - a[1] || a[0].localeCompare(b[0], 'fr', {sensitivity: 'base'}),
    )[0][0];

    const baseId =
      norm.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'editeur';
    let uniqueId = baseId;
    let suffix = 2;
    while (usedIds.has(uniqueId)) {
      uniqueId = `${baseId}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(uniqueId);

    const publisher: MaisonEdition = {
      id: uniqueId,
      nom: bestName,
      categorie: inferPublisherCategory(bestName, group.books),
      description: '',
      labels: [],
      editeursAssocies: [bestName],
    };

    entries.push({
      publisher,
      count: group.books.length,
      matchTerms: [`=${bestName}`],
      labelEntries: [],
      isAutoGenerated: true,
      topGenres: collectTopGenres(group.books),
    });
  }

  return entries.sort(
    (a, b) =>
      b.count - a.count ||
      a.publisher.nom.localeCompare(b.publisher.nom, 'fr', {sensitivity: 'base'}),
  );
}

export function sanitizePublisher(raw: Partial<MaisonEdition>, idx = 0): MaisonEdition {
  const nom = typeof raw.nom === 'string' && raw.nom.trim() ? raw.nom.trim() : `Éditeur ${idx + 1}`;
  const validCategories: MaisonEditionCategorie[] = [
    'specialise',
    'romantasy',
    'jeunesse',
    'generaliste',
  ];
  const categorie: MaisonEditionCategorie =
    raw.categorie && validCategories.includes(raw.categorie)
      ? raw.categorie
      : 'specialise';

  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : normalizePublisherString(nom)
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || `editeur-${idx + 1}`;

  const labels = Array.isArray(raw.labels)
    ? raw.labels
        .filter((item): item is {nom: string; description: string} =>
          Boolean(item && typeof item === 'object' && typeof item.nom === 'string' && item.nom.trim()),
        )
        .map((item) => ({
          nom: item.nom.trim(),
          description: typeof item.description === 'string' ? item.description.trim() : '',
        }))
    : [];

  const editeursAssocies = Array.isArray(raw.editeursAssocies)
    ? Array.from(
        new Set(
          raw.editeursAssocies
            .map((item) => String(item).trim())
            .filter(Boolean),
        ),
      )
    : undefined;

  return {
    id,
    nom,
    categorie,
    description: typeof raw.description === 'string' ? raw.description.trim() : '',
    labels,
    ...(editeursAssocies && editeursAssocies.length > 0 ? {editeursAssocies} : {}),
  };
}
