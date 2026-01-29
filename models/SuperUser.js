const mongoose = require("mongoose");

const superUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    mobile: { type: String, required: true },
    referralCode: { 
      type: String, 
      unique: true,
      default: 'COMPANY_ROOT'
    },
    cryptoWalletAddress: { type: String, required: true },
    password: { type: String, required: true },
    wallet: {
      balance: { type: Number, default: 0 }
    },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.models.SuperUser || mongoose.model("SuperUser", superUserSchema);
