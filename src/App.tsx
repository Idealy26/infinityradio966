import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import PublicLayout from './components/PublicLayout';
import HomePage from './pages/HomePage';
import LivePage from './pages/LivePage';
import NewsPage from './pages/NewsPage';
import ArticlePage from './pages/ArticlePage';
import ShowsPage from './pages/ShowsPage';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';

// La console d'admin est chargée à part : les visiteurs ne téléchargent pas son code.
const AdminRoute = lazy(() => import('./admin/AdminRoute'));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<div style={{ minHeight: '100vh', background: '#07070D' }} />}>
              <AdminRoute />
            </Suspense>
          }
        />
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="live" element={<LivePage />} />
          <Route path="actualites" element={<NewsPage />} />
          <Route path="actualites/:id" element={<ArticlePage />} />
          <Route path="emissions" element={<ShowsPage />} />
          <Route path="a-propos" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
