import { createBrowserClient } from '@supabase/ssr'
import type { Transaction, Category, Budget, RecurringTransaction } from './types'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

const supabase = createClient()

export async function getTransactions(): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .order('date', { ascending: false })

  if (error) {
    console.error('Error fetching transactions:', error)
    return []
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    type: row.type,
    amount: row.amount,
    category: row.category,
    date: row.date,
    note: row.note,
    paymentMethod: row.payment_method,
    createdAt: row.created_at,
  }))
}

export async function addTransaction(
  txData: Omit<Transaction, 'id' | 'createdAt'>
): Promise<Transaction | null> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: user.id,
      type: txData.type,
      amount: txData.amount,
      category: txData.category,
      date: txData.date,
      note: txData.note || '',
      payment_method: txData.paymentMethod || null,
    })
    .select()
    .single()

  if (error) {
    console.error('Error adding transaction:', error)
    return null
  }

  return {
    id: data.id,
    type: data.type,
    amount: data.amount,
    category: data.category,
    date: data.date,
    note: data.note,
    paymentMethod: data.payment_method,
    createdAt: data.created_at,
  }
}

export async function updateTransaction(
  id: string,
  txData: Partial<Omit<Transaction, 'id' | 'createdAt'>>
): Promise<Transaction | null> {
  const updateData: any = {};
  if (txData.type !== undefined) updateData.type = txData.type;
  if (txData.amount !== undefined) updateData.amount = txData.amount;
  if (txData.category !== undefined) updateData.category = txData.category;
  if (txData.date !== undefined) updateData.date = txData.date;
  if (txData.note !== undefined) updateData.note = txData.note;
  if (txData.paymentMethod !== undefined) updateData.payment_method = txData.paymentMethod;

  const { data, error } = await supabase
    .from('transactions')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating transaction:', error)
    return null
  }

  return {
    id: data.id,
    type: data.type,
    amount: data.amount,
    category: data.category,
    date: data.date,
    note: data.note,
    paymentMethod: data.payment_method,
    createdAt: data.created_at,
  }
}

export async function deleteTransaction(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting transaction:', error)
    return false
  }

  return true
}

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching categories:', error)
    return []
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    name: row.name,
    type: row.type,
    isDefault: row.is_default,
  }))
}

export async function addCategory(
  name: string,
  type: 'pemasukan' | 'pengeluaran'
): Promise<Category | null> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('categories')
    .insert({
      user_id: user.id,
      name,
      type,
      is_default: false,
    })
    .select()
    .single()

  if (error) {
    console.error('Error adding category:', error)
    return null
  }

  return {
    id: data.id,
    name: data.name,
    type: data.type,
    isDefault: data.is_default,
  }
}

export async function deleteCategory(id: string): Promise<boolean> {
  const { data: category } = await supabase
    .from('categories')
    .select('is_default')
    .eq('id', id)
    .single()

  if (category?.is_default) {
    return false
  }

  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting category:', error)
    return false
  }

  return true
}

export async function getBudgets(): Promise<Budget[]> {
  const { data, error } = await supabase
    .from('budgets')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching budgets:', error)
    return []
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    category: row.category,
    amount: row.amount,
    createdAt: row.created_at,
  }))
}

export async function setBudget(category: string, amount: number): Promise<Budget | null> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: existing } = await supabase
    .from('budgets')
    .select('*')
    .eq('category', category)
    .eq('user_id', user.id)
    .single()

  if (existing) {
    const { data, error } = await supabase
      .from('budgets')
      .update({ amount })
      .eq('id', existing.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating budget:', error)
      return null
    }

    return {
      id: data.id,
      category: data.category,
      amount: data.amount,
      createdAt: data.created_at,
    }
  }

  const { data, error } = await supabase
    .from('budgets')
    .insert({
      user_id: user.id,
      category,
      amount,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating budget:', error)
    return null
  }

  return {
    id: data.id,
    category: data.category,
    amount: data.amount,
    createdAt: data.created_at,
  }
}

export async function deleteBudget(category: string): Promise<void> {
  await supabase
    .from('budgets')
    .delete()
    .eq('category', category)
}

export async function getRecurringTransactions(): Promise<RecurringTransaction[]> {
  const { data, error } = await supabase
    .from('recurring_transactions')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching recurring transactions:', error)
    return []
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    type: row.type,
    amount: row.amount,
    category: row.category,
    dayOfMonth: row.day_of_month,
    note: row.note,
    isActive: row.is_active,
    lastGenerated: row.last_generated || '',
    createdAt: row.created_at,
  }))
}

