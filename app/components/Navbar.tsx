"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  ListOrdered,
  BarChart2,
  Settings,
  Wallet,
  Target,
  Repeat,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { createClient } from "../lib/supabase/client";

const navItems = [
  { href: "/", label: "Dasbor", icon: LayoutDashboard },
  { href: "/riwayat", label: "Riwayat", icon: ListOrdered },
  { href: "/anggaran", label: "Anggaran", icon: Target },
  { href: "/berulang", label: "Berulang", icon: Repeat },
  { href: "/laporan", label: "Laporan", icon: BarChart2 },
  { href: "/pengaturan", label: "Setelan", icon: Settings },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [showMenu, setShowMenu] = useState(false);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserName(user.user_metadata?.full_name || user.email?.split("@")[0] || "User");
      }
    }
    loadUser();
  }, [supabase]);

  useEffect(() => {
    setShowMenu(false);
  }, [pathname]);

  if (pathname === "/login" || pathname === "/signup") return null;

  const initial = userName ? userName.charAt(0).toUpperCase() : "U";

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      {/* Desktop header */}
      <header className="hidden md:block bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
          <div className="flex items-center gap-2 font-bold text-purple-700 text-xl">
            <div className="w-8 h-8 bg-purple-600 rounded-xl flex items-center justify-center">
              <Wallet className="w-4 h-4 text-white" />
            </div>
            UangAing
          </div>
          <nav className="flex gap-0.5 items-center">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  pathname === href
                    ? "bg-purple-50 text-purple-700"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
            <div className="relative ml-3 pl-3 border-l border-gray-200">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                <div className="w-7 h-7 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {initial}
                </div>
                <span className="max-w-24 truncate">{userName}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${showMenu ? "rotate-180" : ""}`} />
              </button>
              {showMenu && (
                <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50">
                  <div className="px-4 py-2 border-b border-gray-50 mb-1">
                    <p className="text-xs text-gray-400">Login sebagai</p>
                    <p className="text-sm font-medium text-gray-700 truncate">{userName}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile header */}
      <header className="md:hidden bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-40">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-purple-600 rounded-lg flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-purple-700 text-base">UangAing</span>
          </div>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-gray-50 border border-gray-200"
          >
            <div className="w-6 h-6 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center text-white text-[10px] font-bold">
              {initial}
            </div>
            <span className="text-xs font-medium text-gray-600 max-w-20 truncate">{userName}</span>
            <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${showMenu ? "rotate-180" : ""}`} />
          </button>
          {showMenu && (
            <div className="absolute right-4 top-[60px] w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
              <div className="px-4 py-2.5 border-b border-gray-50 mb-1">
                <p className="text-xs text-gray-400">Login sebagai</p>
                <p className="text-sm font-semibold text-gray-700 truncate">{userName}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Keluar
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-100" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="grid grid-cols-6 h-16">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center justify-center gap-0.5 relative"
              >
                <div className={`flex flex-col items-center justify-center gap-0.5 w-full h-full transition-all ${active ? "text-purple-600" : "text-gray-400"}`}>
                  {active && (
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-purple-500 rounded-full" />
                  )}
                  <div className={`p-1.5 rounded-xl transition-all ${active ? "bg-purple-50" : ""}`}>
                    <Icon className={`w-5 h-5 transition-all ${active ? "text-purple-600" : "text-gray-400"}`} />
                  </div>
                  <span className={`text-[9px] font-semibold leading-none transition-all ${active ? "text-purple-600" : "text-gray-400"}`}>
                    {label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
