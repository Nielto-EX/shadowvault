import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShadowVault — Path of Exile 2 Build Planner & Community Hub (EN/TH)",
  description:
    "International Path of Exile 2 (v1.0) Build Hub & Official 4,916-node Passive Skill Tree Planner. Featuring Jin-Woo Cringly Shadow build."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Noto+Sans+Thai:wght@300;400;500;600;700&family=Orbitron:wght@500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-purple-600/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}
