import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      unique: true,
      required: true,
    },
    credits: {
      type: Number,
      default: 250,
      min: 0,
    },
    // Highest credit pack purchased so far. Existing users default to "free".
    plan: {
      type: String,
      enum: ["free", "starter", "pro"],
      default: "free",
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;