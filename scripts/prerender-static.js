import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const SITE_URL = 'https://gxrxncereader.github.io/PickMyNextRead/';
const SITE_NAME = 'Pick My Next Read';
const BASE_PATH = '/PickMyNextRead/';

const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DIST_INDEX_PATH = path.join(DIST_DIR, 'index.html');
const LIBRARY_JSON_PATH = path.join(ROOT_DIR, 'public', 'data', 'bibliotheque.json');
const FEATURED_TROPES_PATH = path.join(ROOT_DIR, 'src', 'data', 'featuredTropes.json');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function formatPublicAuthor(auteur) {
  return String(auteur ?? '').replace(/\s*\(exemple\)\s*/gi, '').trim();
}

function normalizeAuthorForSort(auteur) {
  return formatPublicAuthor(auteur)
    .replace(/\b([A-Za-zÀ-ÖØ-öø-ÿ])\.(?=[A-Za-zÀ-ÖØ-öø-ÿ])/g, '$1. ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeForTitleCompare(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\u2019\u2018']/g, "'")
    .replace(/[^a-z0-9']+/g, ' ')
    .trim();
}

function formatCleanBookTitle(rawTitle) {
  const trimmed = String(rawTitle ?? '').trim();
  if (!trimmed) return '';
  const match = trimmed.match(
    /^(.+?)(?:,\s*|\s+[–—-]\s+|\s+)(tome|livre|volume|vol\.?|t\.?)\s*([0-9]+(?:[.,][0-9]+)?|[ivxlcdm]+)\s*[:–—-]\s*(.+)$/i,
  );
  if (!match) return trimmed;
  const prefix = match[1].trim();
  const markerRaw = match[2].toLowerCase();
  const numRaw = match[3].trim().replace(',', '.');
  const suffix = match[4].trim();
  const normPrefix = normalizeForTitleCompare(prefix);
  const normSuffix = normalizeForTitleCompare(suffix);
  const suffixWithoutTrailingVol = suffix
    .replace(
      /\s+(?:(?:tome|livre|volume|vol\.?|t\.?)\s*)?(?:[0-9]+(?:[.,][0-9]+)?|[ivxlcdm]+)$/i,
      '',
    )
    .trim();
  const normSuffixStripped = normalizeForTitleCompare(suffixWithoutTrailingVol);

  if (
    normPrefix &&
    (normPrefix === normSuffix || (normSuffixStripped && normPrefix === normSuffixStripped))
  ) {
    const markerLabel = markerRaw.startsWith('livre')
      ? 'Livre'
      : markerRaw.startsWith('vol')
        ? 'Volume'
        : 'Tome';
    const displayNum = /^[ivxlcdm]+$/i.test(numRaw) ? numRaw.toUpperCase() : numRaw;
    return `${prefix} — ${markerLabel} ${displayNum}`;
  }
  return trimmed;
}

function truncateMetaDescription(text, maxLength = 155) {
  const normalized = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  if (normalized.length <= maxLength) return normalized;
  const sliced = normalized.slice(0, maxLength - 1).trimEnd();
  return `${sliced}…`;
}

function resolveAbsoluteCoverUrl(raw) {
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const cleaned = trimmed.replace(/^\.?\//, '');
  return `${SITE_URL}${cleaned}`;
}

function getBookExplicitSerie(livre) {
  const fromRoot = typeof livre?.serie === 'string' ? livre.serie.trim() : '';
  if (fromRoot) return fromRoot;
  const fromExtra =
    typeof livre?.infosComplementaires?.serie === 'string'
      ? livre.infosComplementaires.serie.trim()
      : '';
  return fromExtra || '';
}

function getBookTomeNumber(livre) {
  if (typeof livre?.tome === 'number' && Number.isFinite(livre.tome)) {
    return livre.tome;
  }
  const raw = livre?.tome ?? livre?.infosComplementaires?.tome;
  if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
    const match = String(raw).replace(',', '.').match(/\d+(?:\.\d+)?/);
    if (match) {
      const n = Number(match[0]);
      if (Number.isFinite(n)) return n;
    }
  }
  return Number.POSITIVE_INFINITY;
}

function compareBooksByAuthorSagaTome(a, b) {
  const authorCmp = normalizeAuthorForSort(a.auteur).localeCompare(
    normalizeAuthorForSort(b.auteur),
    'fr',
    {sensitivity: 'base'},
  );
  if (authorCmp !== 0) return authorCmp;

  const serieA = getBookExplicitSerie(a);
  const serieB = getBookExplicitSerie(b);
  if (serieA && !serieB) return -1;
  if (!serieA && serieB) return 1;
  if (serieA && serieB) {
    const serieCmp = serieA.localeCompare(serieB, 'fr', {sensitivity: 'base'});
    if (serieCmp !== 0) return serieCmp;
  }

  const tomeA = getBookTomeNumber(a);
  const tomeB = getBookTomeNumber(b);
  if (tomeA !== tomeB) return tomeA - tomeB;

  return String(a.titre ?? '').localeCompare(String(b.titre ?? ''), 'fr', {
    sensitivity: 'base',
  });
}

function buildBookMetaDescription(livre) {
  const cleanTitle = formatCleanBookTitle(livre.titre);
  const authorLabel = formatPublicAuthor(livre.auteur);
  const topTropes = (Array.isArray(livre.tropes) ? livre.tropes : [])
    .filter(Boolean)
    .slice(0, 3);
  const tropesPrefix =
    topTropes.length > 0 ? `Tropes : ${topTropes.join(', ')}. ` : '';
  const summaryText = String(livre.resume ?? '').replace(/\s+/g, ' ').trim();
  if (summaryText) {
    return truncateMetaDescription(`${tropesPrefix}${summaryText}`, 155);
  }
  const ambiances = (Array.isArray(livre.ambiances) ? livre.ambiances : [])
    .filter(Boolean)
    .slice(0, 2);
  const ambiancePart =
    ambiances.length > 0 ? ` Ambiance : ${ambiances.join(', ')}.` : '';
  return truncateMetaDescription(
    `${cleanTitle} de ${authorLabel} (${livre.genrePrincipal || 'Fantasy'}). ${tropesPrefix}${ambiancePart} Avertissements et univers sur ${SITE_NAME}.`,
    155,
  );
}

function buildBookJsonLd(livre, canonicalUrl, coverUrl) {
  const cleanTitle = formatCleanBookTitle(livre.titre);
  const authorLabel = formatPublicAuthor(livre.auteur);
  const extraInfo = livre.infosComplementaires ?? {};
  const genres = Array.from(
    new Set([livre.genrePrincipal, ...(livre.tags ?? [])].filter(Boolean)),
  );
  const keywords = Array.from(
    new Set([...(livre.tropes ?? []), ...(livre.ambiances ?? [])].filter(Boolean)),
  );

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: cleanTitle,
    url: canonicalUrl,
    inLanguage: extraInfo.langue || 'fr',
    author: {
      '@type': 'Person',
      name: authorLabel,
    },
  };

  if (typeof livre.editeur === 'string' && livre.editeur.trim()) {
    schema.publisher = {
      '@type': 'Organization',
      name: livre.editeur.trim(),
    };
  }

  const summary = String(livre.resume ?? '').replace(/\s+/g, ' ').trim();
  if (summary) {
    schema.description = summary;
  }

  if (coverUrl) {
    schema.image = coverUrl;
  }

  if (genres.length > 0) {
    schema.genre = genres;
  }

  if (keywords.length > 0) {
    schema.keywords = keywords.join(', ');
  }

  const isbn =
    (typeof livre.isbn === 'string' && livre.isbn.trim()) ||
    (typeof extraInfo.isbn === 'string' && extraInfo.isbn.trim()) ||
    '';
  const pages = livre.pages ?? extraInfo.pages;
  const datePublished =
    (typeof livre.dateParution === 'string' && livre.dateParution.trim()) ||
    (typeof extraInfo.anneeParution === 'string' && extraInfo.anneeParution.trim()) ||
    '';

  if (isbn) schema.isbn = isbn;
  if (pages !== undefined && pages !== null && String(pages).trim() !== '') {
    schema.numberOfPages = pages;
  }
  if (datePublished) schema.datePublished = String(datePublished);

  return schema;
}

