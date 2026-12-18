import React from "react";
import logoImg from "../assets/logo.png";

function Logo({ size = 36, showText = true, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src={logoImg}
        alt={showText ? "" : "PrepNexa AI"}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="shrink-0 rounded-lg object-contain"
      />

      {showText && (
        <span className="text-lg font-extrabold tracking-tight text-fg">
          PrepNexa
          <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
            {" "}
            AI
          </span>
        </span>
      )}
    </span>
  );
}

export default Logo;