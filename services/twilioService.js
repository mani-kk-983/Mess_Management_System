const twilio = require("twilio");

let cachedClient = null;

function isTwilioConfigured() {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_WHATSAPP_NUMBER
  );
}

function getClient() {
  if (!isTwilioConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }
  return cachedClient;
}

exports.isTwilioConfigured = isTwilioConfigured;

exports.sendWhatsApp = async (to, body) => {
  const client = getClient();
  if (!client) {
    console.warn("Twilio not configured; skipping WhatsApp message to", to);
    return null;
  }

  return client.messages.create({
    from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
    to: `whatsapp:${to}`,
    body
  });
};
