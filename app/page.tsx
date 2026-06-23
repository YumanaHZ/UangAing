"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Plus,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import Link from "next/link";
import { getTransactions, getBudgets, formatCurrency, formatDateShort, processRecurringTransactions } from "./lib/storage";
import type { Transaction, Budget } from "./lib/types";
import TransactionModal from "./components/TransactionModal";
import { getCategoryEmoji, hapticFeedback, getPaymentMethodLabel } from "./lib/utils";

const COLORS = [
  "#16a34a", "#0284c7", "#d97706", "#dc2626",
  "#7c3aed", "#db2777", "#0891b2", "#65a30d",
  "#ea580c", "#6366f1",
];

function getMonthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 animate-pulse">
      <div className="h-3 bg-gray-100 rounded w-1/3 mb-3" />
      <div className="h-6 bg-gray-100 rounded w-2/3" />
    </div>
  );
}

export default function HomePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgetsState] = useState<Budget[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const pullStartY = useRef(0);
  const pullRef = useRef<HTMLDivElement>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    await processRecurringTransactions();
    const [txs, bdgs] = await Promise.all([getTransactions(), getBudgets()]);
    setTransactions(txs);
    setBudgetsState(bdgs);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    const el = document.documentElement;
    let startY = 0;
    const onTouchStart = (e: TouchEvent) => { startY = e.touches[0].clientY; };
    const onTouchEnd = (e: TouchEvent) => {
      const delta = e.changedTouches[0].clientY - startY;
      if (delta > 60 && window.scrollY === 0) {
        hapticFeedback("medium");
        loadData(true);
      }
    };
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [loadData]);

  const monthTxs = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
  });

  const totalPemasukan = monthTxs.filter((t) => t.type === "pemasukan").reduce((s, t) => s + t.amount, 0);
  const totalPengeluaran = monthTxs.filter((t) => t.type === "pengeluaran").reduce((s, t) => s + t.amount, 0);
  const saldo = totalPemasukan - totalPengeluaran;

  const categoryMap: Record<string, number> = {};
  monthTxs.filter((t) => t.type === "pengeluaran").forEach((t) => {
    categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
  });
  const categoryData = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const recent = [...monthTxs]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  function prevMonth() {
    hapticFeedback("light");
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  }
  function nextMonth() {
    const nowDate = new Date();
    if (viewYear > nowDate.getFullYear() || (viewYear === nowDate.getFullYear() && viewMonth >= nowDate.getMonth())) return;
    hapticFeedback("light");
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  }

  const isCurrentMonth = viewYear === now.getFullYear() && viewMonth === now.getMonth();

  const budgetAlerts = isCurrentMonth
    ? budgets
        .map((b) => {
          const used = categoryMap[b.category] || 0;
          const percent = b.amount > 0 ? Math.round((used / b.amount) * 100) : 0;
          return { ...b, used, percent };
        })
        .filter((b) => b.percent >= 80)
        .sort((a, b) => b.percent - a.percent)
    : [];

  function handleSaved() {
    loadData();
    if (transactions.length === 0) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
  }

  return (
    <div className="space-y-4" ref={pullRef}>
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
          <div className="text-6xl animate-bounce">🎉</div>
        </div>
      )}

      {refreshing && (
        <div className="flex items-center justify-center py-2">
          <RefreshCw className="w-4 h-4 text-purple-500 animate-spin" />
          <span className="text-xs text-purple-600 ml-2">Memperbarui...</span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h1 className="font-bold text-gray-800 text-xl">Ringkasan</h1>
        <div className="flex items-center gap-1 bg-white rounded-xl border border-gray-200 px-2 py-1.5">
          <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-lg active:scale-90 transition-all">
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          <span className="text-sm font-medium text-gray-700 min-w-28 text-center">
            {getMonthLabel(viewYear, viewMonth)}
          </span>
          <button
            onClick={nextMonth}
            className={`p-1 rounded-lg transition-all active:scale-90 ${isCurrentMonth ? "opacity-30 cursor-not-allowed" : "hover:bg-gray-100"}`}
            disabled={isCurrentMonth}
          >
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className={`p-4 rounded-3xl text-white ${saldo >= 0 ? "bg-gradient-to-br from-purple-500 to-indigo-600" : "bg-gradient-to-br from-rose-500 to-pink-600"} md:col-span-1 shadow-lg transform hover:scale-[1.02] transition-transform`}>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">💼</span>
              <span className="text-sm font-medium opacity-90">Saldo Bersih</span>
            </div>
            <div className="text-2xl font-bold">{formatCurrency(Math.abs(saldo))}</div>
            <div className="text-xs opacity-75 mt-1">{saldo < 0 ? "Defisit bulan ini" : "Surplus bulan ini"}</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
              </div>
              <span className="text-sm font-medium text-gray-600">Pemasukan</span>
            </div>
            <div className="text-xl font-bold text-indigo-600">{formatCurrency(totalPemasukan)}</div>
            <div className="text-xs text-gray-400 mt-1">{monthTxs.filter((t) => t.type === "pemasukan").length} transaksi</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-rose-100 rounded-xl flex items-center justify-center">
                <TrendingDown className="w-4 h-4 text-rose-500" />
              </div>
              <span className="text-sm font-medium text-gray-600">Pengeluaran</span>
            </div>
            <div className="text-xl font-bold text-rose-500">{formatCurrency(totalPengeluaran)}</div>
            <div className="text-xs text-gray-400 mt-1">{monthTxs.filter((t) => t.type === "pengeluaran").length} transaksi</div>
          </div>
        </div>
      )}

      {budgetAlerts.length > 0 && (
        <Link href="/anggaran" className="block active:scale-[0.99] transition-all">
          <div className={`flex items-start gap-3 rounded-2xl p-4 border ${budgetAlerts.some((b) => b.percent >= 100) ? "bg-rose-50 border-rose-100" : "bg-amber-50 border-amber-100"}`}>
            <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${budgetAlerts.some((b) => b.percent >= 100) ? "text-rose-500" : "text-amber-500"}`} />
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold ${budgetAlerts.some((b) => b.percent >= 100) ? "text-rose-700" : "text-amber-700"}`}>
                ⚠️ Peringatan Anggaran
              </p>
              <div className="mt-1 space-y-1">
                {budgetAlerts.slice(0, 3).map((b) => (
                  <p key={b.id} className="text-xs text-gray-600 truncate">
                    {getCategoryEmoji(b.category)} {b.category}: {b.percent}% dari {formatCurrency(b.amount)}
                  </p>
                ))}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1" />
          </div>
        </Link>
      )}

      {!loading && (
        categoryData.length > 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <h2 className="font-semibold text-gray-700 mb-3 text-sm">Pengeluaran per Kategori</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={3} dataKey="value">
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => value ? [formatCurrency(Number(value)), "Jumlah"] : ["", ""]} />
                  <Legend formatter={(value) => <span className="text-xs text-gray-600">{getCategoryEmoji(value)} {value}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
            <div className="text-5xl mb-3">💸</div>
            <p className="text-gray-600 text-sm font-medium">Belum ada transaksi bulan ini</p>
            <p className="text-gray-400 text-xs mt-1">Mulai catat pemasukan atau pengeluaranmu!</p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-4 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold rounded-xl active:scale-95 transition-all shadow-md shadow-purple-600/20"
            >
              + Tambah Sekarang
            </button>
          </div>
        )
      )}

      {recent.length > 0 && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <h2 className="font-semibold text-gray-700 text-sm">Transaksi Terbaru</h2>
            <Link href="/riwayat" className="text-xs text-purple-600 font-medium flex items-center gap-1 active:opacity-70">
              Lihat semua <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
            <div className="divide-y divide-gray-50">
            {recent.map((tx) => (
              <div key={tx.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 bg-gray-50 text-xl border border-gray-100 shadow-sm">
                  {getCategoryEmoji(tx.category)}
                </div>
                  <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-800 truncate">{tx.category}</div>
                  {tx.note && <div className="text-xs text-gray-500 truncate mt-0.5">{tx.note}</div>}
                  {tx.paymentMethod && (
                    <div className="text-[10px] text-gray-400 truncate mt-0.5 font-medium tracking-wide uppercase">{getPaymentMethodLabel(tx.paymentMethod)}</div>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <div className={`text-sm font-bold ${tx.type === "pemasukan" ? "text-indigo-600" : "text-rose-500"}`}>
                    {tx.type === "pemasukan" ? "+" : "-"}{formatCurrency(tx.amount)}
                  </div>
                  <div className="text-xs text-gray-400 font-medium mt-0.5">{formatDateShort(tx.date)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => { setModalOpen(true); hapticFeedback("medium"); }}
        className="fixed bottom-20 right-5 md:bottom-8 md:right-8 w-14 h-14 bg-purple-600 hover:bg-purple-700 text-white rounded-full shadow-xl shadow-purple-600/40 flex items-center justify-center transition-all active:scale-90 hover:scale-105 z-30 group"
        aria-label="Tambah transaksi"
      >
        <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
      </button>

      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
}
