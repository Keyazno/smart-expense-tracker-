const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema(
  {
    userId: { type: String, index: true },
    lender: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    remainingAmount: { type: Number, required: true, min: 0 },
    interestRate: { type: Number, default: 0, min: 0 },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["active", "paid", "overdue"],
      default: "active"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Loan || mongoose.model("Loan", loanSchema);
