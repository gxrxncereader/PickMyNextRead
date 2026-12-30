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

interface ContactSection {
  eyebrow: string;
  title: string;
  accent: string;
  body: React.ReactNode;
}

const SECTIONS: ContactSection[] = [
  {
    eyebrow: 'Section I · Écrire à la bibliothèque',
    title: 'Nous contacter',
    accent: 'text-[#4E1D2B]',
    body: (
      <>
        Par e-mail :{' '}
        <a href={`mailto:${EMAIL}`} className={LINK_CLASS}>
          {EMAIL}
        </a>
        {'\n'}
        Sur Instagram :{' '}
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={LINK_CLASS}
        >
          {INSTAGRAM_HANDLE}
        </a>{' '}
        (messages privés ouverts aux lectrices et lecteurs).
        {'\n'}
        Pour signaler une erreur sur une fiche (trope, avertissement de contenu,
        couverture, tome), précisez le titre du livre et la correction suggérée : chaque
        retour aide à améliorer le catalogue.
      </>
    ),
  },
  {
    eyebrow: "Section II · Maisons d'édition & auteurs",
    title: 'Échanges éditoriaux et presse',
    accent: 'text-[#1B3B2B]',
    body: (
      <>
        Maisons d&apos;édition, auteurs, autrices et attachés de presse : pour un
        service de presse, une nouveauté à référencer dans le catalogue, une correction
        de fiche ou une proposition de partenariat, écrivez à{' '}
        <a href={`mailto:${EMAIL}`} className={LINK_CLASS}>
          {EMAIL}
        </a>{' '}
        en précisant la maison, le titre et la date de parution. Le référencement dans
        le catalogue reste éditorial et gratuit ; aucun classement n&apos;est vendu.
      </>
    ),
  },
  {
    eyebrow: 'Section III · Délai de réponse',
    title: 'Suivi des messages',
    accent: 'text-[#4E1D2B]',
    body: (
      <>
        Pick My Next Read est un projet personnel tenu en parallèle d&apos;autres
        activités : les réponses peuvent prendre quelques jours, notamment pendant les
        périodes de voyage. Les demandes des maisons d&apos;édition liées à une parution
        imminente sont traitées en priorité si la date est précisée dans l&apos;objet du
        message.
      </>
    ),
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
            Une question, une suggestion de lecture, une erreur repérée sur une fiche,
            une envie de partenariat ? La bibliothèque vous répond.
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
