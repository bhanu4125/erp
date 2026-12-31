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
        <Sidebar mobileOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <div className="lg:pl-[260px]">
          <Topbar onMenuClick={() => setDrawerOpen(true)} />
          <Suspense fallback={null}>
            <LoginToastTrigger />
          </Suspense>
          <CommandPaletteHost />
          <motion.main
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
