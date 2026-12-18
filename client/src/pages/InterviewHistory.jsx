import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import {
  BsArrowRight,
  BsBarChart,
  BsCalendar3,
  BsCheckCircle,
  BsGraphUp,
  BsListCheck,
  BsTrophy,
} from "react-icons/bs";
import { ServerUrl } from "../config";

const PAGE_SIZE = 10;

const FILTERS = [
  { id: "all", label: "All" },
  { id: "completed", label: "Completed" },
  { id: "progress", label: "In progress" },
];

const clampScore = (value) => {
  const score = Number(value);
  if (!Number.isFinite(score)) return 0;
  return Math.min(10, Math.max(0, score));
};

const formatScore = (value) => {
  const score = Number(value);
  if (!Number.isFinite(score)) return "0";
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
};

const getScoreStyle = (score) => {
  if (score >= 8) {
    return { badge: "bg-success-soft text-success", bar: "bg-success" };
  }
  if (score >= 5) {
    return { badge: "bg-warning-soft text-warning", bar: "bg-warning" };
  }
  return { badge: "bg-error-soft text-error", bar: "bg-error" };
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const isCompleted = (item) => item?.status === "completed";

function InterviewHistory() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    const getMyInterviews = async () => {
      try {
        const result = await axios.get(
          `${ServerUrl}/api/interview/get-interview`,
          { withCredentials: true }
        );

        if (!ignore) {
          setInterviews(Array.isArray(result.data) ? result.data : []);
          setErrorMsg("");
        }
      } catch (error) {
        console.error(error);
        if (!ignore) {
          setErrorMsg("Unable to load your interview history. Please try again.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    getMyInterviews();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setErrorMsg("");
    setReloadKey((key) => key + 1);
  };

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setVisibleCount(PAGE_SIZE);
  };

  const stats = useMemo(() => {
    const completed = interviews.filter(isCompleted);
    const scores = completed.map((item) => clampScore(item.finalScore));

    return {
      total: interviews.length,
      completed: completed.length,
      inProgress: interviews.length - completed.length,
      average: scores.length
        ? scores.reduce((sum, value) => sum + value, 0) / scores.length
        : null,
      best: scores.length ? Math.max(...scores) : null,
    };
  }, [interviews]);

  const filteredInterviews = useMemo(() => {
    if (filter === "completed") return interviews.filter(isCompleted);
    if (filter === "progress") return interviews.filter((item) => !isCompleted(item));
    return interviews;
  }, [interviews, filter]);

  const visibleInterviews = filteredInterviews.slice(0, visibleCount);

  const filterCounts = {
    all: stats.total,
    completed: stats.completed,
    progress: stats.inProgress,
  };

  const statTiles = [
    { label: "Interviews", value: stats.total, icon: BsListCheck },
    { label: "Completed", value: stats.completed, icon: BsCheckCircle },
    {
      label: "Average score",
      value: stats.average !== null ? `${formatScore(stats.average)}/10` : "—",
      icon: BsGraphUp,
    },
    {
      label: "Best score",
      value: stats.best !== null ? `${formatScore(stats.best)}/10` : "—",
      icon: BsTrophy,
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-app py-10 text-fg">
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto w-[92vw] max-w-6xl">
        <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <button
              type="button"
              onClick={() => navigate("/")}
              aria-label="Back to home"
              className="mt-1 rounded-full border border-line bg-surface p-3 text-muted transition-colors hover:bg-subtle hover:text-fg"
            >
              <FaArrowLeft aria-hidden="true" />
            </button>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-text">
                PrepNexa AI
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-fg sm:text-4xl">
                Interview history
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted sm:text-base">
                Review your past interviews, scores, and detailed reports.
              </p>
            </div>
          </div>

          {!loading && !errorMsg && interviews.length > 0 && (
            <button
              type="button"
              onClick={() => navigate("/interview")}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-fg shadow-lg shadow-primary/20 transition-colors hover:bg-primary-hover"
            >
              New interview
              <BsArrowRight aria-hidden="true" />
            </button>
          )}
        </header>

        {loading ? (
          <div className="grid gap-4" aria-busy="true" aria-label="Loading interviews">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-line bg-surface p-6"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-3">
                    <div className="h-5 w-48 rounded bg-subtle" />
                    <div className="h-4 w-32 rounded bg-subtle" />
                    <div className="h-3 w-24 rounded bg-subtle" />
                  </div>
                  <div className="h-12 w-24 rounded-xl bg-subtle" />
                </div>
              </div>
            ))}
          </div>
        ) : errorMsg ? (
          <div
            role="alert"
            className="rounded-2xl border border-line bg-surface p-10 text-center"
          >
            <p className="text-base font-semibold text-fg">Something went wrong</p>
            <p className="mt-2 text-sm text-error">{errorMsg}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-5 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-fg transition-colors hover:bg-primary-hover"
            >
              Try again
            </button>
          </div>
        ) : interviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary-soft text-primary-text">
              <BsBarChart size={22} aria-hidden="true" />
            </div>
            <h2 className="text-xl font-semibold text-fg">No interviews yet</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
              Your interview sessions and reports will appear here. Start your
              first practice session to build your history.
            </p>
            <button
              type="button"
              onClick={() => navigate("/interview")}
              className="mt-6 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-fg transition-colors hover:bg-primary-hover"
            >
              Start interview
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {statTiles.map((tile) => {
                const Icon = tile.icon;

                return (
                  <div
                    key={tile.label}
                    className="min-w-0 rounded-2xl border border-line bg-surface px-4 py-4 sm:px-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[11px] font-medium uppercase tracking-[0.1em] text-muted sm:text-xs">
                        {tile.label}
                      </p>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-text">
                        <Icon size={15} aria-hidden="true" />
                      </span>
                    </div>
                    <p className="mt-3 truncate text-xl font-bold tracking-tight text-fg sm:text-2xl">
                      {tile.value}
                    </p>
                  </div>
                );
              })}
            </div>

            <div
              role="tablist"
              aria-label="Filter interviews"
              className="mb-5 flex w-full gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1 sm:inline-flex sm:w-auto"
            >
              {FILTERS.map((item) => {
                const active = filter === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleFilterChange(item.id)}
                    className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:flex-none ${
                      active
                        ? "bg-primary text-primary-fg"
                        : "text-muted hover:bg-subtle hover:text-fg"
                    }`}
                  >
                    {item.label}
                    <span className="ml-1.5 text-xs opacity-80">
                      {filterCounts[item.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            {filteredInterviews.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-10 text-center">
                <p className="text-base font-semibold text-fg">
                  No interviews in this view
                </p>
                <p className="mt-2 text-sm text-muted">
                  Try a different filter to see your other sessions.
                </p>
              </div>
            ) : (
              <ul className="grid gap-4">
                {visibleInterviews.map((item, index) => {
                  const completed = isCompleted(item);
                  const score = clampScore(item.finalScore);
                  const scoreStyle = getScoreStyle(score);

                  return (
                    <li key={item._id || index}>
                      <Link
                        to={`/report/${item._id}`}
                        className="group block rounded-2xl border border-line bg-surface p-6 transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-lg hover:shadow-primary/5"
                      >
                        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                          <div className="min-w-0">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                                completed
                                  ? "bg-success-soft text-success"
                                  : "bg-warning-soft text-warning"
                              }`}
                            >
                              {completed ? "Completed" : "In progress"}
                            </span>

                            <h2 className="mt-3 truncate text-xl font-semibold text-fg">
                              {item.role || "Interview session"}
                            </h2>

                            <p className="mt-2 text-sm text-muted">
                              {item.experience || "Experience not specified"} •{" "}
                              <span className="capitalize">
                                {item.mode || "General mode"}
                              </span>
                            </p>

                            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                              <BsCalendar3 aria-hidden="true" />
                              {formatDate(item.createdAt)}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-5">
                            <div className="w-36">
                              <div
                                className={`rounded-xl px-5 py-3 text-center ${
                                  completed
                                    ? scoreStyle.badge
                                    : "bg-subtle text-muted"
                                }`}
                              >
                                <p className="text-xl font-bold">
                                  {completed ? `${formatScore(score)}/10` : "—"}
                                </p>
                                <p className="text-xs font-medium">Overall score</p>
                              </div>

                              {completed && (
                                <div className="mt-2 h-1.5 rounded-full bg-subtle">
                                  <div
                                    className={`h-1.5 rounded-full ${scoreStyle.bar}`}
                                    style={{ width: `${score * 10}%` }}
                                  />
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-2 text-sm font-semibold text-muted transition-colors group-hover:text-primary-text">
                              View report
                              <BsArrowRight
                                aria-hidden="true"
                                className="transition-transform group-hover:translate-x-1"
                              />
                            </div>
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}

            {visibleCount < filteredInterviews.length && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  className="rounded-xl border border-line bg-surface px-6 py-3 text-sm font-semibold text-fg transition-colors hover:bg-subtle"
                >
                  Show more ({filteredInterviews.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default InterviewHistory;