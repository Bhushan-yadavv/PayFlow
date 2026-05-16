const {
  listInvoices,
  getInvoiceDetail,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  markInvoicePaid,
  addPartialPayment,
} = require("../services/invoiceService");
const { sendReminder, listReminders } = require("../services/reminderService");
const { listPromises, createPromise, updatePromise } = require("../services/promiseService");
const prisma = require("../db/prisma");

function parseId(raw) {
  const val = Array.isArray(raw) ? raw[0] : raw;
  return parseInt(val, 10);
}

async function getInvoices(req, res) {
  try {
    const invoices = await listInvoices(req.query);
    res.json(invoices);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to list invoices" });
  }
}

async function getInvoice(req, res) {
  try {
    const id = parseId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const detail = await getInvoiceDetail(id);
    if (!detail) return res.status(404).json({ error: "Invoice not found" });
    res.json(detail);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to get invoice" });
  }
}

async function postInvoice(req, res) {
  try {
    const { invoiceNumber, customerName, customerEmail, amount, dueDate, notes } = req.body;
    if (!invoiceNumber || !customerName || !customerEmail || !amount || !dueDate) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const invoice = await createInvoice({ invoiceNumber, customerName, customerEmail, amount, dueDate, notes });
    res.status(201).json(invoice);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create invoice" });
  }
}

async function patchInvoice(req, res) {
  try {
    const id = parseId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const invoice = await updateInvoice(id, req.body);
    if (!invoice) return res.status(404).json({ error: "Invoice not found" });
    res.json(invoice);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update invoice" });
  }
}

async function removeInvoice(req, res) {
  try {
    const id = parseId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const deleted = await deleteInvoice(id);
    if (!deleted) return res.status(404).json({ error: "Invoice not found" });
    res.sendStatus(204);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete invoice" });
  }
}

async function patchMarkPaid(req, res) {
  try {
    const id = parseId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const invoice = await markInvoicePaid(id);
    if (!invoice) return res.status(404).json({ error: "Invoice not found" });
    res.json(invoice);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to mark invoice as paid" });
  }
}

async function postPartialPayment(req, res) {
  try {
    const id = parseId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const { amount } = req.body;
    if (!amount || isNaN(parseFloat(amount))) {
      return res.status(400).json({ error: "amount is required" });
    }
    const invoice = await addPartialPayment(id, parseFloat(amount));
    if (!invoice) return res.status(404).json({ error: "Invoice not found" });
    res.json(invoice);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add partial payment" });
  }
}

async function getReminders(req, res) {
  try {
    const id = parseId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    res.json(await listReminders(id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to list reminders" });
  }
}

async function postReminder(req, res) {
  try {
    const id = parseId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const { templateType } = req.body;
    if (!templateType || !["friendly", "overdue", "final"].includes(templateType)) {
      return res.status(400).json({ error: "Invalid templateType" });
    }
    const reminder = await sendReminder(id, templateType);
    if (!reminder) return res.status(404).json({ error: "Invoice not found" });
    res.status(201).json(reminder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to send reminder" });
  }
}

async function getActivities(req, res) {
  try {
    const id = parseId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const activities = await prisma.activity.findMany({
      where: { invoiceId: id },
      orderBy: { createdAt: "desc" },
    });
    res.json(activities.map((a) => ({ ...a, createdAt: new Date(a.createdAt).toISOString() })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to list activities" });
  }
}

async function getPromises(req, res) {
  try {
    const id = parseId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    res.json(await listPromises(id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to list promises" });
  }
}

async function postPromise(req, res) {
  try {
    const id = parseId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const { promisedDate, note } = req.body;
    if (!promisedDate) return res.status(400).json({ error: "promisedDate is required" });
    const promise = await createPromise(id, { promisedDate, note });
    if (!promise) return res.status(404).json({ error: "Invoice not found" });
    res.status(201).json(promise);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create promise" });
  }
}

async function patchPromise(req, res) {
  try {
    const id = parseId(req.params.id);
    const promiseId = parseId(req.params.promiseId);
    if (isNaN(id) || isNaN(promiseId)) return res.status(400).json({ error: "Invalid id" });
    const promise = await updatePromise(id, promiseId, req.body);
    if (!promise) return res.status(404).json({ error: "Promise not found" });
    res.json(promise);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update promise" });
  }
}

module.exports = {
  getInvoices, getInvoice, postInvoice, patchInvoice, removeInvoice,
  patchMarkPaid, postPartialPayment,
  getReminders, postReminder,
  getActivities,
  getPromises, postPromise, patchPromise,
};
