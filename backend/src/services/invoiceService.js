const prisma = require("../db/prisma");
const { toInvoiceResponse, computeStatus } = require("../utils/invoiceHelpers");

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

function matchesInvoiceSearch(invoice, rawSearch) {
  const query = String(rawSearch ?? "").trim().toLowerCase();
  if (!query) return true;

  const normalizedQuery = query.replace(/^#/, "");
  return [
    String(invoice.id),
    invoice.invoiceNumber,
    invoice.customerName,
    invoice.customerEmail,
  ].some((value) => String(value).toLowerCase().includes(normalizedQuery));
}

async function enrichInvoice(invoice) {
  const [reminders, activePromises] = await Promise.all([
    prisma.reminder.findMany({ where: { invoiceId: invoice.id } }),
    prisma.promise.findMany({ where: { invoiceId: invoice.id, status: "pending" } }),
  ]);
  const lastReminder = reminders.length
    ? reminders.reduce((a, b) => (a.sentAt > b.sentAt ? a : b))
    : null;
  return toInvoiceResponse(invoice, reminders.length, lastReminder?.sentAt ?? null, activePromises.length > 0);
}

async function enrichInvoiceBatch(rows) {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);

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

  return rows.map((inv) => {
    const reminders = remindersByInvoice.get(inv.id) ?? [];
    const last = reminders.length ? reminders.reduce((a, b) => (a.sentAt > b.sentAt ? a : b)) : null;
    return toInvoiceResponse(inv, reminders.length, last?.sentAt ?? null, activePromiseIds.has(inv.id));
  });
}

async function listInvoices(params = {}) {
  let rows = await prisma.invoice.findMany();

  if (params.search) {
    rows = rows.filter((r) => matchesInvoiceSearch(r, params.search));
  }

  let enriched = await enrichInvoiceBatch(rows);

  if (params.status) enriched = enriched.filter((i) => i.status === params.status);
  if (params.overdue === "true") enriched = enriched.filter((i) => i.status === "overdue");
  if (params.unpaid === "true") enriched = enriched.filter((i) => i.status !== "paid");
  if (params.due_soon === "true") {
    const threeDays = new Date();
    threeDays.setDate(threeDays.getDate() + 3);
    enriched = enriched.filter((i) => {
      const due = new Date(i.dueDate);
      return i.status !== "paid" && due <= threeDays && due >= new Date();
    });
  }

  switch (params.sort) {
    case "due_date_asc":
      enriched.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
      break;
    case "due_date_desc":
      enriched.sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));
      break;
    case "amount_desc":
      enriched.sort((a, b) => b.amount - a.amount);
      break;
    case "most_overdue":
      enriched.sort((a, b) => (b.daysOverdue ?? 0) - (a.daysOverdue ?? 0));
      break;
    default:
      enriched.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }

  return enriched;
}

async function getInvoiceDetail(id) {
  const invoice = await prisma.invoice.findUnique({ where: { id } });
  if (!invoice) return null;

  const [reminders, activities, promises, customerInvoices] = await Promise.all([
    prisma.reminder.findMany({ where: { invoiceId: id } }),
    prisma.activity.findMany({ where: { invoiceId: id }, orderBy: { createdAt: "desc" } }),
    prisma.promise.findMany({ where: { invoiceId: id }, orderBy: { createdAt: "desc" } }),
    prisma.invoice.findMany({ where: { customerEmail: invoice.customerEmail } }),
  ]);

  const activePromises = promises.filter((p) => p.status === "pending");
  const lastReminder = reminders.length
    ? reminders.reduce((a, b) => (a.sentAt > b.sentAt ? a : b))
    : null;

  const invoiceResponse = toInvoiceResponse(invoice, reminders.length, lastReminder?.sentAt ?? null, activePromises.length > 0);

  const unpaidCustomerInvoices = customerInvoices.filter((ci) => {
    return ci.id !== invoice.id && computeStatus(ci.amountPaid, ci.amount, ci.dueDate) !== "paid";
  });

  const customerContext = {
    totalUnpaidInvoices: unpaidCustomerInvoices.length,
    totalUnpaidAmount: unpaidCustomerInvoices.reduce((sum, ci) => sum + Math.max(0, ci.amount - ci.amountPaid), 0),
    remindersSentCount: reminders.length,
    lastReminderAt: lastReminder ? new Date(lastReminder.sentAt).toISOString() : null,
  };

  return {
    invoice: invoiceResponse,
    customerContext,
    activities: activities.map((a) => ({ ...a, createdAt: new Date(a.createdAt).toISOString() })),
    reminders: reminders.map((r) => ({ ...r, sentAt: new Date(r.sentAt).toISOString() })),
    promises: promises.map((p) => ({
      ...p,
      promisedDate: new Date(p.promisedDate).toISOString(),
      createdAt: new Date(p.createdAt).toISOString(),
      note: p.note ?? null,
    })),
  };
}

