import React, {useEffect, useState} from 'react';
import {Heart, Menu, X} from 'lucide-react';
import {useLibrary} from '../context/LibraryContext';
import {useReadingList} from '../context/ReadingListContext';
import {useRouter} from '../context/RouterContext';
import {FEATURED_TROPES} from '../data/featuredTropes';
import {PageId} from '../types/library';
import {BotanicalSideVines} from './ornaments/BotanicalSideVines';
import {KeyAndVinesDivider} from './ornaments/EngravedDividers';

const NAV_ITEMS: {id: PageId; label: string}[] = [
  {id: 'accueil', label: 'Accueil'},
  {id: 'catalogue', label: 'Catalogue'},
  {id: 'nouveautes', label: 'Nouveautés'},
  {id: 'grimoire', label: 'Grimoire'},
  {id: 'editeurs', label: 'Maisons d’édition'},
  {id: 'coulisses', label: 'Coulisses du livre'},
  {id: 'a-propos', label: 'À propos'},
];

const LEGAL_ITEMS: {id: PageId; label: string}[] = [
  {id: 'mentions-legales', label: 'Mentions légales'},
  {id: 'confidentialite', label: 'Confidentialité'},
  {id: 'contact', label: 'Contact'},
];

export function Layout({children}: {children: React.ReactNode}) {
  const {route, navigate, hrefFor} = useRouter();
  const {data} = useLibrary();
  const {count: readingListCount} = useReadingList();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [route.page, route.bookId, route.tropeSlug]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleNav = (e: React.MouseEvent, page: PageId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigate(page);
  };

  const isMyListActive = route.page === 'ma-liste';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EE] text-[#141A24]">
      {/* Clean Editorial Top Bar in Midnight Blue & Aged Brass */}
      <header className="sticky top-0 z-40 border-b border-[#C8A252]/35 bg-[#0D1626]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 lg:gap-5 px-4 sm:px-6 lg:px-8">
          {/* Brand Wordmark */}
          <a
            href={hrefFor('accueil')}
            onClick={(e) => handleNav(e, 'accueil')}
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#F8F5EE] hover:text-[#DFC07A] transition-colors whitespace-nowrap shrink-0"
          >
            Pick My <span className="italic font-normal text-[#DFC07A]">Next Read</span>
          </a>

          {/* Primary Desktop Navigation + Personal Reading List Counter */}
          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center lg:gap-4 xl:gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                route.page === item.id ||
                (item.id === 'catalogue' &&
                  (route.page === 'livre' || route.page === 'trope'));
              return (
                <a
                  key={item.id}
                  href={hrefFor(item.id)}
                  onClick={(e) => handleNav(e, item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1 font-serif text-[13px] xl:text-sm tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#DFC07A]'
                      : 'text-[#EAE3D2]/85 hover:text-[#F8F5EE]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#C8A252]"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}

            <a
              href={hrefFor('ma-liste')}
              onClick={(e) => handleNav(e, 'ma-liste')}
              aria-current={isMyListActive ? 'page' : undefined}
              aria-label={`Ma liste (${readingListCount} ${
                readingListCount > 1 ? 'livres' : 'livre'
              })`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-serif text-[13px] xl:text-sm tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                isMyListActive
                  ? 'border-[#DFC07A] bg-[#4E1D2B] text-[#F8F5EE]'
                  : 'border-[#C8A252]/50 bg-[#152238]/75 text-[#EAE3D2] hover:border-[#DFC07A] hover:text-[#F8F5EE]'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 shrink-0 ${
                  readingListCount > 0 || isMyListActive
                    ? 'fill-[#DFC07A] text-[#DFC07A]'
                    : 'text-[#DFC07A]'
                }`}
                aria-hidden="true"
              />
              <span>Ma liste</span>
              <span
                className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular-nums ${
                  readingListCount > 0
                    ? 'bg-[#C8A252] text-[#0D1626]'
                    : 'bg-[#0D1626]/70 text-[#EAE3D2]/75'
                }`}
              >
                {readingListCount}
              </span>
            </a>
          </nav>

          {/* Mobile & Tablet Quick Reading-List Link + Hamburger Toggle */}
          <div className="flex lg:hidden items-center gap-2">
            <a
              href={hrefFor('ma-liste')}
              onClick={(e) => handleNav(e, 'ma-liste')}
              aria-current={isMyListActive ? 'page' : undefined}
              aria-label={`Ma liste (${readingListCount} ${
                readingListCount > 1 ? 'livres' : 'livre'
              })`}
              className={`inline-flex h-11 items-center gap-1.5 rounded-[6px] border px-2.5 sm:px-3 font-serif text-xs transition-colors whitespace-nowrap ${
                isMyListActive
                  ? 'border-[#DFC07A] bg-[#4E1D2B] text-[#F8F5EE]'
                  : 'border-[#C8A252]/45 bg-[#152238]/60 text-[#F8F5EE] hover:border-[#DFC07A] hover:bg-[#152238]'
              }`}
            >
              <Heart
                className={`h-4 w-4 shrink-0 ${
                  readingListCount > 0 || isMyListActive
                    ? 'fill-[#DFC07A] text-[#DFC07A]'
                    : 'text-[#DFC07A]'
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline text-[#EAE3D2]">Ma liste</span>
              <span
                className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular-nums ${
                  readingListCount > 0
                    ? 'bg-[#C8A252] text-[#0D1626]'
                    : 'bg-[#0D1626]/70 text-[#EAE3D2]/80'
                }`}
              >
                {readingListCount}
              </span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="inline-flex h-11 items-center gap-2 rounded-[6px] border border-[#C8A252]/45 bg-[#152238]/60 px-3 text-[#F8F5EE] hover:border-[#DFC07A] hover:bg-[#152238] transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline font-serif text-xs tracking-wide text-[#EAE3D2]">
                {mobileMenuOpen ? 'Fermer' : 'Menu'}
              </span>
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Airy Mobile & Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-x-0 top-16 bottom-0 z-30 bg-[#09101D]/65 backdrop-blur-[2px] lg:hidden"
            />
            <nav
              id="mobile-navigation-drawer"
              aria-label="Navigation mobile et tablette"
              className="relative z-40 lg:hidden border-t border-[#C8A252]/30 bg-[#0D1626] px-5 sm:px-8 py-5 shadow-[0_24px_48px_-16px_rgba(9,16,29,0.75)]"
            >
              <div className="mx-auto max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-2">
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    route.page === item.id ||
                    (item.id === 'catalogue' &&
                      (route.page === 'livre' || route.page === 'trope'));
                  return (
                    <a
                      key={item.id}
                      href={hrefFor(item.id)}
                      onClick={(e) => handleNav(e, item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-[46px] items-center justify-between rounded-[8px] px-4 font-serif text-[15px] transition-colors ${
                        isActive
                          ? 'bg-[#152238] text-[#DFC07A] border border-[#C8A252]/45 font-medium'
                          : 'border border-transparent text-[#EAE3D2] hover:bg-[#152238]/75 hover:text-[#F8F5EE]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rotate-45 bg-[#C8A252]"
                        />
                      )}
                    </a>
                  );
                })}

                <a
                  href={hrefFor('ma-liste')}
                  onClick={(e) => handleNav(e, 'ma-liste')}
                  aria-current={isMyListActive ? 'page' : undefined}
                  className={`flex min-h-[46px] items-center justify-between rounded-[8px] px-4 font-serif text-[15px] transition-colors ${
                    isMyListActive
                      ? 'bg-[#4E1D2B] text-[#F8F5EE] border border-[#DFC07A]/65 font-medium'
                      : 'border border-[#C8A252]/35 bg-[#152238]/55 text-[#EAE3D2] hover:bg-[#152238] hover:text-[#F8F5EE]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Heart
                      className={`h-4 w-4 ${
                        readingListCount > 0 || isMyListActive
                          ? 'fill-[#DFC07A] text-[#DFC07A]'
                          : 'text-[#DFC07A]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Ma liste</span>
                  </span>
                  <span
                    className={`inline-flex min-w-[24px] items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                      readingListCount > 0
                        ? 'bg-[#C8A252] text-[#0D1626]'
                        : 'bg-[#0D1626]/70 text-[#EAE3D2]/80'
                    }`}
                  >
                    {readingListCount}
                  </span>
                </a>
              </div>
            </nav>
          </>
        )}
      </header>

      {/* Delicate botanical vines along desktop viewport margins */}
      <BotanicalSideVines />

      {/* Main Page Content */}
      <main className="relative z-20 flex-1">{children}</main>

      {/* Editorial Colophon Footer in Midnight Blue & Brass */}
      <footer className="relative z-20 border-t border-[#C8A252]/35 bg-[#0D1626] text-[#EAE3D2]/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <KeyAndVinesDivider tone="gold" className="mb-10 opacity-85" />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:items-start">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#F8F5EE]">
                Pick My <span className="italic font-normal text-[#DFC07A]">Next Read</span>
              </h2>
              <p className="mt-2.5 max-w-sm font-serif text-sm leading-relaxed text-[#EAE3D2]/75">
                Catalogue littéraire personnel consacré à la fantasy, à la romantasy et
                aux mondes imaginaires, classé par genres, tropes, ambiances et géographie.
              </p>
            </div>

            <div className="md:justify-self-center">
              <h3 className="font-display text-base font-medium text-[#DFC07A]">
                Navigation
              </h3>
              <ul className="mt-3 space-y-2 font-serif text-sm">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={hrefFor(item.id)}
                      onClick={(e) => handleNav(e, item.id)}
                      className="text-[#EAE3D2]/80 hover:text-[#DFC07A] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={hrefFor('ma-liste')}
                    onClick={(e) => handleNav(e, 'ma-liste')}
                    className="inline-flex items-center gap-1.5 text-[#EAE3D2]/80 hover:text-[#DFC07A] transition-colors"
                  >
                    <span>Ma liste</span>
                    {readingListCount > 0 && (
                      <span className="text-xs text-[#DFC07A] tabular-nums">
                        ({readingListCount})
                      </span>
                    )}
                  </a>
                </li>
                <li>
                  <a
                    href={hrefFor('quiz')}
                    onClick={(e) => handleNav(e, 'quiz')}
                    className="text-[#EAE3D2]/80 hover:text-[#DFC07A] transition-colors"
                  >
                    Quiz lecture (1 min)
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:justify-self-end">
              <h3 className="font-display text-base font-medium text-[#DFC07A]">
                Suivre les lectures
              </h3>
              <p className="mt-3 font-serif text-sm text-[#EAE3D2]/75">
                Retrouvez les chroniques et lectures du moment sur Instagram :
              </p>
              <a
                href={data.aPropos.instagramUrl || 'https://www.instagram.com/gxrxnce_reader/'}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 border-b border-[#C8A252]/65 pb-0.5 font-serif text-sm font-medium text-[#DFC07A] hover:text-[#F8F5EE] hover:border-[#F8F5EE] transition-colors"
              >
                {data.aPropos.instagramHandle || '@gxrxnce_reader'}
              </a>
            </div>
          </div>

          <div className="mt-10 border-t border-[#C8A252]/20 pt-6">
            <p className="font-display text-sm font-medium text-[#DFC07A]">
              Guides par tropes
            </p>
            <nav
              aria-label="Guides des tropes populaires"
              className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 font-serif text-xs"
            >
              {FEATURED_TROPES.map((item) => {
                const isActive =
                  route.page === 'trope' && route.tropeSlug === item.slug;
                return (
                  <a
                    key={item.slug}
                    href={hrefFor('trope', item.slug)}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => {
                      if (
                        e.metaKey ||
                        e.ctrlKey ||
                        e.shiftKey ||
                        e.altKey ||
                        e.button !== 0
                      ) {
                        return;
                      }
                      e.preventDefault();
                      setMobileMenuOpen(false);
                      navigate('trope', {tropeSlug: item.slug});
                    }}
                    className={`py-0.5 transition-colors ${
                      isActive
                        ? 'text-[#DFC07A] underline underline-offset-4'
                        : 'text-[#EAE3D2]/75 hover:text-[#DFC07A]'
                    }`}
                  >
                    {item.trope}
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="mt-6 border-t border-[#C8A252]/20 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#EAE3D2]/60">
            <p>© {new Date().getFullYear()} Pick My Next Read</p>
            <nav
              aria-label="Informations légales"
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-serif"
            >
              {LEGAL_ITEMS.map((item) => {
                const isActive = route.page === item.id;
                return (
                  <a
                    key={item.id}
                    href={hrefFor(item.id)}
                    onClick={(e) => handleNav(e, item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`py-1 transition-colors ${
                      isActive
                        ? 'text-[#DFC07A] underline underline-offset-4'
                        : 'text-[#EAE3D2]/75 hover:text-[#DFC07A]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
            <div className="flex items-center gap-4">
              <span className="tabular-nums">
                {data.livres.length.toLocaleString('fr-FR')}{' '}
                {data.livres.length > 1 ? 'ouvrages répertoriés' : 'ouvrage répertorié'}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
