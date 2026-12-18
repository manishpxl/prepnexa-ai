import React, { useState } from "react";
import { FaArrowLeft, FaCheckCircle } from "react-icons/fa";
import {
  BsStars,
  BsLightningCharge,
  BsShieldCheck,
} from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { ServerUrl } from "../config";
import { setUserData } from "../redux/userSlice";

const RAZORPAY_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

// Must match the default `credits` value in server/models/user.model.js.
const FREE_SIGNUP_CREDITS = 250;

const plans = [
  {
    id: "free",
    name: "Free",
    price: "₹0",
    credits: FREE_SIGNUP_CREDITS,
    description: "Every new account starts with free credits.",
    features: [
      `${FREE_SIGNUP_CREDITS} interview credits on signup`,
      "AI feedback on your answers",
      "Interview reports and history",
    ],
    included: true,
  },
  {
    id: "starter",
    name: "Starter Pack",
    price: "₹50",
    credits: 200,
    rate: "₹0.25 per credit",
    description: "A simple pack for more interview attempts.",
    features: [
      "200 interview credits",
      "AI feedback on your answers",
      "Interview reports and history",
    ],
  },
  {
    id: "pro",
    name: "Pro Pack",
    price: "₹100",
    credits: 500,
    rate: "₹0.20 per credit",
    description: "Best value for regular interview practice.",
    features: [
      "500 interview credits",
      "AI feedback on your answers",
      "Interview reports and history",
    ],
    badge: "Best value",
  },
];

const highlights = [
  {
    icon: <BsLightningCharge size={18} aria-hidden="true" />,
    title: "Credits added after payment",
    desc: "Credits appear in your account once your payment is verified.",
  },
  {
    icon: <BsShieldCheck size={18} aria-hidden="true" />,
    title: "Razorpay checkout",
    desc: "Payments are handled by Razorpay. Price and credits are set on the server.",
  },
  {
    icon: <BsStars size={18} aria-hidden="true" />,
    title: "Practice at your pace",
    desc: "Pick a pack based on how often you want to practice.",
  },
];

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    // Remove any earlier tag so a failed load can be retried cleanly.
    document
      .querySelectorAll(`script[src="${RAZORPAY_SCRIPT_URL}"]`)
      .forEach((node) => node.remove());

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const getButtonLabel = (plan, currentPlan, isLoading) => {
  if (isLoading) return "Processing...";
  if (plan.id === currentPlan) return "Buy again";
  if (plan.id === "pro" && currentPlan === "starter") return "Upgrade to Pro";
  return `Buy ${plan.name}`;
};

