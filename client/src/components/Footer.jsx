import React from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";

const linkClass = "block rounded transition-colors hover:text-primary-text";

const platformLinks = [
  { to: "/", label: "Home" },
  { to: "/interview", label: "Start interview" },
  { to: "/history", label: "Reports" },
];

const accountLinks = [
  { to: "/pricing", label: "Credits" },
  { to: "/history", label: "Interview history" },
];

const featureList = [
  "Voice interviews",
  "AI feedback",
  "Resume questions",
  "Session history",
];

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-app px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 md:grid-cols-2 md:items-start">
          <div>
            <Link to="/" aria-label="PrepNexa AI home" className="inline-block rounded-lg">
              <Logo size={38} />
            </Link>

            <p className="mt-4 text-sm font-medium text-fg">
              AI interview preparation platform
            </p>

            <p className="mt-3 max-w-md text-[15px] leading-7 text-muted">
              Practice technical and HR interviews with spoken questions, AI
              feedback, and structured reports, designed for placement
              preparation.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <nav aria-label="Platform">
              <p className="text-sm font-semibold text-fg">Platform</p>
              <ul className="mt-5 space-y-3 text-sm text-muted">
                {platformLinks.map((item) => (
                  <li key={item.label}>
                    <Link to={item.to} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className="text-sm font-semibold text-fg">Features</p>
              <ul className="mt-5 space-y-3 text-sm text-muted">
                {featureList.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>

            <nav aria-label="Account">
              <p className="text-sm font-semibold text-fg">Account</p>
              <ul className="mt-5 space-y-3 text-sm text-muted">
                {accountLinks.map((item) => (
                  <li key={item.label}>
                    <Link to={item.to} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} PrepNexa AI. All rights reserved.</p>
          <p>Built by Manish Kumar.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;