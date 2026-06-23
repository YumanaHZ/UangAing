"use client";

import { useState, useEffect } from "react";
import { X, ChevronRight } from "lucide-react";

const STEPS = [
  {
    emoji: "👋",
    title: "Selamat datang di UangAing!",
    desc: "Catat pemasukan dan pengeluaranmu dengan mudah, kapan saja dan di mana saja.",
  },
  {
    emoji: "➕",
    title: "Tambah Transaksi",
    desc: "Tap tombol hijau di pojok kanan bawah untuk mencatat pemasukan atau pengeluaran baru.",
  },
  {
    emoji: "🎯",
    title: "Atur Anggaran",
    desc: "Tetapkan batas pengeluaran per kategori di halaman Anggaran agar keuanganmu lebih terkontrol.",
  },
  {
    emoji: "📊",
    title: "Lihat Laporan",
    desc: "Pantau tren keuanganmu di halaman Laporan dan ekspor data kapan saja.",
  },
];

const STORAGE_KEY = "uangaing_onboarded";

export default function OnboardingModal() {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const done = localStorage.getItem(STORAGE_KEY);
    if (!done) setShow(true);
  }, []);

  function handleNext() {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      localStorage.setItem(STORAGE_KEY, "1");
      setShow(false);
    }
  }

  function handleSkip() {
    localStorage.setItem(STORAGE_KEY, "1");
    setShow(false);
  }

  if (!show) return null;

  const current = STEPS[step];

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleSkip} />
      <div className="relative bg-white w-full md:w-96 md:rounded-3xl rounded-t-3xl shadow-2xl z-10 p-6 animate-slide-up">
        <button onClick={handleSkip} className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-gray-100 transition-colors">
          <X className="w-4 h-4 text-gray-400" />
        </button>

        <div className="text-center py-4">
          <div className="text-6xl mb-4">{current.emoji}</div>
          <h2 className="text-lg font-bold text-gray-800 mb-2">{current.title}</h2>
          <p className="text-sm text-gray-500 leading-relaxed">{current.desc}</p>
        </div>

        <div className="flex items-center gap-1.5 justify-center mb-5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === step ? "w-6 bg-green-500" : "w-1.5 bg-gray-200"
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="w-full py-3.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
        >
          {step < STEPS.length - 1 ? (
            <>Lanjut <ChevronRight className="w-4 h-4" /></>
          ) : (
            "Mulai Sekarang 🚀"
          )}
        </button>
      </div>
    </div>
  );
}
