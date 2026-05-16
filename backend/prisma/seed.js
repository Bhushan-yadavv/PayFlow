const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

function money(amount) {
  return `INR ${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function daysFromNow(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

const invoices = [
  {
    invoiceNumber: "DEMO-1001",
    customerName: "Acme Analytics",
    customerEmail: "billing@acmeanalytics.com",
    amount: 4200,
    amountPaid: 0,
    dueDate: daysFromNow(-35),
    notes: "Enterprise analytics rollout. Needs final escalation if no response this week.",
    reminders: [
      { templateType: "friendly", status: "sent", messagePreview: "Friendly reminder for invoice DEMO-1001", sentAt: daysFromNow(-28) },
      { templateType: "overdue", status: "sent", messagePreview: "Overdue reminder for invoice DEMO-1001", sentAt: daysFromNow(-14) },
      { templateType: "final", status: "sent", messagePreview: "Final notice for invoice DEMO-1001", sentAt: daysFromNow(-4) },
    ],
    activities: [
      { type: "invoice_created", description: `Invoice DEMO-1001 created for Acme Analytics - ${money(4200)} due 35 days ago` },
      { type: "reminder_sent", description: "Final reminder sent - customer has not replied yet" },
    ],
  },
  {
    invoiceNumber: "DEMO-1002",
    customerName: "Northstar Studio",
    customerEmail: "finance@northstar.studio",
    amount: 1850,
    amountPaid: 0,
    dueDate: daysFromNow(-3),
    notes: "Design retainer renewal.",
    reminders: [
      { templateType: "overdue", status: "sent", messagePreview: "Overdue reminder for invoice DEMO-1002", sentAt: daysFromNow(-1) },
    ],
    promises: [
      { promisedDate: daysFromNow(4), status: "pending", note: "Client promised payment after internal approval." },
    ],
    activities: [
      { type: "invoice_created", description: `Invoice DEMO-1002 created for Northstar Studio - ${money(1850)} due 3 days ago` },
      { type: "promise_added", description: "Promise to pay recorded for later this week" },
    ],
  },
  {
    invoiceNumber: "DEMO-1003",
    customerName: "Brightline Health",
    customerEmail: "ap@brightlinehealth.com",
    amount: 6100,
    amountPaid: 2500,
    dueDate: daysFromNow(-12),
    notes: "Partial payment received. Follow up on remaining balance.",
    reminders: [
      { templateType: "friendly", status: "sent", messagePreview: "Friendly reminder for invoice DEMO-1003", sentAt: daysFromNow(-7) },
    ],
    activities: [
      { type: "invoice_created", description: `Invoice DEMO-1003 created for Brightline Health - ${money(6100)} due 12 days ago` },
      { type: "partial_payment", description: `Partial payment received - ${money(2500)}` },
    ],
  },
  {
    invoiceNumber: "DEMO-1004",
    customerName: "Cedar & Co.",
    customerEmail: "accounts@cedarco.example",
    amount: 975,
    amountPaid: 975,
    dueDate: daysFromNow(-8),
    notes: "Paid in full.",
    activities: [
      { type: "invoice_created", description: `Invoice DEMO-1004 created for Cedar & Co. - ${money(975)}` },
      { type: "marked_paid", description: `Invoice marked as paid - ${money(975)}` },
    ],
  },
  {
    invoiceNumber: "DEMO-1005",
    customerName: "Metro Logistics",
    customerEmail: "payables@metrologistics.com",
    amount: 3250,
    amountPaid: 0,
    dueDate: daysFromNow(7),
    notes: "Upcoming freight platform invoice.",
    activities: [
      { type: "invoice_created", description: `Invoice DEMO-1005 created for Metro Logistics - ${money(3250)} due next week` },
    ],
  },
  {
    invoiceNumber: "DEMO-1006",
    customerName: "PixelForge Labs",
    customerEmail: "ops@pixelforgelabs.dev",
    amount: 12900,
    amountPaid: 0,
    dueDate: daysFromNow(21),
    notes: "Large upcoming implementation invoice.",
    activities: [
      { type: "invoice_created", description: `Invoice DEMO-1006 created for PixelForge Labs - ${money(12900)} due in 21 days` },
    ],
  },
  {
    invoiceNumber: "DEMO-1007",
    customerName: "Kaveri Foods",
    customerEmail: "accounts@kaverifoods.in",
    amount: 7800,
    amountPaid: 3000,
    dueDate: daysFromNow(-5),
    notes: "Restaurant supply invoice. Owner asked for split payment.",
    reminders: [
      { templateType: "friendly", status: "sent", messagePreview: "Friendly reminder for invoice DEMO-1007", sentAt: daysFromNow(-2) },
    ],
    activities: [
      { type: "invoice_created", description: `Invoice DEMO-1007 created for Kaveri Foods - ${money(7800)} due 5 days ago` },
      { type: "partial_payment", description: `Partial payment received - ${money(3000)}` },
    ],
  },
  {
    invoiceNumber: "DEMO-1008",
    customerName: "Indigo Retail",
    customerEmail: "finance@indigoretail.in",
    amount: 22400,
    amountPaid: 0,
    dueDate: daysFromNow(-48),
    notes: "High-value overdue invoice. Escalation recommended.",
    reminders: [
      { templateType: "friendly", status: "sent", messagePreview: "Friendly reminder for invoice DEMO-1008", sentAt: daysFromNow(-35) },
      { templateType: "overdue", status: "sent", messagePreview: "Overdue reminder for invoice DEMO-1008", sentAt: daysFromNow(-20) },
      { templateType: "final", status: "sent", messagePreview: "Final notice for invoice DEMO-1008", sentAt: daysFromNow(-6) },
    ],
    activities: [
      { type: "invoice_created", description: `Invoice DEMO-1008 created for Indigo Retail - ${money(22400)} due 48 days ago` },
      { type: "reminder_sent", description: "Final reminder sent - escalation recommended" },
    ],
  },
  {
    invoiceNumber: "DEMO-1009",
    customerName: "Nova EdTech",
    customerEmail: "billing@novaedtech.in",
    amount: 5600,
    amountPaid: 0,
    dueDate: daysFromNow(2),
    notes: "Upcoming subscription renewal.",
    activities: [
      { type: "invoice_created", description: `Invoice DEMO-1009 created for Nova EdTech - ${money(5600)} due in 2 days` },
    ],
  },
  {
    invoiceNumber: "DEMO-1010",
    customerName: "BluePeak Services",
    customerEmail: "payables@bluepeak.example",
    amount: 1450,
    amountPaid: 1450,
    dueDate: daysFromNow(14),
    notes: "Paid early.",
    activities: [
      { type: "invoice_created", description: `Invoice DEMO-1010 created for BluePeak Services - ${money(1450)} due in 14 days` },
      { type: "marked_paid", description: `Invoice marked as paid - ${money(1450)}` },
    ],
  },
];

async function main() {
  const invoiceNumbers = invoices.map((invoice) => invoice.invoiceNumber);
  const existing = await prisma.invoice.findMany({
    where: { invoiceNumber: { in: invoiceNumbers } },
    select: { id: true },
  });
  const existingIds = existing.map((invoice) => invoice.id);

  if (existingIds.length > 0) {
    await prisma.promise.deleteMany({ where: { invoiceId: { in: existingIds } } });
    await prisma.reminder.deleteMany({ where: { invoiceId: { in: existingIds } } });
    await prisma.activity.deleteMany({ where: { invoiceId: { in: existingIds } } });
  }

  for (const demo of invoices) {
    const invoice = await prisma.invoice.upsert({
      where: { invoiceNumber: demo.invoiceNumber },
      update: {
        customerName: demo.customerName,
        customerEmail: demo.customerEmail,
        amount: demo.amount,
        amountPaid: demo.amountPaid,
        dueDate: demo.dueDate,
        notes: demo.notes,
      },
      create: {
        invoiceNumber: demo.invoiceNumber,
        customerName: demo.customerName,
        customerEmail: demo.customerEmail,
        amount: demo.amount,
        amountPaid: demo.amountPaid,
        dueDate: demo.dueDate,
        notes: demo.notes,
      },
    });

    await prisma.activity.createMany({
      data: (demo.activities ?? []).map((activity, index) => ({
        invoiceId: invoice.id,
        type: activity.type,
        description: activity.description,
        createdAt: daysFromNow(-Math.max(1, 6 - index)),
      })),
    });

    if (demo.reminders?.length) {
      await prisma.reminder.createMany({
        data: demo.reminders.map((reminder) => ({
          invoiceId: invoice.id,
          templateType: reminder.templateType,
          status: reminder.status,
          messagePreview: reminder.messagePreview,
          sentAt: reminder.sentAt,
        })),
      });
    }

    if (demo.promises?.length) {
      await prisma.promise.createMany({
        data: demo.promises.map((promise) => ({
          invoiceId: invoice.id,
          promisedDate: promise.promisedDate,
          status: promise.status,
          note: promise.note,
        })),
      });
    }
  }

  console.log(`Seeded ${invoices.length} demo invoices.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
