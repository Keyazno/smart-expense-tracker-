const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const userRoutes = require("./routes/users");
const loanRoutes = require("./routes/loan");
const expenseRoutes = require("./routes/expenses");
const { corsOptions, env } = require("./utils/config");
const { errorHandler, notFoundHandler } = require("./utils/errors");

const app = express();

app.disable("x-powered-by");
app.use(cors(corsOptions()));
app.use(express.json({ limit: "1mb" }));

app.get("/healthz", (req, res) => {
  res.status(200).json({ ok: true });
});

app.use("/api/users", userRoutes);
app.use("/api/loans", loanRoutes);
app.use("/api/expenses", expenseRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  try {
    await mongoose.connect(env.MONGODB_URI);
    // eslint-disable-next-line no-console
    console.log("MongoDB Connected");
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("MongoDB connection error:", err);
    process.exitCode = 1;
    return;
  }

  app.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server running on port ${env.PORT}`);
  });
}

start();
