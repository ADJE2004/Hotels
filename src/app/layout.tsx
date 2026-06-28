import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import PMSLayout from "@/components/PMSLayout";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "HotelX AI Cloud PMS - Premium Hotel Management",
  description: "La plateforme hôtelière intelligente alliant PMS, CRM, IA, Revenue Management, et Facturation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="dark">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${inter.variable} bg-slate-950 text-slate-100 min-h-screen antialiased`}>
        <AppProvider>
          <PMSLayout>
            {children}
          </PMSLayout>
        </AppProvider>
      </body>
    </html>
  );
}
