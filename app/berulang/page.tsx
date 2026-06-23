"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Repeat,
  Plus,
  Trash2,
  Pencil,
  TrendingUp,
  TrendingDown,
  Power,
  RefreshCw,
} from "lucide-react";
import {
  getRecurringTransactions,
  addRecurringTransaction,
  updateRecurringTransaction,
  deleteRecurringTransaction,
  processRecurringTransactions,
  getCategories,
  formatCurrency,
} from "../lib/storage";
import type { RecurringTransaction, Category } from "../lib/types";
import { getCategoryEmoji } from "../lib/utils";

const DAYS = Array.from({ length: 28 }, (_, i) => i + 1);

export default function BerulangPage() {
  const [recurring, setRecurring] = useState<RecurringTransaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<RecurringTransaction | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [processMsg, setProcessMsg] = useState<string | null>(null);

  const [type, setType] = useState<"pemasukan" | "pengeluaran">("pengeluaran");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [dayOfMonth, setDayOfMonth] = useState(1);
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");

  const loadData = useCallback(async () => {
    const [rec, cats] = await Promise.all([
      getRecurringTransactions(),
      getCategories()
    ]);
    setRecurring(rec);
    setCategories(cats);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openAdd() {
    setEditItem(null);
    setType("pengeluaran");
    setAmount("");
    setCategory("");
    setDayOfMonth(1);
    setNote("");
    setFormError("");
    setFormOpen(true);
  }

  function openEdit(item: RecurringTransaction) {
    setEditItem(item);
    setType(item.type);
    setAmount(String(item.amount));
    setCategory(item.category);
    setDayOfMonth(item.dayOfMonth);
    setNote(item.note);
    setFormError("");
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    const amt = parseInt(amount);
    if (!amt || amt <= 0) {
      setFormError("Nominal harus lebih dari 0.");
      return;
    }
    if (!category) {
      setFormError("Pilih kategori terlebih dahulu.");
      return;
    }

    if (editItem) {
      await updateRecurringTransaction(editItem.id, {
        type,
        amount: amt,
        category,
        dayOfMonth,
        note,
      });
    } else {
      await addRecurringTransaction({ type, amount: amt, category, dayOfMonth, note });
    }

    loadData();
    setFormOpen(false);
  }

  async function handleDelete(id: string) {
    await deleteRecurringTransaction(id);
    loadData();
    setDeleteId(null);
  }

  async function handleToggleActive(item: RecurringTransaction) {
    await updateRecurringTransaction(item.id, { isActive: !item.isActive });
    loadData();
  }

  async function handleProcess() {
    const count = await processRecurringTransactions();
    setProcessMsg(
      count > 0
        ? `${count} transaksi berhasil dibuat secara otomatis!`
        : "Tidak ada transaksi baru yang perlu dibuat bulan ini."
    );
    loadData();
    setTimeout(() => setProcessMsg(null), 4000);
  }

  const filteredCategories = categories.filter((c) => c.type === type);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-gray-800 text-xl">Transaksi Berulang</h1>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Tambah
        </button>
      </div>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
        <p className="text-xs text-blue-700 font-medium mb-1">
          Cara kerja transaksi berulang
        </p>
        <p className="text-xs text-blue-600">
          Tetapkan transaksi rutin (gaji, tagihan, dll). Setiap kali kamu membuka halaman ini atau klik &quot;Proses Sekarang&quot;, transaksi akan dibuat otomatis sesuai jadwal bulan ini.
        </p>
      </div>

      {/* Process button */}
      {recurring.length > 0 && (
        <div className="space-y-2">
          <button
            onClick={handleProcess}
            className="w-full flex items-center justify-center gap-2 py-3 bg-green-50 hover:bg-green-100 border-2 border-green-200 rounded-2xl text-sm font-medium text-green-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Proses Transaksi Bulan Ini
          </button>
          {processMsg && (
            <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-2.5 text-sm text-green-700 text-center">
              {processMsg}
            </div>
          )}
        </div>
      )}

      {/* List */}
      {recurring.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Repeat className="w-7 h-7 text-gray-400" />
          </div>
          <p className="text-gray-500 text-sm font-medium">Belum ada transaksi berulang</p>
          <p className="text-gray-400 text-xs mt-1">
            Tambahkan transaksi rutin seperti gaji atau tagihan bulanan.
          </p>
          <button
            onClick={openAdd}
            className="mt-4 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium"
          >
            Tambah Transaksi Berulang
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {recurring.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border shadow-sm p-4 ${
                !item.isActive ? "opacity-60 border-gray-100" : "border-gray-100"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                    item.type === "pemasukan" ? "bg-green-100" : "bg-red-100"
                  }`}
                >
                  {item.type === "pemasukan" ? (
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-gray-700">
                      {getCategoryEmoji(item.category)} {item.category}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        item.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {item.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                  <div
                    className={`text-sm font-bold mt-0.5 ${
                      item.type === "pemasukan" ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {item.type === "pemasukan" ? "+" : "-"}
                    {formatCurrency(item.amount)}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    Setiap tanggal {item.dayOfMonth}
                    {item.note && ` · ${item.note}`}
                  </div>
                  {item.lastGenerated && (
                    <div className="text-xs text-gray-400 mt-0.5">
                      Terakhir dibuat: {item.lastGenerated}
                    </div>
                  )}
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button
                    onClick={() => handleToggleActive(item)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      item.isActive ? "hover:bg-gray-100" : "hover:bg-green-50"
                    }`}
                    title={item.isActive ? "Nonaktifkan" : "Aktifkan"}
                  >
                    <Power
                      className={`w-3.5 h-3.5 ${
                        item.isActive ? "text-gray-400" : "text-green-500"
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => openEdit(item)}
                    className="p-1.5 hover:bg-gray-100 rounded-lg"
                  >
                    <Pencil className="w-3.5 h-3.5 text-gray-400" />
                  </button>
                  <button
                    onClick={() => setDeleteId(item.id)}
                    className="p-1.5 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setFormOpen(false)} />
          <div className="relative bg-white w-full md:w-[480px] md:rounded-2xl rounded-t-2xl shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
            <div className="px-5 pt-5 pb-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800 text-lg">
                {editItem ? "Edit Transaksi Berulang" : "Tambah Transaksi Berulang"}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
              {/* Type */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => { setType("pengeluaran"); setCategory(""); }}
                  className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    type === "pengeluaran" ? "bg-red-500 text-white shadow-sm" : "text-gray-600"
                  }`}
                >
                  Pengeluaran
                </button>
                <button
                  type="button"
                  onClick={() => { setType("pemasukan"); setCategory(""); }}
                  className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    type === "pemasukan" ? "bg-green-600 text-white shadow-sm" : "text-gray-600"
                  }`}
                >
                  Pemasukan
                </button>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nominal</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={amount ? parseInt(amount).toLocaleString("id-ID") : ""}
                    onChange={(e) => setAmount(e.target.value.replace(/\./g, "").replace(/\D/g, ""))}
                    placeholder="0"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-lg font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Kategori</label>
                <div className="grid grid-cols-3 gap-2">
                  {filteredCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.name)}
                      className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all text-center ${
                        category === cat.name
                          ? type === "pemasukan"
                            ? "bg-green-600 border-green-600 text-white"
                            : "bg-red-500 border-red-500 text-white"
                          : "bg-white border-gray-200 text-gray-600"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Day of month */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Tanggal tiap bulan
                </label>
                <select
                  value={dayOfMonth}
                  onChange={(e) => setDayOfMonth(Number(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      Tanggal {d}
                    </option>
                  ))}
                </select>
              </div>

              {/* Note */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Catatan <span className="text-gray-400 font-normal">(opsional)</span>
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Tambahkan catatan..."
                  maxLength={100}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {formError && (
                <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{formError}</p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium transition-colors"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white rounded-2xl p-6 w-80 z-10 shadow-2xl">
            <h3 className="font-semibold text-gray-800 mb-2">Hapus Transaksi Berulang?</h3>
            <p className="text-sm text-gray-500 mb-5">
              Transaksi yang sudah dibuat tetap tersimpan, hanya jadwal berulangnya yang dihapus.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600">Batal</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
