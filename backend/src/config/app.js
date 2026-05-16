const APP_NAME = process.env.APP_NAME || "PayFlow";
const APP_URL = process.env.APP_URL || "";
const PORT = Number(process.env.PORT || 8000);

const EMAIL_PROVIDER = process.env.EMAIL_PROVIDER || "brevo";
const EMAIL_API_URL = process.env.EMAIL_API_URL || "https://api.brevo.com/v3/smtp/email";
const EMAIL_SENDER_NAME = process.env.EMAIL_SENDER_NAME || APP_NAME;
const EMAIL_SENDER_ADDRESS = process.env.EMAIL_SENDER_ADDRESS || "";

const CORS_ORIGIN = process.env.CORS_ORIGIN || "";

function allowedCorsOrigins() {
  return CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean);
}

module.exports = {
  APP_NAME,
  APP_URL,
  PORT,
  EMAIL_PROVIDER,
  EMAIL_API_URL,
  EMAIL_SENDER_NAME,
  EMAIL_SENDER_ADDRESS,
  allowedCorsOrigins,
};
