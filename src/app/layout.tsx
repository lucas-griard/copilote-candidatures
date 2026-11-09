import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Copilote de candidatures",
  description: "Gérer mes candidatures de stage, sans rien inventer.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
