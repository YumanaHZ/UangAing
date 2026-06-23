"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FileText,
  Download,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { getTransactions, formatCurrency } from "../lib/storage";
import type { Transaction } from "../lib/types";

function getMonthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
}

function getShortMonth(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString("id-ID", {
    month: "short",
  });
}

function exportCSV(transactions: Transaction[], year: number, month: number) {
  const filtered = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  const header = ["Tanggal", "Tipe", "Kategori", "Nominal", "Catatan"];
  const rows = filtered.map((t) => [
    t.date,
    t.type,
    t.category,
    t.amount.toString(),
    `"${t.note.replace(/"/g, '""')}"`,
  ]);

  const csvContent = [header, ...rows].map((r) => r.join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `UangAing_${year}-${String(month + 1).padStart(2, "0")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

async function exportPDF(
  transactions: Transaction[],
  year: number,
  month: number
) {
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  const filtered = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  const totalPemasukan = filtered
    .filter((t) => t.type === "pemasukan")
    .reduce((s, t) => s + t.amount, 0);
  const totalPengeluaran = filtered
    .filter((t) => t.type === "pengeluaran")
    .reduce((s, t) => s + t.amount, 0);
  const saldo = totalPemasukan - totalPengeluaran;

  const doc = new jsPDF();

  // Title
  doc.setFontSize(18);
  doc.setTextColor(22, 163, 74);
  doc.text("UangAing", 14, 18);
  doc.setFontSize(12);
  doc.setTextColor(51, 51, 51);
  doc.text(
    `Laporan Keuangan - ${getMonthLabel(year, month)}`,
    14,
    26
  );

  // Summary box
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Total Pemasukan: ${formatCurrency(totalPemasukan)}`, 14, 40);
  doc.text(`Total Pengeluaran: ${formatCurrency(totalPengeluaran)}`, 14, 48);
  doc.text(
    `Saldo Bersih: ${saldo >= 0 ? "+" : ""}${formatCurrency(saldo)}`,
    14,
    56
  );

  // Table
  autoTable(doc, {
    startY: 65,
    head: [["Tanggal", "Tipe", "Kategori", "Nominal", "Catatan"]],
    body: filtered.map((t) => [
      t.date,
      t.type,
      t.category,
      formatCurrency(t.amount),
      t.note,
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [22, 163, 74] },
  });

  doc.save(`UangAing_${year}-${String(month + 1).padStart(2, "0")}.pdf`);
}

export default function LaporanPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const loadData = useCallback(async () => {
    const txs = await getTransactions();
    setTransactions(txs);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else setViewMonth((m) => m - 1);
  }
  function nextMonth() {
    const nowDate = new Date();
    if (
      viewYear > nowDate.getFullYear() ||
      (viewYear === nowDate.getFullYear() && viewMonth >= nowDate.getMonth())
    )
      return;
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else setViewMonth((m) => m + 1);
  }

  const isCurrentMonth =
    viewYear === now.getFullYear() && viewMonth === now.getMonth();

  const monthTxs = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
  });

  const totalPemasukan = monthTxs
    .filter((t) => t.type === "pemasukan")
    .reduce((s, t) => s + t.amount, 0);
  const totalPengeluaran = monthTxs
    .filter((t) => t.type === "pengeluaran")
    .reduce((s, t) => s + t.amount, 0);
  const saldo = totalPemasukan - totalPengeluaran;

  // Category breakdown
  const categoryMap: Record<string, { pemasukan: number; pengeluaran: number }> = {};
  monthTxs.forEach((t) => {
    if (!categoryMap[t.category])
      categoryMap[t.category] = { pemasukan: 0, pengeluaran: 0 };
    categoryMap[t.category][t.type] += t.amount;
  });

  const categoryData = Object.entries(categoryMap)
    .map(([name, vals]) => ({ name, ...vals }))
    .sort((a, b) => b.pengeluaran + b.pemasukan - (a.pengeluaran + a.pemasukan));

  // 6-month trend
  const trendData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(viewYear, viewMonth - 5 + i, 1);
    const y = d.getFullYear();
    const m = d.getMonth();
    const txs = transactions.filter((t) => {
      const td = new Date(t.date);
      return td.getFullYear() === y && td.getMonth() === m;
    });
    return {
      name: getShortMonth(y, m),
      Pemasukan: txs
        .filter((t) => t.type === "pemasukan")
        .reduce((s, t) => s + t.amount, 0),
      Pengeluaran: txs
        .filter((t) => t.type === "pengeluaran")
        .reduce((s, t) => s + t.amount, 0),
    };
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-gray-800 text-xl">Laporan</h1>
      </div>

      {/* Month selector */}
      <div className="flex items-center justify-center gap-2 bg-white rounded-xl border border-gray-200 px-3 py-2">
        <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-lg">
          <ChevronLeft className="w-4 h-4 text-gray-600" />
        </button>
        <span className="text-sm font-medium text-gray-700 flex-1 text-center">
          {getMonthLabel(viewYear, viewMonth)}
        </span>
        <button
          onClick={nextMonth}
          disabled={isCurrentMonth}
          className={`p-1 rounded-lg ${isCurrentMonth ? "opacity-30 cursor-not-allowed" : "hover:bg-gray-100"}`}
        >
          <ChevronRight className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm text-center">
          <div className="flex justify-center mb-1">
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-xs text-gray-500 mb-1">Pemasukan</div>
          <div className="text-sm font-bold text-green-600 leading-tight">
            {formatCurrency(totalPemasukan)}
          </div>
        </div>
        <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm text-center">
          <div className="flex justify-center mb-1">
            <TrendingDown className="w-5 h-5 text-red-500" />
          </div>
          <div className="text-xs text-gray-500 mb-1">Pengeluaran</div>
          <div className="text-sm font-bold text-red-500 leading-tight">
            {formatCurrency(totalPengeluaran)}
          </div>
        </div>
        <div
          className={`p-3 rounded-2xl border shadow-sm text-center ${
            saldo >= 0
              ? "bg-green-50 border-green-100"
              : "bg-red-50 border-red-100"
          }`}
        >
          <div className="text-xs text-gray-500 mb-1">Saldo</div>
          <div
            className={`text-sm font-bold leading-tight ${
              saldo >= 0 ? "text-green-700" : "text-red-600"
            }`}
          >
            {formatCurrency(Math.abs(saldo))}
          </div>
        </div>
      </div>

      {/* 6-month trend chart */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <h2 className="font-semibold text-gray-700 text-sm mb-3">
          Tren 6 Bulan Terakhir
        </h2>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendData} barSize={12}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis
                tick={{ fontSize: 10 }}
                tickFormatter={(v) =>
                  v >= 1_000_000
                    ? `${(v / 1_000_000).toFixed(1)}jt`
                    : v >= 1000
                    ? `${(v / 1000).toFixed(0)}rb`
                    : v
                }
              />
              <Tooltip
                formatter={(value) => value ? [formatCurrency(Number(value))] : [""]}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Pemasukan" fill="#16a34a" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Pengeluaran" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category breakdown */}
      {categoryData.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <h2 className="font-semibold text-gray-700 text-sm mb-3">
            Rincian per Kategori
          </h2>
          <div className="space-y-2">
            {categoryData.map(({ name, pemasukan, pengeluaran }) => (
              <div key={name} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-700 font-medium">{name}</span>
                <div className="text-right">
                  {pemasukan > 0 && (
                    <div className="text-xs text-green-600 font-medium">
                      +{formatCurrency(pemasukan)}
                    </div>
                  )}
                  {pengeluaran > 0 && (
                    <div className="text-xs text-red-500 font-medium">
                      -{formatCurrency(pengeluaran)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Export buttons */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <h2 className="font-semibold text-gray-700 text-sm mb-3">
          Ekspor Laporan Bulanan
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => exportCSV(transactions, viewYear, viewMonth)}
            className="flex items-center justify-center gap-2 py-3 border-2 border-green-200 rounded-xl text-sm font-medium text-green-700 hover:bg-green-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            Ekspor CSV
          </button>
          <button
            onClick={() => exportPDF(transactions, viewYear, viewMonth)}
            className="flex items-center justify-center gap-2 py-3 border-2 border-blue-200 rounded-xl text-sm font-medium text-blue-700 hover:bg-blue-50 transition-colors"
          >
            <FileText className="w-4 h-4" />
            Ekspor PDF
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2 text-center">
          Data akan diunduh sebagai file ke perangkat kamu.
        </p>
      </div>
    </div>
  );
}
