const { Router } = require("express");
const { getDashboard } = require("../controllers/dashboardController");

const router = Router();

router.get("/dashboard", getDashboard);

module.exports = router;
