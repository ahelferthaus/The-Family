import { Routes, Route } from 'react-router';
import Layout from '@/components/Layout';
import Home from '@/pages/Home';
import Money from '@/pages/Money';
import Goals from '@/pages/Goals';
import School from '@/pages/School';
import Sports from '@/pages/Sports';
import Chores from '@/pages/Chores';
import Calendar from '@/pages/Calendar';
import College from '@/pages/College';
import Requests from '@/pages/Requests';
import Meetings from '@/pages/Meetings';
import AIAssistant from '@/pages/AIAssistant';
import StubPage from '@/pages/StubPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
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
      </Route>
    </Routes>
  );
}
