"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Search,
  Trash2,
  Pencil,
  Filter,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  getTransactions,
  deleteTransaction,
  getCategories,
  formatCurrency,
  formatDate,
} from "../lib/storage";
import type { Transaction, Category } from "../lib/types";
import TransactionModal from "../components/TransactionModal";
import { getCategoryEmoji, hapticFeedback, getPaymentMethodLabel, PAYMENT_METHODS } from "../lib/utils";

function getMonthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
}

function SwipeRow({ tx, onEdit, onDelete, formatAmount }: {
  tx: Transaction;
  onEdit: () => void;
  onDelete: () => void;
  formatAmount: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const currentX = useRef(0);
  const swiping = useRef(false);

  function onTouchStart(e: React.TouchEvent) {
    startX.current = e.touches[0].clientX;
    swiping.current = true;
  }
  function onTouchMove(e: React.TouchEvent) {
    if (!swiping.current || !ref.current) return;
    const diff = e.touches[0].clientX - startX.current;
    currentX.current = Math.max(-100, Math.min(0, diff));
    ref.current.style.transform = `translateX(${currentX.current}px)`;
  }
  function onTouchEnd() {
    if (!ref.current) return;
    swiping.current = false;
    if (currentX.current < -60) {
      ref.current.style.transform = "translateX(-100px)";
      hapticFeedback("light");
    } else {
      ref.current.style.transform = "translateX(0)";
    }
    currentX.current = 0;
  }
  function resetSwipe() {
    if (ref.current) ref.current.style.transform = "translateX(0)";
  }

  return (
    <div className="relative overflow-hidden">
      <div className="absolute right-0 top-0 bottom-0 flex items-stretch">
        <button
          onClick={() => { resetSwipe(); onEdit(); }}
          className="w-[50px] bg-blue-500 flex items-center justify-center text-white"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          onClick={() => { resetSwipe(); onDelete(); hapticFeedback("medium"); }}
          className="w-[50px] bg-red-500 flex items-center justify-center text-white"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div
        ref={ref}
        className="flex items-center gap-3 px-4 py-3.5 bg-white relative z-10 transition-transform duration-100"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-gray-50 text-lg">
          {getCategoryEmoji(tx.category)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-gray-700 truncate">{tx.category}</div>
          {tx.note && <div className="text-xs text-gray-400 truncate">{tx.note}</div>}
          <div className="text-xs text-gray-300 mt-0.5 flex items-center gap-1">
            <span>{formatDate(tx.date)}</span>
            {tx.paymentMethod && (
              <>
                <span>·</span>
                <span>{getPaymentMethodLabel(tx.paymentMethod)}</span>
              </>
            )}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <div className={`text-sm font-bold ${tx.type === "pemasukan" ? "text-green-600" : "text-red-500"}`}>
            {tx.type === "pemasukan" ? "+" : "-"}{formatAmount}
          </div>
        </div>
        <div className="hidden md:flex gap-1 flex-shrink-0">
          <button onClick={onEdit} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <Pencil className="w-3.5 h-3.5 text-gray-400" />
          </button>
          <button onClick={onDelete} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 className="w-3.5 h-3.5 text-red-400" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RiwayatPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"semua" | "pemasukan" | "pengeluaran">("semua");
  const [filterCategory, setFilterCategory] = useState("semua");
  const [filterPayment, setFilterPayment] = useState("semua");
  const [modalOpen, setModalOpen] = useState(false);
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [showFilter, setShowFilter] = useState(false);

  const loadData = useCallback(async () => {
    const [txs, cats] = await Promise.all([getTransactions(), getCategories()]);
    setTransactions(txs);
    setCategories(cats);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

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

  const filtered = transactions
    .filter((t) => { const d = new Date(t.date); return d.getFullYear() === viewYear && d.getMonth() === viewMonth; })
    .filter((t) => filterType === "semua" || t.type === filterType)
    .filter((t) => filterCategory === "semua" || t.category === filterCategory)
    .filter((t) => filterPayment === "semua" || t.paymentMethod === filterPayment)
    .filter((t) => !search || t.note.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  async function handleDelete(id: string) {
    hapticFeedback("medium");
    await deleteTransaction(id);
    loadData();
    setDeleteId(null);
  }

  function handleEdit(tx: Transaction) {
    setEditTx(tx);
    setModalOpen(true);
  }

  const availableCategories = categories.filter((c) => filterType === "semua" || c.type === filterType);
  const availablePayments = filterType === "semua" 
    ? [...PAYMENT_METHODS.PEMASUKAN, ...PAYMENT_METHODS.PENGELUARAN]
    : filterType === "pemasukan" 
      ? PAYMENT_METHODS.PEMASUKAN 
      : PAYMENT_METHODS.PENGELUARAN;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-gray-800 text-xl">Riwayat</h1>
        <button
          onClick={() => { setShowFilter((v) => !v); hapticFeedback("light"); }}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-medium transition-all active:scale-95 ${
            showFilter ? "bg-green-600 text-white border-green-600" : "bg-white text-gray-600 border-gray-200"
          }`}
        >
          <Filter className="w-4 h-4" />
          Filter
        </button>
      </div>

      <div className="flex items-center justify-center gap-1 bg-white rounded-xl border border-gray-200 px-3 py-2">
        <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-lg active:scale-90 transition-all">
          <ChevronLeft className="w-4 h-4 text-gray-600" />
        </button>
        <span className="text-sm font-medium text-gray-700 flex-1 text-center">{getMonthLabel(viewYear, viewMonth)}</span>
        <button onClick={nextMonth} disabled={isCurrentMonth} className={`p-1 rounded-lg active:scale-90 transition-all ${isCurrentMonth ? "opacity-30 cursor-not-allowed" : "hover:bg-gray-100"}`}>
          <ChevronRight className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      {showFilter && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3 animate-scale-in">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari catatan atau kategori..."
              className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
            />
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-2 font-semibold uppercase tracking-wider">Tipe</p>
            <div className="flex gap-2">
              {(["semua", "pemasukan", "pengeluaran"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => { setFilterType(t); setFilterCategory("semua"); setFilterPayment("semua"); hapticFeedback("light"); }}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border-2 transition-all active:scale-95 capitalize ${
                    filterType === t ? "bg-green-600 text-white border-green-600" : "bg-white text-gray-500 border-gray-100"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-2 font-semibold uppercase tracking-wider">Kategori</p>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => { setFilterCategory("semua"); hapticFeedback("light"); }}
                className={`py-1.5 px-3 rounded-xl text-xs font-semibold border-2 transition-all ${
                  filterCategory === "semua" ? "bg-green-600 text-white border-green-600" : "bg-white text-gray-500 border-gray-100"
                }`}
              >
                Semua
              </button>
              {availableCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => { setFilterCategory(cat.name); hapticFeedback("light"); }}
                  className={`py-1.5 px-3 rounded-xl text-xs font-semibold border-2 transition-all ${
                    filterCategory === cat.name ? "bg-green-600 text-white border-green-600" : "bg-white text-gray-500 border-gray-100"
                  }`}
                >
                  {getCategoryEmoji(cat.name)} {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-2 font-semibold uppercase tracking-wider">Metode Pembayaran</p>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => { setFilterPayment("semua"); hapticFeedback("light"); }}
                className={`py-1.5 px-3 rounded-xl text-xs font-semibold border-2 transition-all ${
                  filterPayment === "semua" ? "bg-green-600 text-white border-green-600" : "bg-white text-gray-500 border-gray-100"
                }`}
              >
                Semua
              </button>
              {availablePayments.map((method) => (
                <button
                  key={method.value}
                  onClick={() => { setFilterPayment(method.value); hapticFeedback("light"); }}
                  className={`py-1.5 px-3 rounded-xl text-xs font-semibold border-2 transition-all ${
                    filterPayment === method.value ? "bg-green-600 text-white border-green-600" : "bg-white text-gray-500 border-gray-100"
                  }`}
                >
                  {method.emoji} {method.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-gray-400 font-medium">{filtered.length} transaksi ditemukan</p>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <p className="text-gray-600 text-sm font-medium">Tidak ada transaksi</p>
          <p className="text-gray-400 text-xs mt-1">Coba ubah filter atau tambah transaksi baru.</p>
        </div>
      ) : (
        <>
          <p className="text-xs text-gray-300 md:hidden">← Geser kiri untuk edit/hapus</p>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50 overflow-hidden">
            {filtered.map((tx) => (
              <SwipeRow
                key={tx.id}
                tx={tx}
                onEdit={() => handleEdit(tx)}
                onDelete={() => setDeleteId(tx.id)}
                formatAmount={formatCurrency(tx.amount)}
              />
            ))}
          </div>
        </>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white rounded-2xl p-6 w-80 z-10 shadow-2xl animate-scale-in">
            <div className="text-4xl text-center mb-3">🗑️</div>
            <h3 className="font-bold text-gray-800 mb-2 text-center">Hapus Transaksi?</h3>
            <p className="text-sm text-gray-500 mb-5 text-center">
              Tidak dapat dikembalikan setelah dihapus.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border-2 border-gray-200 rounded-xl text-sm font-semibold text-gray-600 active:scale-95 transition-all">
                Batal
              </button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-semibold active:scale-95 transition-all">
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => { setEditTx(null); setModalOpen(true); hapticFeedback("medium"); }}
        className="fixed bottom-20 right-5 md:bottom-8 md:right-8 w-14 h-14 bg-green-600 hover:bg-green-700 text-white rounded-full shadow-xl shadow-green-600/30 flex items-center justify-center transition-all active:scale-90 z-30"
        aria-label="Tambah transaksi"
      >
        <Plus className="w-6 h-6" />
      </button>

      <TransactionModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditTx(null); }}
        onSaved={loadData}
        editTransaction={editTx}
      />
    </div>
  );
}
