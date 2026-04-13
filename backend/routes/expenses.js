const express = require("express");
const mongoose = require("mongoose");

const Expense = require("../models/Expense");
const { jsonError } = require("../utils/errors");

const router = express.Router();

router.get("/all", async (req, res, next) => {
  try {
    const expenses = await Expense.find().sort({ date: -1, createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    next(err);
  }
});

router.post("/add", async (req, res, next) => {
  try {
    const title = String(req.body?.title || "").trim();
    const category = String(req.body?.category || "").trim() || title;
    const amount = Number(req.body?.amount);

    if (!title) return res.status(400).json(jsonError("Title is required"));
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json(jsonError("Invalid amount"));
    }

    const newExpense = await Expense.create({
      title,
      amount,
      category
    });

    res.status(201).json(newExpense);
  } catch (err) {
    next(err);
  }
});

router.put("/edit/:id", async (req, res, next) => {
  try {
    const id = String(req.params.id || "");
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json(jsonError("Invalid expense id"));
    }

    const title = req.body?.title != null ? String(req.body.title).trim() : undefined;
    const category = req.body?.category != null ? String(req.body.category).trim() : undefined;
    const amount = req.body?.amount != null ? Number(req.body.amount) : undefined;

    if (title === "") return res.status(400).json(jsonError("Title is required"));
    if (amount != null && (!Number.isFinite(amount) || amount <= 0)) {
      return res.status(400).json(jsonError("Invalid amount"));
    }

    const updatedExpense = await Expense.findByIdAndUpdate(
      id,
      { ...(title != null ? { title } : null), ...(category != null ? { category } : null), ...(amount != null ? { amount } : null) },
      { new: true, runValidators: true }
    );

    if (!updatedExpense) return res.status(404).json(jsonError("Expense not found"));
    res.json(updatedExpense);
  } catch (err) {
    next(err);
  }
});

router.delete("/delete/:id", async (req, res, next) => {
  try {
    const id = String(req.params.id || "");
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json(jsonError("Invalid expense id"));
    }

    const deleted = await Expense.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json(jsonError("Expense not found"));
    res.json({ message: "Deleted", msg: "Deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
