import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "./components/Navbar";
import ServiceWorkerRegister from "./components/ServiceWorkerRegister";
import MainWrapper from "./components/MainWrapper";
import OnboardingModal from "./components/OnboardingModal";
import BudgetNotifier from "./components/BudgetNotifier";

export const metadata: Metadata = {
  title: "UangAing — Pencatatan Keuangan Pribadi",
  description:
    "Catat pemasukan dan pengeluaran dengan mudah, gratis, tanpa perlu daftar akun.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "UangAing",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#8b5cf6",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="min-h-screen bg-purple-50">
        <Navbar />
        <MainWrapper>{children}</MainWrapper>
        <OnboardingModal />
        <BudgetNotifier />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
