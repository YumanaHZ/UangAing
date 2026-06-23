"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Trash2,
  Tag,
  Info,
  Download,
  AlertCircle,
} from "lucide-react";
import {
  getCategories,
  addCategory,
  deleteCategory,
  exportBackupFile,
} from "../lib/storage";
import type { Category } from "../lib/types";

export default function PengaturanPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCatName, setNewCatName] = useState("");
  const [newCatType, setNewCatType] = useState<"pemasukan" | "pengeluaran">("pengeluaran");
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [exportMsg, setExportMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    const cats = await getCategories();
    setCategories(cats);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const name = newCatName.trim();
    if (!name) {
      setError("Nama kategori tidak boleh kosong.");
      return;
    }
    const existing = categories.find(
      (c) => c.name.toLowerCase() === name.toLowerCase() && c.type === newCatType
    );
    if (existing) {
      setError("Kategori ini sudah ada.");
      return;
    }
    await addCategory(name, newCatType);
    setNewCatName("");
    loadData();
  }

  async function handleDelete(id: string) {
    const result = await deleteCategory(id);
    if (!result) setError("Kategori bawaan tidak dapat dihapus.");
    loadData();
    setDeleteId(null);
  }

  const pemasukanCats = categories.filter((c) => c.type === "pemasukan");
  const pengeluaranCats = categories.filter((c) => c.type === "pengeluaran");

  async function handleExport() {
    try {
      await exportBackupFile();
      setExportMsg({ type: "success", text: "Backup berhasil diunduh!" });
      setTimeout(() => setExportMsg(null), 3000);
    } catch {
      setExportMsg({ type: "error", text: "Gagal mengekspor data." });
      setTimeout(() => setExportMsg(null), 5000);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="font-bold text-gray-800 text-xl">Pengaturan</h1>

      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex gap-3">
        <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-blue-700 mb-0.5">
            Data tersimpan di cloud
          </p>
          <p className="text-xs text-blue-600">
            Semua data kamu tersimpan dengan aman di server cloud.
            Kamu bisa mengakses data dari perangkat manapun dengan login ke akun yang sama.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <h2 className="font-semibold text-gray-700 text-sm mb-3 flex items-center gap-2">
          <Download className="w-4 h-4 text-green-600" />
          Ekspor Data
        </h2>
        <p className="text-xs text-gray-500 mb-3">
          Unduh seluruh data kamu sebagai file JSON untuk arsip atau backup.
        </p>

        {exportMsg && (
          <div className={`flex items-start gap-2 px-3 py-2 rounded-lg mb-3 text-xs ${
            exportMsg.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
          }`}>
            {exportMsg.type === "success" ? (
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            )}
            <p>{exportMsg.text}</p>
          </div>
        )}

        <button
          onClick={handleExport}
          className="w-full flex items-center justify-center gap-2 py-3 border-2 border-green-200 rounded-xl text-sm font-medium text-green-700 hover:bg-green-50 transition-colors"
        >
          <Download className="w-4 h-4" />
          Ekspor Backup (JSON)
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <h2 className="font-semibold text-gray-700 text-sm mb-3 flex items-center gap-2">
          <Tag className="w-4 h-4 text-green-600" />
          Tambah Kategori Kustom
        </h2>
        <form onSubmit={handleAddCategory} className="space-y-3">
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
            <button
              type="button"
              onClick={() => setNewCatType("pengeluaran")}
              className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                newCatType === "pengeluaran"
                  ? "bg-red-500 text-white shadow-sm"
                  : "text-gray-600"
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setNewCatType("pemasukan")}
              className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                newCatType === "pemasukan"
                  ? "bg-green-600 text-white shadow-sm"
                  : "text-gray-600"
              }`}
            >
              Pemasukan
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Nama kategori baru..."
              maxLength={30}
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Tambah
            </button>
          </div>
          {error && (
            <p className="text-red-500 text-xs bg-red-50 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <h2 className="font-semibold text-gray-700 text-sm mb-3 flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full" />
          Kategori Pemasukan ({pemasukanCats.length})
        </h2>
        <div className="space-y-2">
          {pemasukanCats.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">{cat.name}</span>
                {cat.isDefault && (
                  <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                    bawaan
                  </span>
                )}
              </div>
              {!cat.isDefault && (
                <button
                  onClick={() => setDeleteId(cat.id)}
                  className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <h2 className="font-semibold text-gray-700 text-sm mb-3 flex items-center gap-2">
          <span className="w-2 h-2 bg-red-500 rounded-full" />
          Kategori Pengeluaran ({pengeluaranCats.length})
        </h2>
        <div className="space-y-2">
          {pengeluaranCats.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">{cat.name}</span>
                {cat.isDefault && (
                  <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                    bawaan
                  </span>
                )}
              </div>
              {!cat.isDefault && (
                <button
                  onClick={() => setDeleteId(cat.id)}
                  className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <h2 className="font-semibold text-gray-700 text-sm mb-3">Tentang UangAing</h2>
        <div className="space-y-1.5 text-xs text-gray-500">
          <p>Versi: 1.0.0 (MVP)</p>
          <p>Dibuat untuk membantu masyarakat mengelola keuangan pribadi.</p>
          <p>Seluruh fitur gratis selamanya. Tidak ada iklan.</p>
          <p className="text-gray-400 pt-1">&copy; 2026 UangAing</p>
        </div>
      </div>

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white rounded-2xl p-6 w-80 z-10 shadow-2xl">
            <h3 className="font-semibold text-gray-800 mb-2">Hapus Kategori?</h3>
            <p className="text-sm text-gray-500 mb-5">
              Kategori ini akan dihapus. Transaksi yang sudah ada tetap tersimpan.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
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
