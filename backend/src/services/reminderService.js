const prisma = require("../db/prisma");
const { sendReminderEmail } = require("./emailService");

async function sendReminder(invoiceId, templateType) {
  const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
  if (!invoice) return null;

  const emailResult = await sendReminderEmail({
    to: invoice.customerEmail,
    customerName: invoice.customerName,
    invoiceNumber: invoice.invoiceNumber,
    amount: invoice.amount,
    remainingBalance: invoice.amount - invoice.amountPaid,
    dueDate: invoice.dueDate,
    templateType,
  });

  const status = emailResult.success ? "sent" : "failed";

  const reminder = await prisma.reminder.create({
    data: {
      invoiceId,
      templateType,
      status,
      messagePreview: emailResult.messagePreview,
    },
  });

  const label = templateType.charAt(0).toUpperCase() + templateType.slice(1);
  await prisma.activity.create({
    data: {
      invoiceId,
      type: emailResult.success ? "reminder_sent" : "reminder_failed",
      description: `${label} reminder ${emailResult.success ? "sent" : "failed"} to ${invoice.customerEmail}`,
    },
  });

  return { ...reminder, sentAt: new Date(reminder.sentAt).toISOString() };
}

async function listReminders(invoiceId) {
  const reminders = await prisma.reminder.findMany({
    where: { invoiceId },
    orderBy: { sentAt: "desc" },
  });
  return reminders.map((r) => ({ ...r, sentAt: new Date(r.sentAt).toISOString() }));
}

module.exports = { sendReminder, listReminders };
