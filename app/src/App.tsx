import { lazy, Suspense } from 'react';
import { Navigate, Routes, Route } from 'react-router';
import Layout from '@/components/Layout';
import LockScreen from '@/components/LockScreen';
import { useAuth } from '@/lib/authContext';

const Home = lazy(() => import('@/pages/Home'));
const Money = lazy(() => import('@/pages/Money'));
const Goals = lazy(() => import('@/pages/Goals'));
const School = lazy(() => import('@/pages/School'));
const Sports = lazy(() => import('@/pages/Sports'));
const Chores = lazy(() => import('@/pages/Chores'));
const Calendar = lazy(() => import('@/pages/Calendar'));
const College = lazy(() => import('@/pages/College'));
const Requests = lazy(() => import('@/pages/Requests'));
const Meetings = lazy(() => import('@/pages/Meetings'));
const AIAssistant = lazy(() => import('@/pages/AIAssistant'));
const MySection = lazy(() => import('@/pages/MySection'));
const Family = lazy(() => import('@/pages/Family'));
const StubPage = lazy(() => import('@/pages/StubPage'));

function PageFallback() {
  return <div className="p-8 text-sm text-text-muted">Loading section…</div>;
}

export default function App() {
  const { currentMember } = useAuth();

  // Nothing renders until somebody picks a profile. Gating here rather than
  // per-route means a new page cannot be added without the gate, which is the
  // failure mode a route-by-route guard invites.
  if (!currentMember) return <LockScreen />;

  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="me" element={<MySection />} />
          <Route path="family" element={<Family />} />
          <Route path="money" element={<Money />} />
          <Route path="goals" element={<Goals />} />
          <Route path="school" element={<School />} />
          <Route path="sports" element={<Sports />} />
          <Route path="chores" element={<Chores />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="college" element={<College />} />
          <Route path="requests" element={<Requests />} />
          <Route path="meetings" element={<Meetings />} />
          <Route path="ai" element={<AIAssistant />} />
          <Route path="settings" element={<StubPage title="Settings" icon="settings" />} />
          <Route path="help" element={<StubPage title="Help" icon="helpCircle" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
