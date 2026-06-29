import { HashRouter, Routes, Route } from 'react-router-dom';
import Shell from '@/components/hud/Shell';
import Dashboard from '@/pages/Dashboard';
import Settings from '@/pages/Settings';
import Assets from '@/pages/Assets';
import Journal from '@/pages/Journal';
import Calendar from '@/pages/Calendar';
import Performance from '@/pages/Performance';
import AICoach from '@/pages/AICoach';

export default function App() {
  return (
    <HashRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/assets" element={<Assets />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/ai" element={<AICoach />} />
        </Routes>
      </Shell>
    </HashRouter>
  );
}
