import { lazy } from 'react';
import { AppShell } from '@/components/layout/AppShell';

const HomePage = lazy(() => import('@/features/home/HomePage'));
const SectionPage = lazy(() => import('@/features/entries/SectionPage'));
const EntryPage = lazy(() => import('@/features/entries/EntryPage'));
const OsiPage = lazy(() => import('@/features/osi/OsiPage'));
const LabsPage = lazy(() => import('@/features/labs/LabsPage'));
const LabPlayPage = lazy(() => import('@/features/labs/LabPlayPage'));
const CryptoLabsPage = lazy(() => import('@/features/crypto/CryptoLabsPage'));
const CryptoLabPage = lazy(() => import('@/features/crypto/CryptoLabPage'));
const GlossaryPage = lazy(() => import('@/features/glossary/GlossaryPage'));
const ProfilePage = lazy(() => import('@/features/profile/ProfilePage'));
const IncidentsPage = lazy(() => import('@/features/incidents/IncidentsPage'));
const IncidentPlayPage = lazy(() => import('@/features/incidents/IncidentPlayPage'));
const CodeLibraryPage = lazy(() => import('@/features/code/CodeLibraryPage'));
const SavedPage = lazy(() => import('@/features/saved/SavedPage'));
const CertificatePage = lazy(() => import('@/features/certificate/CertificatePage'));
const AdminPage = lazy(() => import('@/features/admin/AdminPage'));
const GamesPage = lazy(() => import('@/features/games/GamesPage'));
const PhishGame = lazy(() => import('@/features/games/PhishGame'));
const MatchGame = lazy(() => import('@/features/games/MatchGame'));
const BlitzGame = lazy(() => import('@/features/games/BlitzGame'));
const CrackGame = lazy(() => import('@/features/games/CrackGame'));
const PasswordGame = lazy(() => import('@/features/games/PasswordGame'));
const VulnGame = lazy(() => import('@/features/games/VulnGame'));
const FirewallGame = lazy(() => import('@/features/games/FirewallGame'));
const QuizPage = lazy(() => import('@/features/test/QuizPage'));
const PathsPage = lazy(() => import('@/features/paths/PathsPage'));
const ModuleTestPage = lazy(() => import('@/features/paths/ModuleTestPage'));
const TrackPage = lazy(() => import('@/features/paths/TrackPage'));
const CtfArenaPage = lazy(() => import('@/features/ctf/CtfArenaPage'));
const CtfChallengePage = lazy(() => import('@/features/ctf/CtfChallengePage'));
const RoadmapPage = lazy(() => import('@/features/roadmap/RoadmapPage'));
const StartPage = lazy(() => import('@/features/start/StartPage'));
const ChangesPage = lazy(() => import('@/features/changes/ChangesPage'));
const NotFoundPage = lazy(() => import('@/features/NotFoundPage'));

export const routes = [
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/bolim/:slug', element: <SectionPage /> },
      { path: '/mavzu/:id', element: <EntryPage /> },
      { path: '/osi', element: <OsiPage /> },
      { path: '/amaliyot', element: <LabsPage /> },
      { path: '/amaliyot/:id', element: <LabPlayPage /> },
      { path: '/kripto', element: <CryptoLabsPage /> },
      { path: '/kripto/:id', element: <CryptoLabPage /> },
      { path: '/hodisa', element: <IncidentsPage /> },
      { path: '/hodisa/:id', element: <IncidentPlayPage /> },
      { path: '/yangiliklar', element: <ChangesPage /> },
      { path: '/test', element: <QuizPage /> },
      { path: '/ctf', element: <CtfArenaPage /> },
      { path: '/ctf/:id', element: <CtfChallengePage /> },
      { path: '/yol-xaritasi', element: <RoadmapPage /> },
      { path: '/boshlash', element: <StartPage /> },
      { path: '/yollar', element: <PathsPage /> },
      { path: '/yollar/:trackId', element: <TrackPage /> },
      { path: '/yollar/:trackId/:moduleId/test', element: <ModuleTestPage /> },
      { path: '/oyin', element: <GamesPage /> },
      { path: '/oyin/fishing', element: <PhishGame /> },
      { path: '/oyin/juftlik', element: <MatchGame /> },
      { path: '/oyin/blitz', element: <BlitzGame /> },
      { path: '/oyin/shifr', element: <CrackGame /> },
      { path: '/oyin/parol', element: <PasswordGame /> },
      { path: '/oyin/zaiflik', element: <VulnGame /> },
      { path: '/oyin/firewall', element: <FirewallGame /> },
      { path: '/kod', element: <CodeLibraryPage /> },
      { path: '/saqlangan', element: <SavedPage /> },
      { path: '/admin', element: <AdminPage /> },
      { path: '/sertifikat', element: <CertificatePage /> },
      { path: '/lugat', element: <GlossaryPage /> },
      { path: '/profil', element: <ProfilePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

