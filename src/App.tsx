import { HashRouter, Routes, Route } from 'react-router-dom';
import Shell from '@/components/hud/Shell';
import ComingSoon from '@/components/hud/ComingSoon';
import Dashboard from '@/pages/Dashboard';
import Settings from '@/pages/Settings';

export default function App() {
  return (
    <HashRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/settings" element={<Settings />} />
          <Route
            path="/performance"
            element={<ComingSoon page="Performance Analytics" />}
          />
          <Route
            path="/assets"
            element={<ComingSoon page="Asset Breakdown" />}
          />
          <Route
            path="/journal"
            element={<ComingSoon page="Trade Journal" />}
          />
          <Route
            path="/calendar"
            element={<ComingSoon page="Calendar" />}
          />
          <Route path="/ai" element={<ComingSoon page="AI Coach" />} />
        </Routes>
      </Shell>
    </HashRouter>
  );
}