export async function addRecurringTransaction(
  recData: Omit<RecurringTransaction, 'id' | 'createdAt' | 'lastGenerated' | 'isActive'>
): Promise<RecurringTransaction | null> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('recurring_transactions')
    .insert({
      user_id: user.id,
      type: recData.type,
      amount: recData.amount,
      category: recData.category,
      day_of_month: recData.dayOfMonth,
      note: recData.note || '',
      is_active: true,
      last_generated: null,
    })
    .select()
    .single()

  if (error) {
    console.error('Error adding recurring transaction:', error)
    return null
  }

  return {
    id: data.id,
    type: data.type,
    amount: data.amount,
    category: data.category,
    dayOfMonth: data.day_of_month,
    note: data.note,
    isActive: data.is_active,
    lastGenerated: data.last_generated || '',
    createdAt: data.created_at,
  }
}

export async function updateRecurringTransaction(
  id: string,
  recData: Partial<Omit<RecurringTransaction, 'id' | 'createdAt'>>
): Promise<RecurringTransaction | null> {
  const updateData: any = {}
  if (recData.type !== undefined) updateData.type = recData.type
  if (recData.amount !== undefined) updateData.amount = recData.amount
  if (recData.category !== undefined) updateData.category = recData.category
  if (recData.dayOfMonth !== undefined) updateData.day_of_month = recData.dayOfMonth
  if (recData.note !== undefined) updateData.note = recData.note
  if (recData.isActive !== undefined) updateData.is_active = recData.isActive
  if (recData.lastGenerated !== undefined) updateData.last_generated = recData.lastGenerated

  const { data, error } = await supabase
    .from('recurring_transactions')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating recurring transaction:', error)
    return null
  }

  return {
    id: data.id,
    type: data.type,
    amount: data.amount,
    category: data.category,
    dayOfMonth: data.day_of_month,
    note: data.note,
    isActive: data.is_active,
    lastGenerated: data.last_generated || '',
    createdAt: data.created_at,
  }
}

export async function deleteRecurringTransaction(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('recurring_transactions')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting recurring transaction:', error)
    return false
  }

  return true
}

export async function processRecurringTransactions(): Promise<number> {
  const recurring = await getRecurringTransactions()
  const active = recurring.filter((r) => r.isActive)
  
  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  
  let generated = 0
  
  for (const rec of active) {
    const lastGenMonth = rec.lastGenerated ? rec.lastGenerated.slice(0, 7) : ''
    
    if (lastGenMonth !== currentMonth) {
      const targetDate = new Date(now.getFullYear(), now.getMonth(), rec.dayOfMonth)
      if (targetDate > now) continue
      
      const dateStr = targetDate.toISOString().slice(0, 10)
      
      await addTransaction({
        type: rec.type,
        amount: rec.amount,
        category: rec.category,
        date: dateStr,
        note: rec.note + ' (otomatis)',
      })
      
      await updateRecurringTransaction(rec.id, { lastGenerated: dateStr })
      generated++
    }
  }
  
  return generated
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export interface BackupData {
  version: string
  exportDate: string
  transactions: Transaction[]
  categories: Category[]
  budgets: Budget[]
  recurring?: RecurringTransaction[]
}

export async function exportBackup(): Promise<BackupData> {
  const [transactions, categories, budgets, recurring] = await Promise.all([
    getTransactions(),
    getCategories(),
    getBudgets(),
    getRecurringTransactions(),
  ])

  return {
    version: '2.0',
    exportDate: new Date().toISOString(),
    transactions,
    categories,
    budgets,
    recurring,
  }
}

export async function exportBackupFile(): Promise<void> {
  const data = await exportBackup()
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  const timestamp = new Date().toISOString().slice(0, 10)
  a.download = `UangAing_Backup_${timestamp}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export async function importBackup(data: BackupData): Promise<{ success: boolean; error?: string }> {
  try {
    if (!data.version || !data.transactions || !data.categories) {
      return { success: false, error: 'Format backup tidak valid' }
    }

    console.log('Import backup to Supabase not yet implemented')
    return { success: false, error: 'Fitur import belum tersedia untuk database cloud' }
  } catch (error) {
    return {
      success: false,
      error: 'Gagal mengimpor data. File mungkin rusak.',
    }
  }
}

export async function clearAllData(): Promise<void> {
  console.log('Clear all data not available in Supabase version')
}

export function getSettings() {
  return {
    currency: 'IDR',
    locale: 'id-ID',
  }
}

export function saveSettings() {
  console.log('Settings saved (no-op for Supabase version)')
}

export const DEFAULT_CATEGORIES = []
