import React from "react";
import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

function Timer({ timeLeft = 0, totalTime = 60 }) {
  const safeTotal = totalTime > 0 ? totalTime : 60;
  const safeTimeLeft = Math.max(timeLeft, 0);
  const percentage = Math.min((safeTimeLeft / safeTotal) * 100, 100);

  // Thresholds scale with the question limit (20s / 10s for a 60s question).
  const warningAt = Math.min(20, safeTotal * 0.4);
  const dangerAt = Math.min(10, safeTotal * 0.2);

  let pathColor = "var(--success)";
  let textColor = "var(--text)";
  let statusText = "Time remaining";
  let statusClass = "bg-success-soft text-success";

  if (safeTimeLeft <= dangerAt) {
    pathColor = "var(--error)";
    textColor = "var(--error)";
    statusText = "Ending soon";
    statusClass = "bg-error-soft text-error";
  } else if (safeTimeLeft <= warningAt) {
    pathColor = "var(--warning)";
    textColor = "var(--warning)";
    statusText = "Be concise";
    statusClass = "bg-warning-soft text-warning";
  }

  return (
    <div className="flex flex-col items-center">
      <div
        className="h-24 w-24 sm:h-28 sm:w-28"
        role="img"
        aria-label={`${safeTimeLeft} seconds remaining out of ${safeTotal} seconds`}
      >
        <CircularProgressbar
          value={percentage}
          text={`${safeTimeLeft}s`}
          styles={buildStyles({
            textSize: "18px",
            pathColor,
            textColor,
            trailColor: "var(--border)",
            strokeLinecap: "round",
          })}
        />
      </div>

      <div
        className={`mt-3 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${statusClass}`}
      >
        {statusText}
      </div>
    </div>
  );
}

export default Timer;