function Pricing() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const reduceMotion = useReducedMotion();
  const userData = useSelector((state) => state.user.userData);

  const [loadingPlan, setLoadingPlan] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const currentPlan = userData?.plan || "free";
  const credits = userData?.credits;

  // PAYMENT FUNCTION
  const handlePayment = async (plan) => {
    setLoadingPlan(plan.id);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;

      if (!razorpayKey) {
        setErrorMsg("Payments are not configured right now. Please try later.");
        setLoadingPlan(null);
        return;
      }

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        setErrorMsg(
          "Unable to load the payment window. Check your connection and try again."
        );
        setLoadingPlan(null);
        return;
      }

      // PLAN AMOUNT
      const amount =
        plan.id === "starter"
          ? 50
          : plan.id === "pro"
          ? 100
          : 0;

      // CREATE ORDER
      const result = await axios.post(
        `${ServerUrl}/api/payment/order`,
        {
          planId: plan.id,
          amount: amount,
          credits: plan.credits,
        },
        {
          withCredentials: true,
        }
      );

      console.log(
        "ORDER RESPONSE:",
        result.data
      );

      // RAZORPAY OPTIONS
      const options = {
        key: razorpayKey,
        amount: result.data.amount,
        currency: result.data.currency,
        name: "PrepNexa AI",
        description: `${result.data.planName} - ${result.data.credits} Credits`,
        order_id: result.data.id,
        handler: async (response) => {
          try {
            const verifyPay = await axios.post(
              `${ServerUrl}/api/payment/verify`,
              response,
              { withCredentials: true }
            );

            dispatch(setUserData(verifyPay.data.user));
            setSuccessMsg("Payment successful. Credits added to your account.");
          } catch (error) {
            console.error(error);
            setErrorMsg(
              "Your payment was received, but we could not confirm it yet. Please do not pay again. Refresh this page to check your credits."
            );
          } finally {
            setLoadingPlan(null);
          }
        },
        modal: {
          ondismiss: () => setLoadingPlan(null),
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", (failure) => {
        setErrorMsg(
          failure?.error?.description || "Payment failed. Please try again."
        );
        setLoadingPlan(null);
      });

      rzp.open();
    } catch (error) {
      console.log(
        "CREATE ORDER ERROR:",
        error
      );

      setErrorMsg(
        error?.response?.data?.message ||
          "Unable to start payment right now. Please try again."
      );
      setLoadingPlan(null);
    }
  };

  const isBusy = loadingPlan !== null;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-app px-4 py-14 text-fg sm:px-6">
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl">
        <div className="mb-12 flex items-start gap-4">
          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label="Back to home"
            className="mt-1 shrink-0 rounded-full border border-line bg-surface p-3 text-muted transition-colors hover:bg-subtle hover:text-fg"
          >
            <FaArrowLeft aria-hidden="true" />
          </button>

          <div className="w-full text-center">
            <div className="mb-4 inline-flex items-center rounded-full bg-primary-soft px-4 py-1.5 text-sm font-medium text-primary-text">
              PrepNexa AI credit plans
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-fg sm:text-4xl">
              Choose your plan
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-base text-muted sm:text-lg">
              One-time credit packs for interview practice. No subscription.
            </p>

            {typeof credits === "number" && (
              <p className="mt-4 text-sm text-muted">
                Your balance:{" "}
                <span className="font-semibold text-fg">{credits} credits</span>
              </p>
            )}
          </div>
        </div>

        <div className="mb-10 grid gap-4 md:grid-cols-3">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-line bg-surface p-5"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary-text">
                {item.icon}
              </div>
              <h2 className="font-semibold text-fg">{item.title}</h2>
              <p className="mt-2 text-sm text-muted">{item.desc}</p>
            </div>
          ))}
        </div>

        <div aria-live="polite">
          {errorMsg && (
            <div
              role="alert"
              className="mb-8 rounded-xl bg-error-soft px-5 py-4 text-sm text-error"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-success-soft px-5 py-4 text-sm text-success">
              <span>{successMsg}</span>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="rounded-lg bg-success px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Go to home
              </button>
            </div>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => {
            const isCurrent = plan.id === currentPlan;
            const featured = Boolean(plan.badge);
            const isLoading = loadingPlan === plan.id;

            return (
              <motion.div
                key={plan.id}
                whileHover={reduceMotion || plan.included ? undefined : { y: -3 }}
                className={`relative flex flex-col rounded-2xl border bg-surface p-8 ${
                  isCurrent
                    ? "border-primary ring-2 ring-primary/30"
                    : featured
                      ? "border-primary/60"
                      : "border-line"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-semibold text-fg">{plan.name}</h2>

                  <div className="flex flex-wrap items-center gap-2">
                    {isCurrent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-fg">
                        <FaCheckCircle aria-hidden="true" />
                        Current plan
                      </span>
                    )}

                    {plan.badge && (
                      <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-text">
                        {plan.badge}
                      </span>
                    )}

                    {plan.included && !isCurrent && (
                      <span className="rounded-full bg-subtle px-3 py-1 text-xs font-medium text-muted">
                        Included
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <span className="text-4xl font-bold tracking-tight text-fg">
                    {plan.price}
                  </span>
                  <p className="mt-1 text-sm text-muted">
                    {plan.credits} credits
                    {plan.rate ? ` · ${plan.rate}` : ""}
                  </p>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-muted">
                  {plan.description}
                </p>

                <ul className="mt-6 flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <FaCheckCircle
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-sm text-success"
                      />
                      <span className="text-sm text-fg">{feature}</span>
                    </li>
                  ))}
                </ul>

                {plan.included ? (
                  <div className="mt-8 w-full rounded-xl bg-subtle py-3 text-center text-sm font-medium text-muted">
                    {isCurrent ? "Your current plan" : "Free with every account"}
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handlePayment(plan)}
                    aria-busy={isLoading}
                    className={`mt-8 w-full rounded-xl py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                      featured || isCurrent
                        ? "bg-primary text-primary-fg hover:bg-primary-hover"
                        : "border border-line bg-surface text-fg hover:bg-subtle"
                    }`}
                  >
                    {getButtonLabel(plan, currentPlan, isLoading)}
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>

        <p className="mt-8 text-center text-xs text-muted">
          Payments are processed securely by Razorpay. Credits are added to your
          account after your payment is verified.
        </p>
      </div>
    </div>
  );
}

export default Pricing;
