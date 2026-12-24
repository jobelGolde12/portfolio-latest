'use client';

import { useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import CommandPalette from '@/components/CommandPalette';

export default function Shell({ children }: { children: React.ReactNode }) {
  const [commandOpen, setCommandOpen] = useState(false);
  const pathname = usePathname();

  const openCommand = useCallback(() => setCommandOpen(true), []);
  const closeCommand = useCallback(() => setCommandOpen(false), []);

  // The homepage is a fullscreen 3D experience: no site chrome over the scene.
  const immersive = pathname === '/';

  return (
    <>
      {/* Skip link — a Lemon Signal block when focused */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:border focus:border-ink focus:bg-ink focus:px-4 focus:py-2 focus:font-mono focus:text-[12px] focus:font-medium focus:text-on-ink focus:rounded-sm focus:outline-none"
      >
        Skip to main content
      </a>

      {!immersive && <Navbar onCommandPaletteOpen={openCommand} />}
      {!immersive && <CommandPalette open={commandOpen} onClose={closeCommand} />}
      <main id="main-content">{children}</main>
    </>
  );
}
