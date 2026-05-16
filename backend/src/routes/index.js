const { Router } = require("express");
const dashboardRoutes = require("./dashboard");
const invoiceRoutes = require("./invoices");

const router = Router();

router.get("/health", (req, res) => res.json({ status: "ok" }));
router.use(dashboardRoutes);
router.use(invoiceRoutes);

module.exports = router;
