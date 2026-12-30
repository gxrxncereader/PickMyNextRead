import React from 'react';
import {
  CrownFolioDivider,
  KeyAndVinesDivider,
} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useSEO} from '../hooks/useSEO';

const LINK_CLASS =
  'text-[#4E1D2B] underline decoration-[#C8A252] underline-offset-4 hover:text-[#152238] transition-colors';

const EMAIL = 'garance.sanchezd@gmail.com';
const INSTAGRAM_URL = 'https://www.instagram.com/gxrxnce_reader/';
const INSTAGRAM_HANDLE = '@gxrxnce_reader';

interface LegalSection {
  eyebrow: string;
  title: string;
  accent: string;
  body: React.ReactNode;
}

const SECTIONS: LegalSection[] = [
  {
    eyebrow: 'Section I · Éditeur du site',
    title: 'Édition du site',
    accent: 'text-[#4E1D2B]',
    body: (
      <>
        Le site Pick My Next Read est édité à titre personnel et non professionnel par
        Garance, créatrice du compte Instagram{' '}
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={LINK_CLASS}
        >
          {INSTAGRAM_HANDLE}
        </a>
        .
        {'\n'}
        Contact :{' '}
        <a href={`mailto:${EMAIL}`} className={LINK_CLASS}>
          {EMAIL}
        </a>{' '}
        — Instagram :{' '}
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={LINK_CLASS}
        >
          {INSTAGRAM_HANDLE}
        </a>
        .
        {'\n'}
        Directrice de la publication : Garance.
      </>
    ),
  },
  {
    eyebrow: 'Section II · Hébergement',
    title: 'Hébergeur',
    accent: 'text-[#1B3B2B]',
    body: (
      <>
        Le site est hébergé par GitHub Pages, service de GitHub, Inc., 88 Colin P.
        Kelly Jr. Street, San Francisco, CA 94107, États-Unis.
        {'\n'}
        Site de l&apos;hébergeur :{' '}
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className={LINK_CLASS}
        >
          github.com
        </a>
        .
      </>
    ),
  },
  {
    eyebrow: 'Section III · Propriété intellectuelle',
    title: 'Droits d’auteur & contenus',
    accent: 'text-[#4E1D2B]',
    body: (
      <>
        Les textes originaux du site (présentations, classifications, sélections, coups
        de cœur) sont la propriété de l&apos;éditrice. Les titres de livres, noms
        d&apos;auteurs et d&apos;autrices, noms de maisons d&apos;édition, résumés
        officiels et couvertures reproduits sur les fiches restent la propriété de leurs
        titulaires respectifs (éditeurs, auteurs, illustrateurs) et sont présentés à
        titre d&apos;information et de recommandation de lecture. Toute reproduction des
        contenus originaux du site sans autorisation est interdite. Si vous êtes
        titulaire de droits sur un contenu présent sur le site et souhaitez sa
        modification ou son retrait, écrivez à{' '}
        <a href={`mailto:${EMAIL}`} className={LINK_CLASS}>
          {EMAIL}
        </a>{' '}
        : votre demande sera traitée rapidement.
      </>
    ),
  },
  {
    eyebrow: 'Section IV · Responsabilité',
    title: 'Limitation de responsabilité',
    accent: 'text-[#1B3B2B]',
    body: (
      <>
        Les informations du catalogue (classifications, tropes, ambiances, niveau spicy,
        avertissements de contenu) sont établies de bonne foi à partir des informations
        publiques des éditeurs et des bases bibliographiques ; elles peuvent contenir
        des erreurs ou des appréciations subjectives et ne remplacent pas les
        informations officielles des éditeurs. L&apos;éditrice ne saurait être tenue
        responsable d&apos;une erreur, d&apos;une omission ou d&apos;une indisponibilité
        du site. Le site peut contenir des liens vers des sites externes (librairies,
        éditeurs, Instagram) dont l&apos;éditrice ne contrôle pas le contenu. Certains
        liens vers des librairies pourront à l&apos;avenir être des liens affiliés : le
        prix payé par l&apos;acheteuse ou l&apos;acheteur reste strictement identique
        (prix unique du livre en France), et cette affiliation sera signalée sur le site
        le cas échéant.
      </>
    ),
  },
];

export function MentionsLegalesPage() {
  useSEO({
    title: 'Mentions légales — Pick My Next Read',
    description:
      'Mentions légales du catalogue littéraire indépendant Pick My Next Read.',
    path: 'mentions-legales',
  });

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* Midnight Blue Header Band with Sculpted Golden Arch */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 text-center">
          <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
            Informations réglementaires
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
            Mentions <span className="italic font-normal text-[#DFC07A]">légales</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-serif text-base text-[#EAE3D2]/85">
            Pick My Next Read est un catalogue littéraire personnel et gratuit, créé
            pour aider les lectrices et lecteurs de fantasy, romantasy et romance à
            trouver leur prochaine lecture grâce à un classement par genres, tropes,
            ambiances, géographie, créatures, niveau spicy et avertissements de contenu.
          </p>
          <CrownFolioDivider tone="gold" className="mt-7" />
        </div>
        <MidnightArchTransition bottomFill="#F8F5EE" />
      </section>

      {/* Main Content on Light Parchment */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <article className="folio-frame-light bg-[#FCFBF7] p-6 sm:p-11">
          {SECTIONS.map((section, index) => (
            <React.Fragment key={section.eyebrow}>
              {index > 0 && (
                <KeyAndVinesDivider tone="ink" className="my-8 sm:my-9 opacity-70" />
              )}
              <div>
                <p
                  className={`font-serif text-xs italic tracking-[0.14em] ${section.accent}`}
                >
                  {section.eyebrow}
                </p>
                <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-semibold text-[#141A24]">
                  {section.title}
                </h2>
                <p className="mt-4 max-w-prose font-serif text-[15px] sm:text-base leading-[1.85] text-[#232B38] whitespace-pre-line">
                  {section.body}
                </p>
              </div>
            </React.Fragment>
          ))}
        </article>
      </section>
    </div>
  );
}