function renderHtmlPage(
  templateHtml,
  {
    title,
    description,
    canonicalUrl,
    ogType = 'website',
    imageUrl,
    imageAlt,
    robots,
    jsonLd,
    dataPage = 'accueil',
    rootInnerHtml = '',
  },
) {
  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`);

  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    () => `<meta name="description" content="${escapeHtml(description)}" />`,
  );

  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/i,
    () => `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
  );

  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    () => `<meta property="og:title" content="${escapeHtml(title)}" />`,
  );

  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    () => `<meta property="og:description" content="${escapeHtml(description)}" />`,
  );

  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/i,
    () => `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
  );

  html = html.replace(
    /<meta\s+property="og:type"[\s\S]*?\/>/i,
    () => `<meta property="og:type" content="${escapeHtml(ogType)}" />`,
  );

  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    () => `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
  );

  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    () => `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  );

  // Strip any existing og:image / twitter:image / robots tags before injecting fresh ones
  html = html.replace(/<meta\s+property="og:image(?::alt)?"[\s\S]*?\/>\s*/gi, '');
  html = html.replace(/<meta\s+name="twitter:image(?::alt)?"[\s\S]*?\/>\s*/gi, '');
  html = html.replace(/<meta\s+name="robots"[\s\S]*?\/>\s*/gi, '');

  const extraHeadTags = [];
  if (imageUrl) {
    extraHeadTags.push(
      `    <meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
    );
    if (imageAlt) {
      extraHeadTags.push(
        `    <meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />`,
      );
    }
    extraHeadTags.push(
      `    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
    );
    if (imageAlt) {
      extraHeadTags.push(
        `    <meta name="twitter:image:alt" content="${escapeHtml(imageAlt)}" />`,
      );
    }
  }
  if (robots) {
    extraHeadTags.push(`    <meta name="robots" content="${escapeHtml(robots)}" />`);
  }

  if (extraHeadTags.length > 0) {
    html = html.replace(
      /(<meta\s+name="twitter:description"[\s\S]*?\/>)/i,
      (match) => `${match}\n${extraHeadTags.join('\n')}`,
    );
  }

  if (jsonLd) {
    const jsonLdTag = `<script type="application/ld+json" data-seo-jsonld="true">${serializeJsonLd(jsonLd)}</script>`;
    if (/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i.test(html)) {
      html = html.replace(
        /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
        () => jsonLdTag,
      );
    } else {
      html = html.replace(/<\/head>/i, () => `    ${jsonLdTag}\n  </head>`);
    }
  }

  html = html.replace(
    /<div\s+id="root"[^>]*>[\s\S]*?<\/div>/i,
    () => `<div id="root" data-page="${escapeHtml(dataPage)}">${rootInnerHtml}</div>`,
  );

  return html;
}

function buildBookFallbackHtml(livre, coverUrl) {
  const cleanTitle = formatCleanBookTitle(livre.titre);
  const author = formatPublicAuthor(livre.auteur);
  const tropes = (livre.tropes ?? []).filter(Boolean);
  const ambiances = (livre.ambiances ?? []).filter(Boolean);
  const warnings = String(livre.infosComplementaires?.avertissements ?? '').trim();
  const resume = String(livre.resume ?? '').trim();

  return [
    '<main style="max-width:860px;margin:0 auto;padding:32px 20px;font-family:Georgia,serif;color:#141A24;">',
    `<p><a href="${BASE_PATH}catalogue">← Retour au catalogue ${escapeHtml(SITE_NAME)}</a></p>`,
    `<h1>${escapeHtml(cleanTitle)}</h1>`,
    `<p><strong>Auteur :</strong> ${escapeHtml(author)}${livre.editeur ? ` · <strong>Éditeur :</strong> ${escapeHtml(livre.editeur)}` : ''}${livre.genrePrincipal ? ` · <strong>Genre :</strong> ${escapeHtml(livre.genrePrincipal)}` : ''}</p>`,
    coverUrl
      ? `<p><img src="${escapeHtml(coverUrl)}" alt="Couverture de ${escapeHtml(cleanTitle)}" referrerpolicy="no-referrer" style="max-width:220px;height:auto;" /></p>`
      : '',
    resume ? `<section><h2>Résumé</h2><p>${escapeHtml(resume)}</p></section>` : '',
    tropes.length > 0
      ? `<section><h2>Tropes</h2><p>${escapeHtml(tropes.join(', '))}</p></section>`
      : '',
    ambiances.length > 0
      ? `<section><h2>Ambiances</h2><p>${escapeHtml(ambiances.join(', '))}</p></section>`
      : '',
    warnings
      ? `<section><h2>Avertissements de contenu</h2><p>${escapeHtml(warnings)}</p></section>`
      : '',
    '</main>',
  ]
    .filter(Boolean)
    .join('');
}

function buildTropeFallbackHtml(tropeConfig, books, featuredTropesMap) {
  const topBooks = books.slice(0, 60);
  const bookItems = topBooks
    .map(
      (b) =>
        `<li><a href="${BASE_PATH}livre/${encodeURIComponent(b.id)}">${escapeHtml(formatCleanBookTitle(b.titre))}</a> — ${escapeHtml(formatPublicAuthor(b.auteur))}</li>`,
    )
    .join('');

  const neighborLinks = tropeConfig.neighbors
    .map((neighborName) => {
      const target = featuredTropesMap.get(normalizeText(neighborName));
      const href = target
        ? `${BASE_PATH}tropes/${encodeURIComponent(target.slug)}`
        : `${BASE_PATH}catalogue?trope=${encodeURIComponent(neighborName)}`;
      return `<li><a href="${href}">${escapeHtml(neighborName)}</a></li>`;
    })
    .join('');

  return [
    '<main style="max-width:960px;margin:0 auto;padding:32px 20px;font-family:Georgia,serif;color:#141A24;">',
    `<p><a href="${BASE_PATH}catalogue">← Explorer tout le catalogue ${escapeHtml(SITE_NAME)}</a></p>`,
    `<h1>Romans ${escapeHtml(tropeConfig.trope)} (${books.length})</h1>`,
    `<p>${escapeHtml(tropeConfig.intro)}</p>`,
    `<section><h2>Tropes voisins</h2><ul>${neighborLinks}</ul></section>`,
    `<section><h2>Sélection de romans ${escapeHtml(tropeConfig.trope)}</h2><ul>${bookItems}</ul></section>`,
    '</main>',
  ].join('');
}

function writeHtmlFile(relativePath, html) {
  const targetPath = path.join(DIST_DIR, relativePath);
  fs.mkdirSync(path.dirname(targetPath), {recursive: true});
  fs.writeFileSync(targetPath, html, 'utf8');
}

function prerenderStatic() {
  if (!fs.existsSync(DIST_INDEX_PATH)) {
    throw new Error(`dist/index.html introuvable. Lancez vite build avant le pré-rendu.`);
  }
  if (!fs.existsSync(LIBRARY_JSON_PATH)) {
    throw new Error(`Catalogue introuvable : ${LIBRARY_JSON_PATH}`);
  }
  if (!fs.existsSync(FEATURED_TROPES_PATH)) {
    throw new Error(`Fichier featuredTropes.json introuvable : ${FEATURED_TROPES_PATH}`);
  }

  const templateHtml = fs.readFileSync(DIST_INDEX_PATH, 'utf8');

  // Lecture seule stricte de public/data/bibliotheque.json
  const parsedLibrary = JSON.parse(fs.readFileSync(LIBRARY_JSON_PATH, 'utf8'));
  const livres = Array.isArray(parsedLibrary)
    ? parsedLibrary
    : Array.isArray(parsedLibrary?.livres)
      ? parsedLibrary.livres
      : [];

  const featuredTropes = JSON.parse(fs.readFileSync(FEATURED_TROPES_PATH, 'utf8'));
  const featuredTropesMap = new Map(
    featuredTropes.map((item) => [normalizeText(item.trope), item]),
  );

  const totalCountFormatted = livres.length.toLocaleString('fr-FR');

  // 1. Pré-rendu des pages principales statiques
  const mainPages = [
    {
      slug: 'catalogue',
      dataPage: 'catalogue',
      title: `Catalogue Fantasy & Romantasy (${totalCountFormatted} romans) | ${SITE_NAME}`,
      description: `Filtrez ${totalCountFormatted} romans Fantasy, Romantasy, Dark Fantasy, Cozy Fantasy et Young Adult par tropes, ambiances, créatures, géographies et avertissements.`,
    },
    {
      slug: 'quiz',
      dataPage: 'quiz',
      title: `Quiz lecture Fantasy & Romantasy (1 min) | ${SITE_NAME}`,
      description:
        'Trouvez votre prochaine lecture Fantasy ou Romantasy en 5 questions rapides selon votre ambiance, vos tropes favoris, votre niveau de romance et vos préférences.',
    },
    {
      slug: 'nouveautes',
      dataPage: 'nouveautes',
      title: `Derniers ajouts au catalogue | ${SITE_NAME}`,
      description:
        'Découvrez les derniers romans Fantasy, Romantasy, Dark Fantasy, Cozy Fantasy et Young Adult ajoutés au catalogue Pick My Next Read au cours des 60 derniers jours.',
    },
    {
      slug: 'grimoire',
      dataPage: 'grimoire',
      title: `Le Grimoire des Genres & Tropes Fantasy | ${SITE_NAME}`,
      description:
        'Explorez la cartographie des genres, sous-genres, tropes, créatures et ambiances de la fantasy et de la romantasy sur Pick My Next Read.',
    },
    {
      slug: 'editeurs',
      dataPage: 'editeurs',
      title: `Maisons d’édition Fantasy & Romantasy | ${SITE_NAME}`,
      description:
        'Parcourez les maisons d’édition spécialisées, collections romantasy et éditeurs de l’imaginaire représentés dans la bibliothèque Pick My Next Read.',
    },
    {
      slug: 'coulisses',
      dataPage: 'coulisses',
      title: `Coulisses du livre & dossiers éditoriaux | ${SITE_NAME}`,
      description:
        'Dossiers thématiques, repères et coulisses de l’édition fantasy et romantasy francophone sur Pick My Next Read.',
    },
    {
      slug: 'ma-liste',
      dataPage: 'ma-liste',
      title: `Ma liste de lectures à découvrir | ${SITE_NAME}`,
      description:
        'Retrouvez et partagez votre pile à lire personnelle constituée dans le catalogue Fantasy & Romantasy Pick My Next Read.',
      robots: 'noindex, follow',
    },
    {
      slug: 'a-propos',
      dataPage: 'a-propos',
      title: `À propos de ${SITE_NAME}`,
      description:
        'Découvrez l’histoire et la démarche éditoriale de Pick My Next Read, bibliothèque personnelle de recommandations fantasy et romantasy en français.',
    },
    {
      slug: 'mentions-legales',
      dataPage: 'mentions-legales',
      title: `Mentions légales | ${SITE_NAME}`,
      description: `Mentions légales du site ${SITE_NAME}.`,
    },
    {
      slug: 'confidentialite',
      dataPage: 'confidentialite',
      title: `Politique de confidentialité | ${SITE_NAME}`,
      description: `Politique de confidentialité et gestion locale des préférences sur ${SITE_NAME}.`,
    },
    {
      slug: 'contact',
      dataPage: 'contact',
      title: `Contact | ${SITE_NAME}`,
      description: `Contacter la créatrice de ${SITE_NAME} pour suggérer un roman ou signaler une correction.`,
    },
  ];

  for (const page of mainPages) {
    const canonicalUrl = `${SITE_URL}${page.slug}`;
    const html = renderHtmlPage(templateHtml, {
      title: page.title,
      description: page.description,
      canonicalUrl,
      ogType: 'website',
      robots: page.robots,
      dataPage: page.dataPage,
      rootInnerHtml: `<main style="max-width:860px;margin:0 auto;padding:32px 20px;font-family:Georgia,serif;color:#141A24;"><h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.description)}</p></main>`,
    });
    writeHtmlFile(path.join(page.slug, 'index.html'), html);
  }

  // 2. Pré-rendu des 10 pages tropes (/tropes/<slug>/index.html)
  let tropePagesCount = 0;
  for (const tropeConfig of featuredTropes) {
    const normTrope = normalizeText(tropeConfig.trope);
    const matchingBooks = livres
      .filter((livre) =>
        (livre.tropes ?? []).some((t) => normalizeText(t) === normTrope),
      )
      .sort(compareBooksByAuthorSagaTome);

    const firstWithCover = matchingBooks.find((b) => Boolean(b.couverture?.trim()));
    const coverUrl = resolveAbsoluteCoverUrl(firstWithCover?.couverture);
    const canonicalUrl = `${SITE_URL}tropes/${encodeURIComponent(tropeConfig.slug)}`;

    const collectionJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Romans ${tropeConfig.trope} — ${SITE_NAME}`,
      description: tropeConfig.intro,
      url: canonicalUrl,
      inLanguage: 'fr-FR',
      isPartOf: {
        '@type': 'WebSite',
        name: SITE_NAME,
        url: SITE_URL,
      },
      numberOfItems: matchingBooks.length,
    };
    if (coverUrl) {
      collectionJsonLd.primaryImageOfPage = coverUrl;
    }

    const html = renderHtmlPage(templateHtml, {
      title: tropeConfig.seoTitle,
      description: truncateMetaDescription(tropeConfig.seoDescription, 155),
      canonicalUrl,
      ogType: 'website',
      imageUrl: coverUrl,
      imageAlt: `Sélection de romans ${tropeConfig.trope} sur ${SITE_NAME}`,
      jsonLd: collectionJsonLd,
      dataPage: 'trope',
      rootInnerHtml: buildTropeFallbackHtml(
        tropeConfig,
        matchingBooks,
        featuredTropesMap,
      ),
    });

    writeHtmlFile(path.join('tropes', tropeConfig.slug, 'index.html'), html);
    tropePagesCount += 1;
  }

  // 3. Pré-rendu des 1 536 fiches livres (/livre/<id>/index.html)
  const seenIds = new Set();
  let bookPagesCount = 0;
  let relativeCoversResolved = 0;

  for (const livre of livres) {
    const id = typeof livre?.id === 'string' ? livre.id.trim() : '';
    if (!id || seenIds.has(id) || id.includes('/') || id.includes('\\') || id.includes('..')) {
      continue;
    }
    seenIds.add(id);

    const cleanTitle = formatCleanBookTitle(livre.titre);
    const author = formatPublicAuthor(livre.auteur);
    const title = `${cleanTitle} de ${author} — tropes, ambiance, avertissements | ${SITE_NAME}`;
    const description = buildBookMetaDescription(livre);
    const canonicalUrl = `${SITE_URL}livre/${encodeURIComponent(id)}`;
    const rawCover = typeof livre.couverture === 'string' ? livre.couverture.trim() : '';
    if (rawCover && !/^https?:\/\//i.test(rawCover)) {
      relativeCoversResolved += 1;
    }
    const coverUrl = resolveAbsoluteCoverUrl(rawCover);
    const bookJsonLd = buildBookJsonLd(livre, canonicalUrl, coverUrl);

    const html = renderHtmlPage(templateHtml, {
      title,
      description,
      canonicalUrl,
      ogType: 'book',
      imageUrl: coverUrl,
      imageAlt: `Couverture de ${cleanTitle} de ${author}`,
      jsonLd: bookJsonLd,
      dataPage: 'livre',
      rootInnerHtml: buildBookFallbackHtml(livre, coverUrl),
    });

    writeHtmlFile(path.join('livre', id, 'index.html'), html);
    bookPagesCount += 1;
  }

  // 4. Redirections statiques propres pour anciens slugs corrigés (GitHub Pages)
  const legacyBookRedirects = [
    {
      oldId: 'assistant-to-the-villain-tome-1-assistant-to-the-villain',
      newId: 'assistant-to-the-villain-tome-1',
    },
  ];

  for (const {oldId, newId} of legacyBookRedirects) {
    const targetPath = `${BASE_PATH}livre/${encodeURIComponent(newId)}`;
    const canonicalUrl = `${SITE_URL}livre/${encodeURIComponent(newId)}`;
    const redirectHtml = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="robots" content="noindex, follow" />
    <title>Redirection — ${escapeHtml(SITE_NAME)}</title>
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta http-equiv="refresh" content="0; url=${escapeHtml(targetPath)}" />
    <script>window.location.replace(${JSON.stringify(targetPath)});</script>
  </head>
  <body style="font-family:Georgia,serif;color:#141A24;background:#F8F5EE;padding:32px 20px;max-width:720px;margin:0 auto;">
    <p>Cette fiche a été déplacée vers <a href="${escapeHtml(targetPath)}">${escapeHtml(canonicalUrl)}</a>.</p>
  </body>
</html>
`;
    writeHtmlFile(path.join('livre', oldId, 'index.html'), redirectHtml);
  }

  console.log(
    `[prerender] Pré-rendu statique terminé : ${mainPages.length} pages principales + ${tropePagesCount} pages tropes + ${bookPagesCount} fiches livres + ${legacyBookRedirects.length} redirection(s) (${relativeCoversResolved} couvertures relatives résolues en URL absolues).`,
  );
}

prerenderStatic();
