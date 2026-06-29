import { HashRouter, Routes, Route } from 'react-router-dom';
import Shell from '@/components/hud/Shell';
import ComingSoon from '@/components/hud/ComingSoon';
import Dashboard from '@/pages/Dashboard';
import Settings from '@/pages/Settings';
import Assets from '@/pages/Assets';
import Journal from '@/pages/Journal';
import Calendar from '@/pages/Calendar';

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
          <Route
            path="/performance"
            element={<ComingSoon page="Performance Analytics" />}
          />
          <Route path="/ai" element={<ComingSoon page="AI Coach" />} />
        </Routes>
      </Shell>
    </HashRouter>
  );
}
