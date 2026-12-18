import React, { useState } from "react";
import { BsRobot } from "react-icons/bs";
import { IoSparkles } from "react-icons/io5";
import { FcGoogle } from "react-icons/fc";
import { motion, useReducedMotion } from "motion/react";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../utils/firebase";
import axios from "axios";
import { ServerUrl } from "../App";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";

const IGNORED_POPUP_ERRORS = [
  "auth/popup-closed-by-user",
  "auth/cancelled-popup-request",
];

const highlights = [
  { title: "Resume-based", desc: "Questions from your resume" },
  { title: "AI feedback", desc: "Review every answer" },
  { title: "Session history", desc: "Revisit past interviews" },
];

function Auth({ isModel = false }) {
  const dispatch = useDispatch();
  const reduceMotion = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const Heading = isModel ? "h2" : "h1";

  const handleGoogleAuth = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const response = await signInWithPopup(auth, provider);

      // Signed token that the server verifies before creating a session
      const idToken = await response.user.getIdToken();

      const result = await axios.post(
        `${ServerUrl}/api/auth/google`,
        { idToken },
        { withCredentials: true }
      );

      dispatch(setUserData(result.data));
    } catch (error) {
      if (IGNORED_POPUP_ERRORS.includes(error?.code)) {
        return;
      }

      console.error(error);
      dispatch(setUserData(null));

      if (error?.code === "auth/popup-blocked") {
        setErrorMsg(
          "Your browser blocked the sign-in popup. Allow popups for this site and try again."
        );
      } else {
        setErrorMsg("Unable to continue with Google. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`w-full ${
        isModel
          ? ""
          : "flex min-h-screen items-center justify-center bg-app px-6 py-20"
      }`}
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={`w-full overflow-hidden ${
          isModel
            ? "max-w-md p-8"
            : "max-w-xl rounded-2xl border border-line bg-surface p-8 shadow-xl sm:p-10 md:p-12"
        }`}
      >
        <div className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-fg">
            <BsRobot size={20} aria-hidden="true" />
          </div>

          <div>
            <p className="text-lg font-semibold tracking-tight text-fg">
              PrepNexa AI
            </p>
            <p className="text-xs text-muted">
              AI Interview Practice Platform
            </p>
          </div>
        </div>

        <div className="mb-6 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-2 text-sm font-medium text-primary-text">
            <IoSparkles size={16} aria-hidden="true" />
            Smart mock interviews for real placements
          </div>

          <Heading className="text-2xl font-semibold leading-tight tracking-tight text-fg md:text-3xl">
            Continue with Google
          </Heading>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted md:text-base">
            Sign in to practice AI-powered mock interviews, get feedback on
            your answers, and review your reports anytime.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-line bg-subtle px-4 py-3 text-center"
            >
              <p className="text-sm font-semibold text-fg">{item.title}</p>
              <p className="mt-1 text-xs text-muted">{item.desc}</p>
            </div>
          ))}
        </div>

        <motion.button
          type="button"
          onClick={handleGoogleAuth}
          whileHover={reduceMotion || loading ? undefined : { scale: 1.01 }}
          whileTap={reduceMotion || loading ? undefined : { scale: 0.99 }}
          disabled={loading}
          aria-busy={loading}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-fg px-5 py-3.5 text-sm font-semibold text-app transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FcGoogle size={20} aria-hidden="true" />
          {loading ? "Signing you in..." : "Continue with Google"}
        </motion.button>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-xl bg-error-soft px-4 py-3 text-sm text-error"
          >
            {errorMsg}
          </div>
        )}

        <p className="mt-6 text-center text-xs leading-relaxed text-muted">
          By continuing, you agree to use PrepNexa AI for interview practice
          and personalized performance evaluation.
        </p>
      </motion.div>
    </div>
  );
}

export default Auth;