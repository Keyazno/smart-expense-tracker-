function parseCsv(value) {
  return String(value || "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

const env = {
  PORT: Number(process.env.PORT) || 5000,
  MONGODB_URI: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/smartexpense",
  CORS_ORIGIN: process.env.CORS_ORIGIN || ""
};

function corsOptions() {
  const allowed = parseCsv(env.CORS_ORIGIN);
  if (allowed.length === 0) {
    return { origin: true };
  }
  return { origin: allowed };
}

module.exports = { env, corsOptions };

