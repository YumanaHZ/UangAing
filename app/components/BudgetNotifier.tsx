"use client";

import { useEffect, useCallback, useMemo } from "react";
import { createClient } from "../lib/supabase/client";

export default function BudgetNotifier() {
  const supabase = useMemo(() => createClient(), []);

  const checkBudgets = useCallback(async () => {
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);

    const [budgetsRes, txsRes] = await Promise.all([
      supabase.from("budgets").select("*"),
      supabase.from("transactions").select("*").eq("type", "pengeluaran").gte("date", startOfMonth).lte("date", endOfMonth),
    ]);

    const budgets = budgetsRes.data || [];
    const txs = txsRes.data || [];

    const usageMap: Record<string, number> = {};
    txs.forEach((t: any) => {
      usageMap[t.category] = (usageMap[t.category] || 0) + t.amount;
    });

    const lastNotified = localStorage.getItem("budget_notif_date");
    const today = now.toISOString().slice(0, 10);
    if (lastNotified === today) return;

    const alerts = budgets
      .map((b: any) => {
        const used = usageMap[b.category] || 0;
        const pct = b.amount > 0 ? Math.round((used / b.amount) * 100) : 0;
        return { category: b.category, pct, used, limit: b.amount };
      })
      .filter((a) => a.pct >= 80);

    if (alerts.length > 0) {
      const over = alerts.filter((a) => a.pct >= 100);
      const warn = alerts.filter((a) => a.pct < 100);

      let body = "";
      if (over.length > 0) body += `🚨 ${over.map((a) => a.category).join(", ")} melebihi anggaran!\n`;
      if (warn.length > 0) body += `⚠️ ${warn.map((a) => `${a.category} (${a.pct}%)`).join(", ")} mendekati batas.`;

      new Notification("UangAing - Peringatan Anggaran", {
        body: body.trim(),
        icon: "/icon-192.svg",
        tag: "budget-alert",
      });

      localStorage.setItem("budget_notif_date", today);
    }
  }, [supabase]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    checkBudgets();
    const interval = setInterval(checkBudgets, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, [checkBudgets]);

  return null;
}
