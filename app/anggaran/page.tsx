"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Target,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Pencil,
} from "lucide-react";
import {
  getBudgets,
  setBudget,
  deleteBudget,
  getTransactions,
  getCategories,
  formatCurrency,
} from "../lib/storage";
import type { Budget, Category } from "../lib/types";
import { getCategoryEmoji, hapticFeedback } from "../lib/utils";

interface BudgetWithUsage extends Budget {
  used: number;
  percent: number;
  status: "aman" | "waspada" | "melebihi";
}

function getCurrentMonthTxs() {
  const now = new Date();
  return getTransactions().then(txs => txs.filter((t) => {
    const d = new Date(t.date);
    return (
      t.type === "pengeluaran" &&
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth()
    );
  }));
}

export default function AnggaranPage() {
  const [budgets, setBudgetsState] = useState<BudgetWithUsage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editBudget, setEditBudget] = useState<Budget | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const txs = await getCurrentMonthTxs();
    const usageMap: Record<string, number> = {};
    txs.forEach((t) => {
      usageMap[t.category] = (usageMap[t.category] || 0) + t.amount;
    });

    const raw = await getBudgets();
    const withUsage: BudgetWithUsage[] = raw.map((b) => {
      const used = usageMap[b.category] || 0;
      const percent = b.amount > 0 ? Math.round((used / b.amount) * 100) : 0;
      const status =
        percent >= 100 ? "melebihi" : percent >= 80 ? "waspada" : "aman";
      return { ...b, used, percent, status };
    });

    withUsage.sort((a, b) => b.percent - a.percent);
    setBudgetsState(withUsage);
    
    const cats = await getCategories();
    setCategories(cats.filter((c) => c.type === "pengeluaran"));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const availableCategories = categories.filter(
    (c) => !budgets.some((b) => b.category === c.name) || editBudget?.category === c.name
  );

  function openAdd() {
    setEditBudget(null);
    setSelectedCategory("");
    setAmountInput("");
    setError("");
    setFormOpen(true);
  }

  function openEdit(b: Budget) {
    setEditBudget(b);
    setSelectedCategory(b.category);
    setAmountInput(String(b.amount));
    setError("");
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!selectedCategory) {
      setError("Pilih kategori terlebih dahulu.");
      return;
    }
    const amt = parseInt(amountInput);
    if (!amt || amt <= 0) {
      setError("Batas anggaran harus lebih dari 0.");
      return;
    }
    await setBudget(selectedCategory, amt);
    loadData();
    setFormOpen(false);
  }

  async function handleDelete(category: string) {
    await deleteBudget(category);
    loadData();
    setDeleteTarget(null);
  }

  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);
  const totalUsed = budgets.reduce((s, b) => s + b.used, 0);
  const overCount = budgets.filter((b) => b.status === "melebihi").length;
  const waspCount = budgets.filter((b) => b.status === "waspada").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-gray-800 text-xl">Anggaran</h1>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Tambah
        </button>
      </div>

      {/* Summary */}
      {budgets.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <p className="text-xs text-gray-500 mb-1">Total Anggaran</p>
            <p className="text-base font-bold text-gray-800">
              {formatCurrency(totalBudget)}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <p className="text-xs text-gray-500 mb-1">Total Terpakai</p>
            <p
              className={`text-base font-bold ${
                totalUsed > totalBudget ? "text-red-500" : "text-green-600"
              }`}
            >
              {formatCurrency(totalUsed)}
            </p>
          </div>
        </div>
      )}

      {/* Alerts */}
      {overCount > 0 && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-2xl p-4">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-700">
              {overCount} kategori melebihi anggaran!
            </p>
            <p className="text-xs text-red-500 mt-0.5">
              Periksa pengeluaran kamu di kategori yang ditandai merah.
            </p>
          </div>
        </div>
      )}
      {waspCount > 0 && overCount === 0 && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-2xl p-4">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-700">
              {waspCount} kategori mendekati batas anggaran
            </p>
            <p className="text-xs text-amber-600 mt-0.5">
              Sudah &gt;80% dari anggaran yang ditetapkan.
            </p>
          </div>
        </div>
      )}

      {/* Budget list */}
      {budgets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Target className="w-7 h-7 text-gray-400" />
          </div>
          <p className="text-gray-500 text-sm font-medium">
            Belum ada anggaran
          </p>
          <p className="text-gray-400 text-xs mt-1">
            Tetapkan batas pengeluaran per kategori agar lebih terkontrol.
          </p>
          <button
            onClick={openAdd}
            className="mt-4 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            Tambah Anggaran
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {budgets.map((b) => {
            const barColor =
              b.status === "melebihi"
                ? "bg-red-500"
                : b.status === "waspada"
                ? "bg-amber-400"
                : "bg-green-500";
            const borderColor =
              b.status === "melebihi"
                ? "border-red-100"
                : b.status === "waspada"
                ? "border-amber-100"
                : "border-gray-100";

            return (
              <div
                key={b.id}
                className={`bg-white rounded-2xl border shadow-sm p-4 ${borderColor}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {b.status === "melebihi" ? (
                      <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    ) : b.status === "waspada" ? (
                      <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    )}
                    <span className="text-sm font-semibold text-gray-700">
                      {getCategoryEmoji(b.category)} {b.category}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(b)}
                      className="p-1.5 hover:bg-gray-100 rounded-lg"
                    >
                      <Pencil className="w-3.5 h-3.5 text-gray-400" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(b.category)}
                      className="p-1.5 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-100 rounded-full h-2.5 mb-2.5 overflow-hidden">
                  <div
                    className={`h-2.5 rounded-full transition-all ${barColor}`}
                    style={{ width: `${Math.min(b.percent, 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">
                    {formatCurrency(b.used)} terpakai
                  </span>
                  <span
                    className={`font-semibold ${
                      b.status === "melebihi"
                        ? "text-red-500"
                        : b.status === "waspada"
                        ? "text-amber-500"
                        : "text-green-600"
                    }`}
                  >
                    {b.percent}% dari {formatCurrency(b.amount)}
                  </span>
                </div>

                {b.status === "melebihi" && (
                  <p className="text-xs text-red-500 mt-1.5 font-medium">
                    Melebihi {formatCurrency(b.used - b.amount)} dari anggaran!
                  </p>
                )}
                {b.status === "waspada" && (
                  <p className="text-xs text-amber-500 mt-1.5">
                    Sisa {formatCurrency(b.amount - b.used)} dari anggaran.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Form modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setFormOpen(false)}
          />
          <div className="relative bg-white w-full md:w-[440px] md:rounded-2xl rounded-t-2xl shadow-2xl z-10">
            <div className="px-5 pt-5 pb-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800 text-lg">
                {editBudget ? "Edit Anggaran" : "Tambah Anggaran"}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
              {/* Category select */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Kategori
                </label>
                {editBudget ? (
                  <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 font-medium">
                    {editBudget.category}
                  </div>
                ) : (
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                  >
                    <option value="">-- Pilih kategori --</option>
                    {availableCategories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Batas Anggaran
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={
                      amountInput
                        ? parseInt(amountInput).toLocaleString("id-ID")
                        : ""
                    }
                    onChange={(e) =>
                      setAmountInput(
                        e.target.value.replace(/\./g, "").replace(/\D/g, "")
                      )
                    }
                    placeholder="0"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-lg font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              {error && (
                <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">
                  {error}
                </p>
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
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setDeleteTarget(null)}
          />
          <div className="relative bg-white rounded-2xl p-6 w-80 z-10 shadow-2xl">
            <h3 className="font-semibold text-gray-800 mb-2">
              Hapus Anggaran?
            </h3>
            <p className="text-sm text-gray-500 mb-5">
              Anggaran untuk kategori{" "}
              <span className="font-medium text-gray-700">{deleteTarget}</span>{" "}
              akan dihapus.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteTarget)}
                className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
