const prisma = require("../db/prisma");
const { toInvoiceResponse, urgencyScore } = require("../utils/invoiceHelpers");

async function getDashboard(req, res) {
  try {
    const allInvoices = await prisma.invoice.findMany();

    if (allInvoices.length === 0) {
      return res.json({
        summary: {
          totalInvoices: 0,
          totalInvoiceAmount: 0,
          totalPaidAmount: 0,
          totalUnpaidAmount: 0,
          overdueCount: 0,
          paidCount: 0,
          pendingCount: 0,
          partiallyPaidCount: 0,
        },
        needsAttention: [],
        agingBuckets: { dueToday: [], overdueOneToSeven: [], overdueEightToThirty: [], overdueThirtyPlus: [] },
      });
    }

    const ids = allInvoices.map((i) => i.id);
    const [allReminders, allActivePromises] = await Promise.all([
      prisma.reminder.findMany({ where: { invoiceId: { in: ids } } }),
      prisma.promise.findMany({ where: { invoiceId: { in: ids }, status: "pending" } }),
    ]);

    const remindersByInvoice = new Map();
    for (const r of allReminders) {
      const list = remindersByInvoice.get(r.invoiceId) ?? [];
      list.push(r);
      remindersByInvoice.set(r.invoiceId, list);
    }
    const activePromiseIds = new Set(allActivePromises.map((p) => p.invoiceId));

    const enriched = allInvoices.map((inv) => {
      const reminders = remindersByInvoice.get(inv.id) ?? [];
      const last = reminders.length ? reminders.reduce((a, b) => (a.sentAt > b.sentAt ? a : b)) : null;
      return toInvoiceResponse(inv, reminders.length, last?.sentAt ?? null, activePromiseIds.has(inv.id));
    });

    const todayStr = new Date().toDateString();

    const summary = {
      totalInvoices: enriched.length,
      totalInvoiceAmount: enriched.reduce((s, i) => s + i.amount, 0),
      totalPaidAmount: enriched.reduce((s, i) => s + i.amountPaid, 0),
      totalUnpaidAmount: enriched.filter((i) => i.status !== "paid").reduce((s, i) => s + i.remainingBalance, 0),
      overdueCount: enriched.filter((i) => i.status === "overdue").length,
      paidCount: enriched.filter((i) => i.status === "paid").length,
      pendingCount: enriched.filter((i) => i.status === "pending").length,
      partiallyPaidCount: enriched.filter((i) => i.status === "partially_paid").length,
    };

    const needsAttention = enriched
      .filter((i) => i.status !== "paid")
      .sort((a, b) => urgencyScore(b) - urgencyScore(a))
      .slice(0, 10);

    const agingBuckets = {
      dueToday: enriched.filter((i) => i.status !== "paid" && new Date(i.dueDate).toDateString() === todayStr),
      overdueOneToSeven: enriched.filter((i) => i.daysOverdue !== null && i.daysOverdue >= 1 && i.daysOverdue <= 7),
      overdueEightToThirty: enriched.filter((i) => i.daysOverdue !== null && i.daysOverdue >= 8 && i.daysOverdue <= 30),
      overdueThirtyPlus: enriched.filter((i) => i.daysOverdue !== null && i.daysOverdue > 30),
    };

    res.json({ summary, needsAttention, agingBuckets });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load dashboard" });
  }
}

module.exports = { getDashboard };
