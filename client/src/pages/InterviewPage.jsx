import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { BsCheck2 } from "react-icons/bs";
import Step1SetUp from "../components/Step1SetUp";
import Step2Interview from "../components/Step2Interview";
import Step3Report from "../components/Step3Report";

const steps = [
  {
    id: 1,
    label: "Setup",
    title: "Configure your interview",
    desc: "Choose role, mode, and interview preferences.",
  },
  {
    id: 2,
    label: "Session",
    title: "Take the interview",
    desc: "Answer questions in a timed AI-powered interview round.",
  },
  {
    id: 3,
    label: "Report",
    title: "Review performance",
    desc: "Check feedback, score breakdown, and improvement areas.",
  },
];

const LEAVE_MESSAGE =
  "Your interview is in progress. If you leave now, your progress in this session may be lost. Do you want to leave?";

function ProgressBar({ step, total }) {
  const percent = Math.round((step / total) * 100);

  return (
    <div
      role="progressbar"
      aria-label="Interview progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="h-1.5 w-full overflow-hidden rounded-full bg-subtle"
    >
      <div
        className="h-full rounded-full bg-linear-to-r from-primary to-secondary transition-all duration-500"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function BackButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="shrink-0 rounded-full border border-line bg-surface p-3 text-muted transition-colors hover:bg-subtle hover:text-fg"
    >
      <FaArrowLeft aria-hidden="true" />
    </button>
  );
}

function InterviewPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [interviewData, setInterviewData] = useState(null);

  const currentStepData = steps.find((item) => item.id === step);
  const inSession = step === 2;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  useEffect(() => {
    if (!inSession) return undefined;

    const warnBeforeLeaving = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [inSession]);

  const handleStart = (data) => {
    setInterviewData(data);
    setStep(2);
  };

  const handleFinish = (report) => {
    setInterviewData(report);
    setStep(3);
  };

  const handleBack = () => {
    if (step === 2) {
      if (window.confirm(LEAVE_MESSAGE)) navigate("/");
      return;
    }

    navigate(step === 3 ? "/history" : "/");
  };

  const backLabel =
    step === 3 ? "Back to history" : step === 2 ? "Leave interview" : "Back to home";

  return (
    <div className="relative min-h-screen overflow-x-clip bg-app text-fg">
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {inSession ? (
          <header className="mb-6 rounded-2xl border border-line bg-surface px-5 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <BackButton label={backLabel} onClick={handleBack} />

                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary-text">
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                    </span>
                    Interview in progress
                  </p>
                  <h1 className="mt-1 truncate text-lg font-semibold text-fg">
                    {currentStepData?.title}
                  </h1>
                </div>
              </div>

              <p className="shrink-0 text-sm text-muted">
                <span className="font-semibold text-fg">Step {step}</span> of{" "}
                {steps.length}
              </p>
            </div>

            <div className="mt-4">
              <ProgressBar step={step} total={steps.length} />
            </div>
          </header>
        ) : (
          <header className="mb-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex items-start gap-4">
                <BackButton label={backLabel} onClick={handleBack} />

                <div>
                  <div className="mb-3 inline-flex items-center rounded-full bg-primary-soft px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-text">
                    PrepNexa AI interview workflow
                  </div>

                  <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
                    {currentStepData?.title}
                  </h1>

                  <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
                    {currentStepData?.desc}
                  </p>
                </div>
              </div>

              <div className="w-fit rounded-xl bg-subtle px-4 py-3 text-sm text-muted">
                <span className="font-semibold text-fg">Step {step}</span> of{" "}
                {steps.length}
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-4">
                <ProgressBar step={step} total={steps.length} />
              </div>

              <ol className="grid gap-3 sm:grid-cols-3">
                {steps.map((item) => {
                  const isActive = step === item.id;
                  const isCompleted = step > item.id;

                  return (
                    <li
                      key={item.id}
                      aria-current={isActive ? "step" : undefined}
                      className={`rounded-xl border p-4 transition-colors ${
                        isActive
                          ? "border-primary bg-primary-soft"
                          : "border-line bg-surface"
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span
                          className={`text-xs font-semibold uppercase tracking-[0.14em] ${
                            isActive
                              ? "text-primary-text"
                              : isCompleted
                                ? "text-fg"
                                : "text-muted"
                          }`}
                        >
                          {item.label}
                          {isCompleted && (
                            <span className="sr-only"> (completed)</span>
                          )}
                        </span>

                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                            isActive
                              ? "bg-primary text-primary-fg"
                              : isCompleted
                                ? "bg-success text-white"
                                : "bg-subtle text-muted"
                          }`}
                        >
                          {isCompleted ? (
                            <BsCheck2 size={15} aria-hidden="true" />
                          ) : (
                            item.id
                          )}
                        </div>
                      </div>

                      <p
                        className={`text-sm font-semibold ${
                          isActive || isCompleted ? "text-fg" : "text-muted"
                        }`}
                      >
                        {item.title}
                      </p>

                      <p className="mt-1 text-xs leading-5 text-muted">
                        {item.desc}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </header>
        )}

        {step === 1 && <Step1SetUp onStart={handleStart} />}

        {step === 2 && (
          <Step2Interview
            interviewData={interviewData}
            onFinish={handleFinish}
          />
        )}

        {step === 3 && <Step3Report report={interviewData} />}
      </div>
    </div>
  );
}

export default InterviewPage;
