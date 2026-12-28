import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VVIT Student ERP",
  description:
    "Vasireddy Venkatadri Institute of Technology — Student ERP portal for CSE (Batch 2023-27).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-canvas font-sans antialiased">{children}</body>
    </html>
  );
}
