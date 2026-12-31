"use client";

import { motion } from "framer-motion";
import { Suspense, useState } from "react";
import { CommandPaletteHost } from "@/components/command-palette/command-palette";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { LoginToastTrigger } from "@/components/toast/login-toast-trigger";
import { ToastProvider } from "@/components/toast/toast-provider";

export default function ErpLayout({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <ToastProvider>
      <div className="min-h-screen bg-canvas">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[120] focus:rounded-lg focus:bg-academicNavy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <Sidebar mobileOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <div className="lg:pl-[260px]">
          <Topbar onMenuClick={() => setDrawerOpen(true)} />
          <Suspense fallback={null}>
            <LoginToastTrigger />
          </Suspense>
          <CommandPaletteHost />
          <motion.main
            id="main-content"
            tabIndex={-1}
            aria-label="Main content"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mx-auto w-full max-w-[1400px] p-3 sm:p-6"
          >
            {children}
          </motion.main>
        </div>
      </div>
    </ToastProvider>
  );
}
