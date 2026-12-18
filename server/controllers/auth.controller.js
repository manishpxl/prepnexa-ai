import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import genToken from "../config/token.js";
import User from "../models/user.model.js";

// Read at call time so dotenv has already loaded the environment variables
const getFirebaseAuth = () => {
  const app =
    getApps()[0] ||
    initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });
  return getAuth(app);
};

// The client and API run on different sites in production
const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
  };
};

export const googleAuth = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ message: "ID token is required" });
    }

    if (!process.env.FIREBASE_PROJECT_ID) {
      console.error("FIREBASE_PROJECT_ID is not set");
      return res.status(500).json({ message: "Sign-in is not configured" });
    }

    let decoded;
    try {
      decoded = await getFirebaseAuth().verifyIdToken(idToken);
    } catch (error) {
      console.error("Token verification failed:", error.code || error.message);
      return res.status(401).json({ message: "Invalid or expired sign-in" });
    }

    const { email, email_verified: emailVerified } = decoded;

    if (!email || !emailVerified || decoded.firebase?.sign_in_provider !== "google.com") {
      return res.status(401).json({ message: "A verified Google account is required" });
    }

    const name = decoded.name || "User";
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({ name, email });
    } else if (!user.name || user.name.trim() === "") {
      user = await User.findByIdAndUpdate(
        user._id,
        { $set: { name } },
        { new: true }
      );
    }

    const token = await genToken(user._id);

    if (!token) {
      return res.status(500).json({ message: "Could not create a session" });
    }

    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      user,
      message: "Google authentication successful",
    });
  } catch (error) {
    console.error("Google auth error:", error);
    return res.status(500).json({ message: "Unable to sign in" });
  }
};

export const logOut = async (req, res) => {
  try {
    res.clearCookie("token", getCookieOptions());
    return res.status(200).json({ message: "LogOut Successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({ message: "Unable to log out" });
  }
};