async function createInvoice(data) {
  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber: data.invoiceNumber,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      amount: parseFloat(data.amount),
      dueDate: new Date(data.dueDate),
      notes: data.notes ?? null,
    },
  });

  await prisma.activity.create({
    data: {
      invoiceId: invoice.id,
      type: "invoice_created",
      description: `Invoice ${data.invoiceNumber} created for ${data.customerName} — ${formatCurrency(parseFloat(data.amount))} due ${new Date(data.dueDate).toLocaleDateString("en-US")}`,
    },
  });

  return toInvoiceResponse(invoice, 0, null, false);
}

async function updateInvoice(id, data) {
  const updateData = { updatedAt: new Date() };
  if (data.invoiceNumber !== undefined) updateData.invoiceNumber = data.invoiceNumber;
  if (data.customerName !== undefined) updateData.customerName = data.customerName;
  if (data.customerEmail !== undefined) updateData.customerEmail = data.customerEmail;
  if (data.amount !== undefined) updateData.amount = parseFloat(data.amount);
  if (data.dueDate !== undefined) updateData.dueDate = new Date(data.dueDate);
  if (data.notes !== undefined) updateData.notes = data.notes;

  try {
    const invoice = await prisma.invoice.update({ where: { id }, data: updateData });

    if (data.status) {
      await prisma.activity.create({
        data: { invoiceId: invoice.id, type: "status_changed", description: `Status updated to ${data.status}` },
      });
    }

    return enrichInvoice(invoice);
  } catch {
    return null;
  }
}

async function deleteInvoice(id) {
  try {
    await prisma.invoice.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}

async function markInvoicePaid(id) {
  const existing = await prisma.invoice.findUnique({ where: { id } });
  if (!existing) return null;

  const invoice = await prisma.invoice.update({
    where: { id },
    data: { amountPaid: existing.amount, updatedAt: new Date() },
  });

  await prisma.activity.create({
    data: {
      invoiceId: invoice.id,
      type: "marked_paid",
      description: `Invoice marked as paid — ${formatCurrency(existing.amount)}`,
    },
  });

  return enrichInvoice(invoice);
}

async function addPartialPayment(id, paymentAmount) {
  const existing = await prisma.invoice.findUnique({ where: { id } });
  if (!existing) return null;

  const newPaid = Math.min(existing.amountPaid + paymentAmount, existing.amount);

  const invoice = await prisma.invoice.update({
    where: { id },
    data: { amountPaid: newPaid, updatedAt: new Date() },
  });

  await prisma.activity.create({
    data: {
      invoiceId: invoice.id,
      type: "partial_payment",
      description: `Partial payment received — ${formatCurrency(paymentAmount)} (total paid: ${formatCurrency(newPaid)} of ${formatCurrency(existing.amount)})`,
    },
  });

  return enrichInvoice(invoice);
}

module.exports = {
  listInvoices,
  getInvoiceDetail,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  markInvoicePaid,
  addPartialPayment,
  enrichInvoice,
};
