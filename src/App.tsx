import React from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {Layout} from './components/Layout';
import {LibraryProvider} from './context/LibraryContext';
import {ReadingListProvider} from './context/ReadingListContext';
import {getRouterBasename, RouterProvider} from './context/RouterContext';
import {AboutPage} from './pages/AboutPage';
import {AdminPage} from './pages/AdminPage';
import {BookDetailPage} from './pages/BookDetailPage';
import {CataloguePage} from './pages/CataloguePage';
import {ConfidentialitePage} from './pages/ConfidentialitePage';
import {ContactPage} from './pages/ContactPage';
import {CoulissesPage} from './pages/CoulissesPage';
import {GrimoirePage} from './pages/GrimoirePage';
import {HomePage} from './pages/HomePage';
import {MentionsLegalesPage} from './pages/MentionsLegalesPage';
import {MyListPage} from './pages/MyListPage';
import {NewArrivalsPage} from './pages/NewArrivalsPage';
import {PublishersPage} from './pages/PublishersPage';
import {QuizPage} from './pages/QuizPage';
import {TropePage} from './pages/TropePage';

const LEGACY_BOOK_ID_REDIRECTS: Record<string, string> = {
  'assistant-to-the-villain-tome-1-assistant-to-the-villain':
    'assistant-to-the-villain-tome-1',
};

function LegacyBookHtmlRedirect() {
  const location = useLocation();
  const id = new URLSearchParams(location.search).get('id');
  if (id) {
    const canonicalId = LEGACY_BOOK_ID_REDIRECTS[id] ?? id;
    return <Navigate to={`/livre/${encodeURIComponent(canonicalId)}`} replace />;
  }
  return <Navigate to="/catalogue" replace />;
}

function LegacyCatalogueHtmlRedirect() {
  const location = useLocation();
  return <Navigate to={`/catalogue${location.search}`} replace />;
}

function LegacyMyListHtmlRedirect() {
  const location = useLocation();
  return <Navigate to={`/ma-liste${location.search}`} replace />;
}

export default function App() {
  const basename = getRouterBasename();

  return (
    <LibraryProvider>
      <ReadingListProvider>
        <BrowserRouter basename={basename}>
          <RouterProvider>
            <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/catalogue" element={<CataloguePage />} />
                <Route
                  path="/livre/assistant-to-the-villain-tome-1-assistant-to-the-villain"
                  element={<Navigate to="/livre/assistant-to-the-villain-tome-1" replace />}
                />
                <Route path="/livre/:id" element={<BookDetailPage />} />
                <Route path="/livre" element={<BookDetailPage />} />
                <Route path="/tropes/:slug" element={<TropePage />} />
                <Route path="/tropes" element={<Navigate to="/catalogue" replace />} />
                <Route path="/nouveautes" element={<NewArrivalsPage />} />
                <Route path="/grimoire" element={<GrimoirePage />} />
                <Route path="/editeurs" element={<PublishersPage />} />
                <Route path="/coulisses" element={<CoulissesPage />} />
                <Route path="/ma-liste" element={<MyListPage />} />
                <Route path="/quiz" element={<QuizPage />} />
                <Route path="/a-propos" element={<AboutPage />} />
                <Route path="/mentions-legales" element={<MentionsLegalesPage />} />
                <Route path="/confidentialite" element={<ConfidentialitePage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/admin" element={<AdminPage />} />

                {/* Backwards-compatible redirects from former .html paths */}
                <Route path="/index.html" element={<Navigate to="/" replace />} />
                <Route path="/catalogue.html" element={<LegacyCatalogueHtmlRedirect />} />
                <Route path="/livre.html" element={<LegacyBookHtmlRedirect />} />
                <Route path="/nouveautes.html" element={<Navigate to="/nouveautes" replace />} />
                <Route path="/grimoire.html" element={<Navigate to="/grimoire" replace />} />
                <Route path="/editeurs.html" element={<Navigate to="/editeurs" replace />} />
                <Route path="/coulisses.html" element={<Navigate to="/coulisses" replace />} />
                <Route path="/ma-liste.html" element={<LegacyMyListHtmlRedirect />} />
                <Route path="/quiz.html" element={<Navigate to="/quiz" replace />} />
                <Route path="/a-propos.html" element={<Navigate to="/a-propos" replace />} />
                <Route
                  path="/mentions-legales.html"
                  element={<Navigate to="/mentions-legales" replace />}
                />
                <Route
                  path="/confidentialite.html"
                  element={<Navigate to="/confidentialite" replace />}
                />
                <Route path="/contact.html" element={<Navigate to="/contact" replace />} />
                <Route path="/admin.html" element={<Navigate to="/admin" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </RouterProvider>
        </BrowserRouter>
      </ReadingListProvider>
    </LibraryProvider>
  );
}
