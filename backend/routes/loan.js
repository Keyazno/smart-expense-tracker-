const express = require("express");
const router = express.Router();

const Loan = require("../models/loan");
const { jsonError } = require("../utils/errors");

router.post("/add", async (req, res) => {
  try {
    const { userId, lender, amount, interestRate, dueDate } = req.body;

    if (!lender || amount === undefined || !dueDate) {
      return res.status(400).json(jsonError("Missing required fields"));
    }

    const numericAmount = Number(amount);
    const numericInterest = Number(interestRate || 0);
    const parsedDueDate = new Date(dueDate);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json(jsonError("Invalid amount"));
    }
    if (!Number.isFinite(numericInterest) || numericInterest < 0) {
      return res.status(400).json(jsonError("Invalid interest rate"));
    }
    if (Number.isNaN(parsedDueDate.valueOf())) {
      return res.status(400).json(jsonError("Invalid due date"));
    }

    const loan = new Loan({
      userId: userId ? String(userId) : undefined,
      lender,
      amount: numericAmount,
      remainingAmount: numericAmount,
      interestRate: numericInterest,
      dueDate: parsedDueDate,
      status: "active"
    });

    await loan.save();
    res.json(loan);

  } catch (err) {
    console.error(err);
    res.status(500).json(jsonError("Error adding loan"));
  }
});

router.get("/all", async (req, res) => {
  try {
    const loans = await Loan.find().sort({ createdAt: -1 });
    res.json(loans);
  } catch (err) {
    console.error(err);
    res.status(500).json(jsonError("Failed to fetch loans"));
  }
});

router.get("/user/:userId", async (req, res) => {
  try {
    const loans = await Loan.find({ userId: String(req.params.userId) }).sort({
      createdAt: -1
    });
    res.json(loans);
  } catch (err) {
    console.error(err);
    res.status(500).json(jsonError("Failed to fetch loans"));
  }
});

router.post("/:id/payment", async (req, res) => {
  try {
    const amount = Number(req.body?.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json(jsonError("Invalid payment amount"));
    }

    const loan = await Loan.findById(req.params.id);
    if (!loan) return res.status(404).json(jsonError("Loan not found"));

    const currentRemaining = Number(loan.remainingAmount ?? loan.amount ?? 0);
    const nextRemaining = Math.max(0, currentRemaining - amount);
    loan.remainingAmount = nextRemaining;

    if (nextRemaining === 0) {
      loan.status = "paid";
    } else if (loan.dueDate && new Date(loan.dueDate) < new Date()) {
      loan.status = "overdue";
    } else {
      loan.status = "active";
    }

    await loan.save();
    res.json(loan);
  } catch (err) {
    console.error(err);
    res.status(500).json(jsonError("Payment failed"));
  }
});

module.exports = router;
