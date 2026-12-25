const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const { sendEmail, isEmailConfigured } = require("./emailService");

const recipient = process.argv[2] || process.env.TEST_EMAIL_TO || process.env.SMTP_USER;

if (!isEmailConfigured()) {
  console.error("SMTP is not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in .env.");
  process.exit(1);
}

if (!recipient) {
  console.error("Usage: node services/testemail.js <recipient@example.com>");
  process.exit(1);
}

sendEmail(
  recipient,
  "Test MMS Email",
  "<p>If you get this, SMTP works!</p>"
)
  .then(() => console.log("Email sent to", recipient))
  .catch((err) => {
    console.error("Email failed:", err);
    process.exit(1);
  });
