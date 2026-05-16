const { Router } = require("express");
const {
  getInvoices, getInvoice, postInvoice, patchInvoice, removeInvoice,
  patchMarkPaid, postPartialPayment,
  getReminders, postReminder,
  getActivities,
  getPromises, postPromise, patchPromise,
} = require("../controllers/invoiceController");

const router = Router();

router.get("/invoices", getInvoices);
router.post("/invoices", postInvoice);
router.get("/invoices/:id", getInvoice);
router.patch("/invoices/:id", patchInvoice);
router.delete("/invoices/:id", removeInvoice);
router.patch("/invoices/:id/mark-paid", patchMarkPaid);
router.post("/invoices/:id/partial-payment", postPartialPayment);

router.get("/invoices/:id/reminders", getReminders);
router.post("/invoices/:id/reminders", postReminder);

router.get("/invoices/:id/activities", getActivities);

router.get("/invoices/:id/promises", getPromises);
router.post("/invoices/:id/promises", postPromise);
router.patch("/invoices/:id/promises/:promiseId", patchPromise);

module.exports = router;
