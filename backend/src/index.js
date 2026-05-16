require("dotenv").config();
const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const { PORT, allowedCorsOrigins } = require("./config/app");

const app = express();
const corsOrigins = allowedCorsOrigins();

app.use(cors({
  origin: corsOrigins.length > 0 ? corsOrigins : true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", routes);

app.listen(PORT, () => {
  console.log(`API server listening on port ${PORT}`);
});
