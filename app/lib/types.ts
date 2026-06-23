export type TransactionType = "pemasukan" | "pengeluaran";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  date: string; // ISO string YYYY-MM-DD
  note: string;
  paymentMethod?: string;
  createdAt: string; // ISO string
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  isDefault: boolean;
}

export interface AppSettings {
  currency: string;
  locale: string;
}

export interface MonthlyStats {
  totalPemasukan: number;
  totalPengeluaran: number;
  saldo: number;
  byCategory: Record<string, number>;
}

export interface Budget {
  id: string;
  category: string;
  amount: number;
  createdAt: string;
}

export interface RecurringTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  dayOfMonth: number;
  note: string;
  isActive: boolean;
  lastGenerated: string;
  createdAt: string;
}
