export const CATEGORY_EMOJI: Record<string, string> = {
  "Gaji": "💰",
  "Bonus": "🎁",
  "Freelance": "💻",
  "Investasi": "📈",
  "Makan & Minum": "🍔",
  "Transportasi": "🚗",
  "Tagihan": "📄",
  "Hiburan": "🎮",
  "Belanja": "🛒",
  "Kesehatan": "💊",
  "Pendidikan": "📚",
  "Lainnya": "📦",
};

export const PAYMENT_METHODS = {
  PEMASUKAN: [
    { value: "bank_bca", label: "Bank BCA", emoji: "🏦" },
    { value: "bank_mandiri", label: "Bank Mandiri", emoji: "🏦" },
    { value: "bank_bri", label: "Bank BRI", emoji: "🏦" },
    { value: "bank_bni", label: "Bank BNI", emoji: "🏦" },
    { value: "bank_cimb", label: "Bank CIMB", emoji: "🏦" },
    { value: "gopay", label: "GoPay", emoji: "💳" },
    { value: "ovo", label: "OVO", emoji: "💳" },
    { value: "dana", label: "DANA", emoji: "💳" },
    { value: "shopeepay", label: "ShopeePay", emoji: "💳" },
    { value: "cash", label: "Tunai", emoji: "💵" },
    { value: "other", label: "Lainnya", emoji: "💰" },
  ],
  PENGELUARAN: [
    { value: "bank_bca", label: "Bank BCA", emoji: "🏦" },
    { value: "bank_mandiri", label: "Bank Mandiri", emoji: "🏦" },
    { value: "bank_bri", label: "Bank BRI", emoji: "🏦" },
    { value: "bank_bni", label: "Bank BNI", emoji: "🏦" },
    { value: "bank_cimb", label: "Bank CIMB", emoji: "🏦" },
    { value: "gopay", label: "GoPay", emoji: "💳" },
    { value: "ovo", label: "OVO", emoji: "💳" },
    { value: "dana", label: "DANA", emoji: "💳" },
    { value: "shopeepay", label: "ShopeePay", emoji: "💳" },
    { value: "cash", label: "Tunai", emoji: "💵" },
    { value: "debit", label: "Kartu Debit", emoji: "💳" },
    { value: "credit", label: "Kartu Kredit", emoji: "💳" },
    { value: "other", label: "Lainnya", emoji: "💰" },
  ],
};

export function getPaymentMethodLabel(value: string | undefined): string {
  if (!value) return "";
  const all = [...PAYMENT_METHODS.PEMASUKAN, ...PAYMENT_METHODS.PENGELUARAN];
  const found = all.find((m) => m.value === value);
  return found ? `${found.emoji} ${found.label}` : value;
}

export function getCategoryEmoji(name: string): string {
  if (CATEGORY_EMOJI[name]) return CATEGORY_EMOJI[name];
  const lower = name.toLowerCase();
  if (lower.includes("makan") || lower.includes("food") || lower.includes("resto")) return "🍔";
  if (lower.includes("transport") || lower.includes("bensin") || lower.includes("parkir")) return "🚗";
  if (lower.includes("belanja") || lower.includes("shop")) return "🛒";
  if (lower.includes("tagihan") || lower.includes("listrik") || lower.includes("air") || lower.includes("internet")) return "📄";
  if (lower.includes("hiburan") || lower.includes("game") || lower.includes("film") || lower.includes("musik")) return "🎮";
  if (lower.includes("kesehatan") || lower.includes("dokter") || lower.includes("obat")) return "💊";
  if (lower.includes("pendidikan") || lower.includes("kursus") || lower.includes("buku")) return "📚";
  if (lower.includes("gaji") || lower.includes("salary")) return "💰";
  if (lower.includes("bonus")) return "🎁";
  if (lower.includes("freelance")) return "💻";
  if (lower.includes("investasi") || lower.includes("saham") || lower.includes("crypto")) return "📈";
  if (lower.includes("sewa") || lower.includes("kos") || lower.includes("kontrakan")) return "🏠";
  if (lower.includes("donasi") || lower.includes("sedekah") || lower.includes("zakat")) return "🤲";
  if (lower.includes("pakaian") || lower.includes("baju")) return "👕";
  if (lower.includes("olahraga") || lower.includes("gym")) return "🏋️";
  if (lower.includes("liburan") || lower.includes("travel") || lower.includes("wisata")) return "✈️";
  if (lower.includes("hewan") || lower.includes("pet")) return "🐾";
  if (lower.includes("pulsa") || lower.includes("telepon") || lower.includes("hp")) return "📱";
  return "📌";
}

export function hapticFeedback(type: "light" | "medium" | "success" = "light") {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  switch (type) {
    case "light":
      navigator.vibrate(10);
      break;
    case "medium":
      navigator.vibrate(20);
      break;
    case "success":
      navigator.vibrate([10, 50, 10]);
      break;
  }
}
