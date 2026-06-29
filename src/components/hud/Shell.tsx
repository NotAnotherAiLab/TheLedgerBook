import type { ReactNode } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import ScanlineOverlay from '@/components/fx/ScanlineOverlay';
import HoloNoise from '@/components/fx/HoloNoise';

interface ShellProps {
  children: ReactNode;
}

export default function Shell({ children }: ShellProps) {
  return (
    <div className="shell">
      <ScanlineOverlay />
      <HoloNoise />
      <Sidebar />
      <div className="shell-main">
        <Topbar />
        <div className="shell-content">{children}</div>
      </div>
    </div>
  );
}
