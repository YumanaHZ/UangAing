"use client";

import { useState, useEffect } from "react";
import { X, Plus } from "lucide-react";
import {
  addTransaction,
  updateTransaction,
  getCategories,
} from "../lib/storage";
import type { Transaction, Category } from "../lib/types";
import { getCategoryEmoji, hapticFeedback, PAYMENT_METHODS } from "../lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editTransaction?: Transaction | null;
}

const today = () => new Date().toISOString().slice(0, 10);
const yesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
};

export default function TransactionModal({
  open,
  onClose,
  onSaved,
  editTransaction,
}: Props) {
  const [type, setType] = useState<"pemasukan" | "pengeluaran">("pengeluaran");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [dateMode, setDateMode] = useState<"today" | "yesterday" | "custom">("today");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadCategories() {
      const cats = await getCategories();
      setCategories(cats);
    }
    if (open) loadCategories();
  }, [open]);

  useEffect(() => {
    if (editTransaction) {
      setType(editTransaction.type);
      setAmount(String(editTransaction.amount));
      setCategory(editTransaction.category);
      setDate(editTransaction.date);
      setNote(editTransaction.note);
      setPaymentMethod(editTransaction.paymentMethod || "");
      setDateMode("custom");
    } else {
      setType("pengeluaran");
      setAmount("");
      setCategory("");
      setDate(today());
      setNote("");
      setPaymentMethod("");
      setDateMode("today");
    }
    setError("");
  }, [editTransaction, open]);

  useEffect(() => {
    if (dateMode === "today") setDate(today());
    if (dateMode === "yesterday") setDate(yesterday());
  }, [dateMode]);

  const filteredCategories = categories.filter((c) => c.type === type);

  useEffect(() => {
    if (!editTransaction) setCategory("");
  }, [type, editTransaction]);

  function handleAmountChange(val: string) {
    const numeric = val.replace(/\D/g, "");
    setAmount(numeric);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const amountNum = parseInt(amount);
    if (!amountNum || amountNum <= 0) {
      setError("Nominal harus diisi dan lebih dari 0.");
      hapticFeedback("medium");
      return;
    }
    if (!category) {
      setError("Pilih kategori terlebih dahulu.");
      hapticFeedback("medium");
      return;
    }
    if (!date) {
      setError("Tanggal harus diisi.");
      hapticFeedback("medium");
      return;
    }

    setSaving(true);
    try {
      if (editTransaction) {
        await updateTransaction(editTransaction.id, {
          type,
          amount: amountNum,
          category,
          date,
          note,
          paymentMethod: paymentMethod || undefined,
        });
      } else {
        await addTransaction({ type, amount: amountNum, category, date, note, paymentMethod: paymentMethod || undefined });
      }
      hapticFeedback("success");
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white w-full md:w-[480px] md:rounded-2xl rounded-t-3xl shadow-2xl z-10 max-h-[92vh] overflow-y-auto animate-slide-up">
        <div className="sticky top-0 bg-white rounded-t-3xl md:rounded-t-2xl z-10">
          <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-800 text-lg">
              {editTransaction ? "Edit Transaksi" : "Tambah Transaksi"}
            </h2>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="flex gap-2 p-3 bg-gray-50/80">
            <button
              type="button"
              onClick={() => { setType("pengeluaran"); hapticFeedback("light"); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
                type === "pengeluaran"
                  ? "bg-red-500 text-white shadow-md shadow-red-200"
                  : "bg-white text-gray-500 border border-gray-200"
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => { setType("pemasukan"); hapticFeedback("light"); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
                type === "pemasukan"
                  ? "bg-green-600 text-white shadow-md shadow-green-200"
                  : "bg-white text-gray-500 border border-gray-200"
              }`}
            >
              Pemasukan
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Nominal
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={amount ? parseInt(amount).toLocaleString("id-ID") : ""}
                onChange={(e) =>
                  handleAmountChange(e.target.value.replace(/\./g, "").replace(/,/g, ""))
                }
                placeholder="0"
                className={`w-full pl-10 pr-4 py-3.5 bg-gray-50 border rounded-2xl text-2xl font-bold focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                  type === "pemasukan"
                    ? "text-green-600 focus:ring-green-400 border-gray-200"
                    : "text-red-500 focus:ring-red-400 border-gray-200"
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Kategori
            </label>
            <div className="grid grid-cols-3 gap-2">
              {filteredCategories.map((cat) => {
                const emoji = getCategoryEmoji(cat.name);
                const active = category === cat.name;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => { setCategory(cat.name); hapticFeedback("light"); }}
                    className={`flex flex-col items-center gap-1 py-3 px-2 rounded-2xl text-xs font-semibold border-2 transition-all active:scale-95 ${
                      active
                        ? type === "pemasukan"
                          ? "bg-green-50 border-green-500 text-green-700"
                          : "bg-red-50 border-red-400 text-red-700"
                        : "bg-white border-gray-100 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-xl leading-none">{emoji}</span>
                    <span className="leading-tight text-center">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              {type === "pemasukan" ? "Sumber Dana" : "Metode Pembayaran"}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(type === "pemasukan" ? PAYMENT_METHODS.PEMASUKAN : PAYMENT_METHODS.PENGELUARAN).map((method) => {
                const active = paymentMethod === method.value;
                return (
                  <button
                    key={method.value}
                    type="button"
                    onClick={() => { setPaymentMethod(method.value); hapticFeedback("light"); }}
                    className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-2xl text-xs font-semibold border-2 transition-all active:scale-95 ${
                      active
                        ? type === "pemasukan"
                          ? "bg-green-50 border-green-500 text-green-700"
                          : "bg-red-50 border-red-400 text-red-700"
                        : "bg-white border-gray-100 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-lg leading-none">{method.emoji}</span>
                    <span className="leading-tight text-center text-[10px]">{method.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Tanggal
            </label>
            <div className="flex gap-2 mb-2.5">
              {(["today", "yesterday", "custom"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => { setDateMode(mode); hapticFeedback("light"); }}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border-2 transition-all ${
                    dateMode === mode
                      ? "bg-green-600 border-green-600 text-white"
                      : "bg-white border-gray-100 text-gray-500"
                  }`}
                >
                  {mode === "today" ? "Hari ini" : mode === "yesterday" ? "Kemarin" : "Pilih"}
                </button>
              ))}
            </div>
            {dateMode === "custom" && (
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                max={today()}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Catatan <span className="text-gray-300 font-normal normal-case">(opsional)</span>
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tambahkan catatan..."
              maxLength={200}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-2.5 rounded-xl text-xs font-medium animate-scale-in">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className={`w-full py-4 rounded-2xl font-bold text-white text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60 ${
              type === "pemasukan"
                ? "bg-green-600 hover:bg-green-700 shadow-lg shadow-green-200"
                : "bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200"
            }`}
          >
            <Plus className="w-4 h-4" />
            {saving ? "Menyimpan..." : editTransaction ? "Simpan Perubahan" : "Simpan Transaksi"}
          </button>
        </form>
      </div>
    </div>
  );
}
