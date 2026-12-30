import React from 'react';
import {
  CrownFolioDivider,
  KeyAndVinesDivider,
} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useSEO} from '../hooks/useSEO';

const SECTIONS = [
  {
    eyebrow: 'Section I · Écrire à la bibliothèque',
    title: 'Nous contacter',
    accent: 'text-[#4E1D2B]',
    body: '[TEXTE À REMPLACER] Moyens de contact pour toute question, suggestion de lecture ou signalement sur une fiche du catalogue.',
  },
  {
    eyebrow: 'Section II · Maisons d’édition & auteurs',
    title: 'Échanges éditoriaux et presse',
    accent: 'text-[#1B3B2B]',
    body: '[TEXTE À REMPLACER] Informations de contact dédiées aux maisons d’édition, auteurs, autrices et demandes de partenariats.',
  },
  {
    eyebrow: 'Section III · Délai de réponse',
    title: 'Suivi des messages',
    accent: 'text-[#4E1D2B]',
    body: '[TEXTE À REMPLACER] Précisions sur les modalités et délais de réponse.',
  },
];

export function ContactPage() {
  useSEO({
    title: 'Contact — Pick My Next Read',
    description:
      'Contacter Pick My Next Read pour toute question, suggestion de roman ou demande éditoriale.',
    path: 'contact',
  });

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* Midnight Blue Header Band with Sculpted Golden Arch */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 text-center">
          <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
            Correspondance
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
            Prendre <span className="italic font-normal text-[#DFC07A]">contact</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-serif text-base text-[#EAE3D2]/85">
            [TEXTE À REMPLACER] Introduction de la page de contact.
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
