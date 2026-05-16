function computeStatus(amountPaid, amount, dueDate) {
  if (amountPaid >= amount) return "paid";
  if (amountPaid > 0) return "partially_paid";
  if (new Date(dueDate) < new Date()) return "overdue";
  return "pending";
}

function computeDaysOverdue(dueDate) {
  const now = new Date();
  const due = new Date(dueDate);
  if (due >= now) return null;
  return Math.floor((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
}

function computeNextAction(status, reminderCount, daysOverdue, hasActivePromise, dueDate) {
  if (status === "paid") return "Done";
  if (hasActivePromise) return "Waiting for payment";

  if (status === "overdue") {
    if (daysOverdue !== null && daysOverdue > 30) return "Call customer";
    return "Send reminder";
  }

  if (status === "partially_paid") {
    return "Ask for balance";
  }

  const daysUntilDue = Math.floor(
    (new Date(dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysUntilDue <= 3) return "Check in";
  return "No action";
}

function toInvoiceResponse(invoice, reminderCount, lastReminderAt, hasActivePromise) {
  const amount = invoice.amount;
  const amountPaid = invoice.amountPaid;
  const remainingBalance = Math.max(0, amount - amountPaid);
  const daysOverdue = computeDaysOverdue(invoice.dueDate);
  const status = computeStatus(amountPaid, amount, invoice.dueDate);
  const nextAction = computeNextAction(status, reminderCount, daysOverdue, hasActivePromise, invoice.dueDate);

  return {
    id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    customerName: invoice.customerName,
    customerEmail: invoice.customerEmail,
    amount,
    amountPaid,
    remainingBalance,
    dueDate: new Date(invoice.dueDate).toISOString(),
    status,
    notes: invoice.notes ?? null,
    createdAt: new Date(invoice.createdAt).toISOString(),
    updatedAt: new Date(invoice.updatedAt).toISOString(),
    nextAction,
    daysOverdue,
    reminderCount,
    lastReminderAt: lastReminderAt ? new Date(lastReminderAt).toISOString() : null,
  };
}

function urgencyScore(invoice) {
  let score = 0;
  if (invoice.status === "overdue") score += 100;
  if (invoice.status === "partially_paid") score += 50;
  if (invoice.daysOverdue !== null) score += invoice.daysOverdue;
  if (invoice.reminderCount === 0) score += 20;
  score += invoice.remainingBalance / 1000;
  return score;
}

module.exports = { computeStatus, computeDaysOverdue, computeNextAction, toInvoiceResponse, urgencyScore };
