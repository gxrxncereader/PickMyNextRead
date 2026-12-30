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

interface PrivacySection {
  eyebrow: string;
  title: string;
  accent: string;
  body: React.ReactNode;
}

const SECTIONS: PrivacySection[] = [
  {
    eyebrow: 'Section I · Collecte des données',
    title: 'Données personnelles',
    accent: 'text-[#4E1D2B]',
    body: (
      <>
        Le site ne demande aucune inscription, ne crée aucun compte et ne collecte
        aucune donnée personnelle lors de la navigation : pas de nom, pas d&apos;adresse
        e-mail, pas de profil. Si vous écrivez à l&apos;éditrice par e-mail ou via
        Instagram, les informations que vous transmettez volontairement sont utilisées
        uniquement pour répondre à votre message.
      </>
    ),
  },
  {
    eyebrow: 'Section II · Cookies & stockage local',
    title: 'Cookies et préférences navigateur',
    accent: 'text-[#1B3B2B]',
    body: (
      <>
        Le site n&apos;utilise aucun cookie publicitaire ni traceur de mesure
        d&apos;audience. La fonction « Ma liste » (favoris) utilise le stockage local de
        votre navigateur (localStorage) : vos livres favoris restent sur votre appareil,
        ne sont jamais transmis à l&apos;éditrice ni à des tiers, et peuvent être
        effacés à tout moment en vidant les données du site dans les réglages de votre
        navigateur. Si des services publicitaires ou de mesure devaient être ajoutés à
        l&apos;avenir, cette page serait mise à jour et votre consentement demandé
        lorsque la loi l&apos;exige.
      </>
    ),
  },
  {
    eyebrow: 'Section III · Services tiers',
    title: 'Liens et ressources externes',
    accent: 'text-[#4E1D2B]',
    body: (
      <>
        Le site est hébergé par GitHub Pages (GitHub, Inc., États-Unis) : comme tout
        hébergeur, GitHub enregistre des journaux techniques, dont l&apos;adresse IP des
        visiteurs, à des fins de sécurité et de fonctionnement du service, selon sa
        propre politique de confidentialité. Les liens externes (Instagram, librairies,
        éditeurs) mènent à des sites tiers soumis à leurs propres politiques de
        confidentialité.
      </>
    ),
  },
  {
    eyebrow: 'Section IV · Vos droits (RGPD)',
    title: 'Exercice de vos droits (RGPD)',
    accent: 'text-[#1B3B2B]',
    body: (
      <>
        Conformément au Règlement général sur la protection des données, vous disposez
        d&apos;un droit d&apos;accès, de rectification, d&apos;effacement et
        d&apos;opposition concernant vos données personnelles. Le site ne collectant pas
        de données personnelles, ces droits concernent principalement les messages que
        vous auriez envoyés à l&apos;éditrice : pour les exercer, écrivez à{' '}
        <a href={`mailto:${EMAIL}`} className={LINK_CLASS}>
          {EMAIL}
        </a>
        . Vous pouvez également introduire une réclamation auprès de la CNIL (
        <a
          href="https://www.cnil.fr"
          target="_blank"
          rel="noopener noreferrer"
          className={LINK_CLASS}
        >
          cnil.fr
        </a>
        ).
      </>
    ),
  },
];

export function ConfidentialitePage() {
  useSEO({
    title: 'Politique de confidentialité — Pick My Next Read',
    description:
      'Politique de confidentialité et protection des données personnelles sur Pick My Next Read.',
    path: 'confidentialite',
  });

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* Midnight Blue Header Band with Sculpted Golden Arch */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 text-center">
          <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
            Protection des données
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
            Politique de{' '}
            <span className="italic font-normal text-[#DFC07A]">confidentialité</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-serif text-base text-[#EAE3D2]/85">
            Pick My Next Read est conçu pour fonctionner sans compte utilisateur et sans
            collecte de données personnelles.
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
