import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import AppShell from '../components/AppShell';
import ProtectedRoute from '../components/ProtectedRoute';
import Loading from '../components/Loading';
import OfflinePage from '../pages/OfflinePage';

const HomePage = lazy(() => import('../pages/HomePage'));
const AboutPage = lazy(() => import('../pages/AboutPage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const SignupPage = lazy(() => import('../pages/SignupPage'));
const CatalogPage = lazy(() => import('../pages/CatalogPage'));
const PlantDetailsPage = lazy(() => import('../pages/PlantDetailsPage'));
const DashboardPage = lazy(() => import('../pages/DashboardPage'));
const SitesPage = lazy(() => import('../pages/SitesPage'));
const PlannerPage = lazy(() => import('../pages/PlannerPage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

export default function App() {
  return <BrowserRouter><Suspense fallback={<Loading label="Opening Canopy Commons" />}>
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
        <Route path="plants" element={<CatalogPage />} />
        <Route path="plants/:plantId" element={<PlantDetailsPage />} />
        <Route path="offline" element={<OfflinePage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="sites" element={<SitesPage />} />
          <Route path="planner" element={<PlannerPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  </Suspense></BrowserRouter>;
}
