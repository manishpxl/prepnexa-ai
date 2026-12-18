import Payment from "../models/payment.model.js";
import User from "../models/user.model.js";
import razorpay from "../services/razorpay.service.js";
import crypto from "crypto";

const PLAN_CONFIG = {
  starter: {
    id: "starter",
    name: "Starter Pack",
    amount: 50,
    credits: 200,
  },
  pro: {
    id: "pro",
    name: "Pro Pack",
    amount: 100,
    credits: 500,
  },
};

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

const safeCompare = (a, b) => {
  const first = Buffer.from(String(a));
  const second = Buffer.from(String(b));

  return first.length === second.length && crypto.timingSafeEqual(first, second);
};

export const createOrder = async (req, res) => {
  try {
    const { planId } = req.body;

    if (!isNonEmptyString(planId) || !PLAN_CONFIG[planId]) {
      return res.status(400).json({ message: "Invalid plan selected" });
    }

    const selectedPlan = PLAN_CONFIG[planId];

    const options = {
      amount: selectedPlan.amount * 100,
      currency: "INR",
      receipt: `receipt_${planId}_${Date.now()}`,
      notes: {
        planId: selectedPlan.id,
        credits: String(selectedPlan.credits),
        userId: String(req.userId),
      },
    };

    const order = await razorpay.orders.create(options);

    await Payment.create({
      userId: req.userId,
      planId: selectedPlan.id,
      amount: selectedPlan.amount,
      credits: selectedPlan.credits,
      razorpayOrderId: order.id,
      status: "created",
    });

    return res.status(200).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      planId: selectedPlan.id,
      planName: selectedPlan.name,
      credits: selectedPlan.credits,
    });
  } catch (error) {
    console.error("createOrder failed:", error);
    return res
      .status(500)
      .json({ message: "Unable to create the payment order. Please try again." });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body || {};

    if (
      !isNonEmptyString(razorpay_order_id) ||
      !isNonEmptyString(razorpay_payment_id) ||
      !isNonEmptyString(razorpay_signature)
    ) {
      return res.status(400).json({ message: "Missing payment verification data" });
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      console.error("RAZORPAY_KEY_SECRET is not configured.");
      return res.status(500).json({ message: "Payments are not configured." });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (!safeCompare(expectedSignature, razorpay_signature)) {
      return res.status(400).json({ message: "Invalid payment signature" });
    }

    // The order must belong to the signed-in user.
    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
      userId: req.userId,
    });

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    if (payment.status === "paid") {
      const existingUser = await User.findById(payment.userId);
      return res.status(200).json({
        success: true,
        message: "Already processed",
        user: existingUser,
      });
    }

    // Confirm the payment details directly with Razorpay.
    let razorpayPayment;

    try {
      razorpayPayment = await razorpay.payments.fetch(razorpay_payment_id);
    } catch (error) {
      console.error("Razorpay payment fetch failed:", error);
      return res
        .status(502)
        .json({ message: "Could not confirm the payment right now. Please try again." });
    }

    const detailsMatch =
      razorpayPayment?.order_id === razorpay_order_id &&
      razorpayPayment?.amount === payment.amount * 100 &&
      razorpayPayment?.currency === "INR";

    if (!detailsMatch) {
      return res.status(400).json({ message: "Payment details do not match" });
    }

    if (razorpayPayment.status !== "captured") {
      return res
        .status(409)
        .json({ message: "Payment is not completed yet. Please try again shortly." });
    }

    // Atomically claim this payment so credits are added only once.
    const claimed = await Payment.findOneAndUpdate(
      { _id: payment._id, status: { $ne: "paid" } },
      { $set: { status: "paid", razorpayPaymentId: razorpay_payment_id } },
      { new: true }
    );

    if (!claimed) {
      const existingUser = await User.findById(payment.userId);
      return res.status(200).json({
        success: true,
        message: "Already processed",
        user: existingUser,
      });
    }

    try {
      // Pro is never downgraded to Starter.
      const nextPlan =
        claimed.planId === "pro"
          ? "pro"
          : { $cond: [{ $eq: ["$plan", "pro"] }, "pro", "starter"] };

      const updatedUser = await User.findByIdAndUpdate(
        claimed.userId,
        [
          {
            $set: {
              credits: { $add: [{ $ifNull: ["$credits", 0] }, claimed.credits] },
              plan: nextPlan,
            },
          },
        ],
        { new: true }
      );

      if (!updatedUser) {
        throw new Error("User not found while crediting payment");
      }

      return res.status(200).json({
        success: true,
        message: "Payment verified and credits added",
        user: updatedUser,
      });
    } catch (creditError) {
      // Release the claim so the user can retry verification.
      await Payment.updateOne(
        { _id: claimed._id, status: "paid" },
        { $set: { status: "created" } }
      );
      throw creditError;
    }
  } catch (error) {
    console.error("verifyPayment failed:", error);
    return res
      .status(500)
      .json({ message: "Unable to verify the payment. Please try again." });
  }
};