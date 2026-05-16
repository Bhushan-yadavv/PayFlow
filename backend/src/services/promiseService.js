const prisma = require("../db/prisma");

function serializePromise(p) {
  return {
    ...p,
    promisedDate: new Date(p.promisedDate).toISOString(),
    createdAt: new Date(p.createdAt).toISOString(),
    note: p.note ?? null,
  };
}

async function listPromises(invoiceId) {
  const promises = await prisma.promise.findMany({
    where: { invoiceId },
    orderBy: { createdAt: "desc" },
  });
  return promises.map(serializePromise);
}

async function createPromise(invoiceId, data) {
  const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
  if (!invoice) return null;

  const promise = await prisma.promise.create({
    data: {
      invoiceId,
      promisedDate: new Date(data.promisedDate),
      note: data.note ?? null,
    },
  });

  const displayDate = new Date(data.promisedDate).toLocaleDateString("en-US");
  await prisma.activity.create({
    data: {
      invoiceId,
      type: "promise_added",
      description: `Promise to pay by ${displayDate}${data.note ? ` — "${data.note}"` : ""}`,
    },
  });

  return serializePromise(promise);
}

async function updatePromise(invoiceId, promiseId, data) {
  const updateData = {};
  if (data.status && ["pending", "kept", "missed"].includes(data.status)) {
    updateData.status = data.status;
  }
  if (data.note !== undefined) updateData.note = data.note;

  try {
    const promise = await prisma.promise.update({
      where: { id: promiseId, invoiceId },
      data: updateData,
    });
    return serializePromise(promise);
  } catch {
    return null;
  }
}

module.exports = { listPromises, createPromise, updatePromise };
