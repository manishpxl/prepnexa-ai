import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BsCoin, BsMoonStars, BsSun, BsList, BsX } from "react-icons/bs";
import { HiOutlineLogout } from "react-icons/hi";
import { FaHistory } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ServerUrl } from "../config";
import { setUserData } from "../redux/userSlice";
import AuthModel from "./AuthModel";
import Logo from "./Logo";

const THEME_KEY = "theme";

const NAV_LINKS = [
  { label: "Interview", path: "/interview" },
  { label: "History", path: "/history" },
  { label: "Pricing", path: "/pricing" },
];

const PLAN_LABELS = { free: "Free", starter: "Starter", pro: "Pro" };

const getInitialDarkMode = () => {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "dark") return true;
    if (stored === "light") return false;
  } catch {
    // Storage may be unavailable (private mode); fall back to system preference.
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};

const menuItemClass =
  "flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors";

function Navbar() {
  const { userData } = useSelector((state) => state.user);
  const [showCreditPopup, setShowCreditPopup] = useState(false);
  const [showUserPopup, setShowUserPopup] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const headerRef = useRef(null);

  const planLabel = PLAN_LABELS[userData?.plan || "free"] || "Free";
  const userInitial = userData?.name?.charAt(0)?.toUpperCase() || "U";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    const closeAll = () => {
      setShowCreditPopup(false);
      setShowUserPopup(false);
      setShowMobileMenu(false);
    };

    const handleOutsideClick = (event) => {
      if (!headerRef.current?.contains(event.target)) closeAll();
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeAll();
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);

    try {
      localStorage.setItem(THEME_KEY, nextDark ? "dark" : "light");
    } catch {
      // Theme still changes for this session if storage is unavailable.
    }
  };

  const goTo = (path) => {
    setShowCreditPopup(false);
    setShowUserPopup(false);
    setShowMobileMenu(false);

    if (!userData) {
      setShowAuth(true);
      return;
    }

    navigate(path);
  };

  const handleLogout = async () => {
    try {
      await axios.get(`${ServerUrl}/api/auth/logout`, {
        withCredentials: true,
      });

      dispatch(setUserData(null));
      setShowCreditPopup(false);
      setShowUserPopup(false);
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleCreditClick = () => {
    setShowCreditPopup((prev) => !prev);
    setShowUserPopup(false);
    setShowMobileMenu(false);
  };

  const handleUserClick = () => {
    setShowUserPopup((prev) => !prev);
    setShowCreditPopup(false);
    setShowMobileMenu(false);
  };

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-50 border-b border-line bg-app/80 backdrop-blur-md"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <button
              type="button"
              onClick={() => {
                setShowMobileMenu(false);
                navigate("/");
              }}
              className="rounded-lg"
              aria-label="PrepNexa AI home"
            >
              <Logo size={34} />
            </button>

            <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
              {NAV_LINKS.map((link) => {
                const active = location.pathname === link.path;

                return (
                  <button
                    key={link.path}
                    type="button"
                    onClick={() => goTo(link.path)}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-primary-soft text-primary-text"
                        : "text-muted hover:bg-subtle hover:text-fg"
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:bg-subtle hover:text-fg"
            >
              {darkMode ? (
                <BsSun size={16} aria-hidden="true" />
              ) : (
                <BsMoonStars size={16} aria-hidden="true" />
              )}
            </button>

            {userData ? (
              <>
                <div className="relative">
                  <button
                    type="button"
                    onClick={handleCreditClick}
                    aria-label={`Credits: ${userData?.credits ?? 0}. Open credits menu`}
                    aria-haspopup="true"
                    aria-expanded={showCreditPopup}
                    className="flex h-9 items-center gap-2 rounded-lg bg-primary-soft px-3 text-sm font-semibold text-primary-text transition-opacity hover:opacity-80"
                  >
                    <BsCoin size={15} aria-hidden="true" />
                    <span>{userData?.credits ?? 0}</span>
                  </button>

                  {showCreditPopup && (
                    <div className="absolute right-0 z-50 mt-3 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-surface p-5 shadow-xl">
                      <div className="mb-2 flex items-center justify-between">
                        <p className="text-sm font-semibold text-fg">
                          Credit balance
                        </p>
                        <span className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-muted">
                          {planLabel} plan
                        </span>
                      </div>
                      <p className="mb-4 text-sm leading-6 text-muted">
                        You have {userData?.credits ?? 0} credits. Credits are
                        used to start interview sessions.
                      </p>
                      <button
                        type="button"
                        onClick={() => goTo("/pricing")}
                        className="w-full rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover"
                      >
                        Buy credits
                      </button>
                    </div>
                  )}
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={handleUserClick}
                    aria-label="Open user menu"
                    aria-haspopup="true"
                    aria-expanded={showUserPopup}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-fg"
                  >
                    {userInitial}
                  </button>

                  {showUserPopup && (
                    <div className="absolute right-0 z-50 mt-3 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-surface p-4 shadow-xl">
                      <p className="mb-1 truncate text-sm font-semibold text-fg">
                        {userData?.name}
                      </p>
                      <p className="mb-4 truncate text-xs text-muted">
                        {userData?.email}
                      </p>

                      <button
                        type="button"
                        onClick={() => goTo("/history")}
                        className={`${menuItemClass} mb-1 text-fg hover:bg-subtle`}
                      >
                        <FaHistory size={14} aria-hidden="true" />
                        Interview History
                      </button>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className={`${menuItemClass} text-error hover:bg-error-soft`}
                      >
                        <HiOutlineLogout size={16} aria-hidden="true" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuth(true)}
                className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-fg transition-colors hover:bg-primary-hover"
              >
                Sign in
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setShowMobileMenu((prev) => !prev);
                setShowCreditPopup(false);
                setShowUserPopup(false);
              }}
              aria-label={showMobileMenu ? "Close menu" : "Open menu"}
              aria-expanded={showMobileMenu}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-fg md:hidden"
            >
              {showMobileMenu ? <BsX size={22} /> : <BsList size={20} />}
            </button>
          </div>
        </div>

        {showMobileMenu && (
          <nav
            aria-label="Mobile"
            className="border-t border-line bg-surface px-4 py-3 md:hidden"
          >
            {NAV_LINKS.map((link) => (
              <button
                key={link.path}
                type="button"
                onClick={() => goTo(link.path)}
                className="block w-full rounded-lg px-3 py-3 text-left text-sm font-medium text-fg hover:bg-subtle"
              >
                {link.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </>
  );
}

export default Navbar;