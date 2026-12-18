import React, { useEffect, useMemo, useRef, useState } from "react";
import maleVideo from "../assets/videos/male-ai.mp4";
import femaleVideo from "../assets/videos/female-ai.mp4";
import { motion, useReducedMotion } from "motion/react";
import {
  FaMicrophone,
  FaMicrophoneSlash,
  FaRegClock,
} from "react-icons/fa";
import axios from "axios";
import { ServerUrl } from "../config";

const MAX_ANSWER_LENGTH = 3000;
const DEFAULT_TIME_LIMIT = 60;

const detectSpeechSupport = () =>
  typeof window !== "undefined" &&
  ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) &&
  "speechSynthesis" in window;

const formatTime = (seconds) => {
  const safe = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const WAVE_HEIGHTS = [40, 70, 55, 90, 60, 80, 45, 75, 50, 85, 55, 65];

function SpeakingWave({ active }) {
  return (
    <div className="flex h-5 items-center gap-[3px]" aria-hidden="true">
      {WAVE_HEIGHTS.map((height, index) => (
        <span
          key={index}
          className={`w-[3px] rounded-full bg-white ${
            active ? "animate-pulse" : "opacity-40"
          }`}
          style={{
            height: active ? `${height}%` : "25%",
            animationDelay: `${(index % 6) * 0.1}s`,
            animationDuration: `${0.7 + (index % 4) * 0.15}s`,
          }}
        />
      ))}
    </div>
  );
}

function Step2Interview({ interviewData, onFinish }) {
  const { interviewId, questions = [], userName, mode } = interviewData || {};
  const reduceMotion = useReducedMotion();

  const [hasStarted, setHasStarted] = useState(false);
  const [isIntroPhase, setIsIntroPhase] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [timeLeft, setTimeLeft] = useState(
    questions[0]?.timeLimit || DEFAULT_TIME_LIMIT
  );
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [finishFailed, setFinishFailed] = useState(false);
  const [voiceGender, setVoiceGender] = useState("female");
  const [subtitle, setSubtitle] = useState("");
  const [error, setError] = useState("");
  const [speechSupported] = useState(detectSpeechSupport);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const recognitionRef = useRef(null);
  const videoRef = useRef(null);
  const answerRef = useRef("");
  const speakingRef = useRef(false);
  const utteranceRef = useRef(null);
  const finishingRef = useRef(false);
  const remainingRef = useRef(questions[0]?.timeLimit || DEFAULT_TIME_LIMIT);
  const submitAnswerRef = useRef(null);
  const speakTextRef = useRef(null);

  const currentQuestion = questions[currentIndex];
  const videoSource = voiceGender === "male" ? maleVideo : femaleVideo;
  const questionLimit = currentQuestion?.timeLimit || DEFAULT_TIME_LIMIT;

  const totalQuestions = questions.length || 0;
  const progressPercent = totalQuestions
    ? Math.round(((currentIndex + 1) / totalQuestions) * 100)
    : 0;
  const timePercent = Math.max(
    0,
    Math.min(100, Math.round((timeLeft / questionLimit) * 100))
  );

  const sectionLabel = useMemo(() => {
    const rawSection = currentQuestion?.section || currentQuestion?.category || "";
    if (rawSection) return rawSection;

    if (currentIndex === 0) return "Introduction";
    if ((mode || "").toLowerCase() === "hr") return "Behavioral Round";
    return "Technical Round";
  }, [currentQuestion, currentIndex, mode]);

  const statusLabel = useMemo(() => {
    if (isAIPlaying) return "AI speaking";
    if (isSubmitting || isTransitioning || isFinishing) return "Processing";
    if (!isMicOn) return "Mic paused";
    return "Listening";
  }, [isAIPlaying, isSubmitting, isTransitioning, isFinishing, isMicOn]);

  const statusDotClass =
    statusLabel === "AI speaking"
      ? "bg-primary"
      : statusLabel === "Processing"
        ? "bg-warning"
        : statusLabel === "Mic paused"
          ? "bg-muted"
          : "bg-success";

  const timerToneClass =
    timeLeft <= 10 ? "text-error" : timeLeft <= 20 ? "text-warning" : "text-fg";
  const timerBarClass =
    timeLeft <= 10 ? "bg-error" : timeLeft <= 20 ? "bg-warning" : "bg-primary";

  useEffect(() => {
    answerRef.current = answer;
  }, [answer]);

  useEffect(() => {
    if (!speechSupported || !window.speechSynthesis) return;

    const assignVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices || !voices.length) return;

      const femaleVoice =
        voices.find((voice) => {
          const name = voice.name.toLowerCase();
          return (
            name.includes("zira") ||
            name.includes("samantha") ||
            name.includes("female")
          );
        }) || voices.find((voice) => voice.lang?.toLowerCase().includes("en"));

      const maleVoice = voices.find((voice) => {
        const name = voice.name.toLowerCase();
        return (
          name.includes("david") ||
          name.includes("mark") ||
          name.includes("male")
        );
      });

      if (femaleVoice) {
        setSelectedVoice(femaleVoice);
        setVoiceGender("female");
      } else if (maleVoice) {
        setSelectedVoice(maleVoice);
        setVoiceGender("male");
      } else {
        setSelectedVoice(voices[0]);
      }
    };

    assignVoices();
    window.speechSynthesis.onvoiceschanged = assignVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [speechSupported]);

  const stopMic = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore: recognition may already be stopped.
      }
    }
  };

  const startMic = () => {
    if (
      !speechSupported ||
      !recognitionRef.current ||
      isAIPlaying ||
      !isMicOn ||
      isSubmitting ||
      isTransitioning ||
      isFinishing
    ) {
      return;
    }

    try {
      recognitionRef.current.start();
    } catch {
      // Ignore: recognition may already be running.
    }
  };

  const speakText = (text) => {
    return new Promise((resolve) => {
      if (!speechSupported || !window.speechSynthesis || !text) {
        resolve();
        return;
      }

      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore: nothing to cancel.
      }

      const utterance = new SpeechSynthesisUtterance(
        text.replace(/,/g, ", ").replace(/\./g, ". ")
      );

      utteranceRef.current = utterance;

      if (selectedVoice) utterance.voice = selectedVoice;
      utterance.lang = selectedVoice?.lang || "en-US";
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onstart = () => {
        speakingRef.current = true;
        setIsAIPlaying(true);
        stopMic();
        setSubtitle(text);
        videoRef.current?.play?.().catch(() => {});
      };

      utterance.onend = () => {
        speakingRef.current = false;
        setIsAIPlaying(false);
        videoRef.current?.pause?.();
        if (videoRef.current) videoRef.current.currentTime = 0;

        if (isMicOn && !isTransitioning && !isSubmitting && !isFinishing) {
          startMic();
        }

        setTimeout(() => {
          setSubtitle("");
          utteranceRef.current = null;
          resolve();
        }, 250);
      };

      utterance.onerror = () => {
        speakingRef.current = false;
        setIsAIPlaying(false);
        setSubtitle("");
        videoRef.current?.pause?.();
        if (videoRef.current) videoRef.current.currentTime = 0;
        utteranceRef.current = null;
        resolve();
      };

      try {
        setTimeout(() => {
          try {
            window.speechSynthesis.speak(utterance);
          } catch {
            resolve();
          }
        }, 80);
      } catch {
        resolve();
      }
    });
  };

  // Keep a ref to the latest speakText so effects can call it without
  // re-subscribing on every render.
  useEffect(() => {
    speakTextRef.current = speakText;
  });

  useEffect(() => {
    if (!speechSupported) return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) {
          transcript += `${event.results[i][0].transcript} `;
        }
      }

      transcript = transcript.trim();

      if (transcript) {
        setAnswer((prev) =>
          (prev ? `${prev} ${transcript}` : transcript).slice(
            0,
            MAX_ANSWER_LENGTH
          )
        );
      }
    };

    recognition.onerror = () => {
      // Ignore: transient recognition errors are retried on end.
    };

    recognition.onend = () => {
      if (
        isMicOn &&
        !speakingRef.current &&
        !feedback &&
        !isSubmitting &&
        !isTransitioning &&
        !isFinishing
      ) {
        try {
          recognition.start();
        } catch {
          // Ignore: recognition may already be running.
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
        recognition.abort();
      } catch {
        // Ignore: recognition may already be stopped.
      }
    };
  }, [speechSupported, isMicOn, feedback, isSubmitting, isTransitioning, isFinishing]);

  // Per-question countdown. The interval is an external timer, and every state
  // update happens inside its callback. Reaching zero triggers auto-submit.
  useEffect(() => {
    if (
      !hasStarted ||
      isIntroPhase ||
      !currentQuestion ||
      feedback ||
      isTransitioning ||
      isSubmitting ||
      remainingRef.current <= 0
    ) {
      return undefined;
    }

    const timer = setInterval(() => {
      remainingRef.current = Math.max(0, remainingRef.current - 1);
      setTimeLeft(remainingRef.current);

      if (remainingRef.current === 0) {
        clearInterval(timer);
        submitAnswerRef.current?.(true);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [hasStarted, isIntroPhase, currentQuestion, feedback, isTransitioning, isSubmitting]);

  const beginInterview = async () => {
    if (hasStarted) return;

    setError("");
    setHasStarted(true);

    await speakText(
      `Hi ${userName || "there"}, welcome to Prepnexa AI. We will begin your ${
        mode === "HR" ? "HR" : mode === "Mixed" ? "mixed" : "technical"
      } interview now.`
    );

    await speakText(
      "Please answer clearly and keep your response structured. We will go one question at a time."
    );

    setIsIntroPhase(false);

    setTimeout(async () => {
      if (questions[0]?.question) {
        await speakText(questions[0].question);
      }
    }, 400);
  };

  useEffect(() => {
    if (!hasStarted || isIntroPhase || !currentQuestion || currentIndex === 0) return;

    const askCurrentQuestion = async () => {
      await new Promise((resolve) => setTimeout(resolve, 700));

      if (currentIndex === questions.length - 1) {
        await speakTextRef.current?.(
          "This is your final question. Take your time and answer clearly."
        );
      }

      await speakTextRef.current?.(currentQuestion.question);
    };

    askCurrentQuestion();
  }, [hasStarted, isIntroPhase, currentIndex, currentQuestion, questions.length]);

  useEffect(() => {
    return () => {
      stopMic();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore: recognition may already be stopped.
        }
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleMic = () => {
    setIsMicOn((prev) => {
      const next = !prev;
      if (!next) {
        stopMic();
      } else {
        setTimeout(() => startMic(), 0);
      }
      return next;
    });
  };

  const finishInterview = async () => {
    if (finishingRef.current) return;

    finishingRef.current = true;
    stopMic();
    setIsMicOn(false);
    setError("");
    setFinishFailed(false);
    setIsFinishing(true);

    try {
      await speakText(
        `Thank you ${userName || "there"}. That was the end of your interview. Please wait while I prepare your final report.`
      );

      const result = await axios.post(
        `${ServerUrl}/api/interview/finish`,
        { interviewId },
        { withCredentials: true }
      );

      onFinish(result.data);
    } catch (err) {
      console.error(err);
      setError(
        err?.response?.data?.message ||
          "Could not finish the interview. Please try again."
      );
      setFinishFailed(true);
      finishingRef.current = false;
    } finally {
      setIsFinishing(false);
    }
  };

  const moveToNextQuestion = async () => {
    if (isTransitioning) return;

    setIsTransitioning(true);
    setError("");
    setSubtitle("");

    const isLastQuestion = currentIndex + 1 >= questions.length;

    if (isLastQuestion) {
      await finishInterview();
      setIsTransitioning(false);
      return;
    }

    await speakText("Let us move to the next question.");

    const nextLimit = questions[currentIndex + 1]?.timeLimit || DEFAULT_TIME_LIMIT;
    remainingRef.current = nextLimit;
    setTimeLeft(nextLimit);

    setAnswer("");
    setFeedback("");
    setCurrentIndex((prev) => prev + 1);
    setIsTransitioning(false);
  };

  const submitAnswer = async (isAutoSubmit = false) => {
    if (isSubmitting || !currentQuestion || isTransitioning) return;

    if (!answerRef.current.trim()) {
      if (isAutoSubmit) {
        setAnswer("No answer provided.");
        answerRef.current = "No answer provided.";
      } else {
        setError("Please answer the current question before submitting.");
        return;
      }
    }

    stopMic();
    setError("");
    setIsSubmitting(true);

    try {
      const finalAnswer = answerRef.current.trim() || "No answer provided.";
      const limit = currentQuestion.timeLimit || DEFAULT_TIME_LIMIT;

      const result = await axios.post(
        `${ServerUrl}/api/interview/submit-answer`,
        {
          interviewId,
          questionIndex: currentIndex,
          answer: finalAnswer,
          timeTaken: Math.max(0, limit - remainingRef.current),
        },
        { withCredentials: true }
      );

      const receivedFeedback =
        result?.data?.feedback || "Your answer has been submitted.";
      setFeedback(receivedFeedback);

      await speakText(receivedFeedback);
      await moveToNextQuestion();
    } catch (err) {
      console.error(err);
      setError(
        err?.response?.data?.message ||
          "Answer submission failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Keep a ref to the latest submitAnswer so the countdown can auto-submit.
  useEffect(() => {
    submitAnswerRef.current = submitAnswer;
  });

  const controlsDisabled = isSubmitting || isTransitioning || isFinishing;

  return (
    <div className="text-fg">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]"
      >
        {/* LEFT: AI INTERVIEWER */}
        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div
            className={`relative overflow-hidden rounded-2xl border bg-subtle transition-shadow duration-300 ${
              isAIPlaying
                ? "border-primary shadow-lg shadow-primary/20"
                : "border-line"
            }`}
          >
            <video
              src={videoSource}
              key={videoSource}
              ref={videoRef}
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
              className="aspect-[4/3] w-full object-cover sm:aspect-[4/4] lg:aspect-[4/4.6]"
            />

            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-linear-to-b from-black/55 to-transparent p-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  {statusLabel !== "Mic paused" && (
                    <span
                      className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${statusDotClass}`}
                    />
                  )}
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${statusDotClass}`}
                  />
                </span>
                <span role="status">{statusLabel}</span>
              </span>

              {hasStarted && !isIntroPhase && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-xs font-semibold tabular-nums backdrop-blur ${
                    timeLeft <= 10 ? "text-red-300" : "text-white"
                  }`}
                  aria-label={`Time remaining ${formatTime(timeLeft)}`}
                >
                  <FaRegClock className="text-[11px]" aria-hidden="true" />
                  {formatTime(timeLeft)}
                </span>
              )}
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/40 to-transparent p-4 pt-12">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    AI Interviewer
                  </p>
                  <p className="truncate text-xs text-white/70">
                    PrepNexa AI · {sectionLabel}
                  </p>
                </div>
                <SpeakingWave active={isAIPlaying && !reduceMotion} />
              </div>

              {subtitle && (
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-white">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium uppercase tracking-[0.12em] text-muted">
                Progress
              </span>
              <span className="font-semibold text-fg">
                {Math.min(currentIndex + 1, totalQuestions || 1)} / {totalQuestions}
              </span>
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-subtle"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
              aria-label="Interview progress"
            >
              <div
                className="h-full rounded-full bg-linear-to-r from-primary to-secondary transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {hasStarted && !isIntroPhase && (
              <>
                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="font-medium uppercase tracking-[0.12em] text-muted">
                    Time left
                  </span>
                  <span
                    className={`font-semibold tabular-nums ${timerToneClass}`}
                  >
                    {formatTime(timeLeft)}{" "}
                    <span className="font-normal text-muted">
                      / {formatTime(questionLimit)}
                    </span>
                  </span>
                </div>
                <div
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-subtle"
                  aria-hidden="true"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ease-linear ${timerBarClass}`}
                    style={{ width: `${timePercent}%` }}
                  />
                </div>
              </>
            )}
          </div>

          {!speechSupported && (
            <div
              role="status"
              className="rounded-xl bg-warning-soft px-4 py-3 text-sm leading-6 text-warning"
            >
              Voice features are limited in this browser. You can still type and
              submit answers manually.
            </div>
          )}
        </aside>

        {/* RIGHT: QUESTION AND ANSWER */}
        <section className="min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-8">
          {!hasStarted ? (
            <div className="mx-auto max-w-xl py-4 text-center sm:py-10">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary-text">
                <FaMicrophone size={22} aria-hidden="true" />
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-fg">
                Your interview is ready
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
                The interviewer asks one question at a time and reviews each
                answer. Use a quiet place and allow microphone access to answer
                by voice. You can also type.
              </p>

              <ul className="mx-auto mt-6 grid max-w-md gap-3 text-left text-sm sm:grid-cols-3 sm:text-center">
                <li className="rounded-xl border border-line bg-subtle px-4 py-3">
                  <p className="text-lg font-semibold text-fg">
                    {totalQuestions}
                  </p>
                  <p className="text-xs text-muted">Questions</p>
                </li>
                <li className="rounded-xl border border-line bg-subtle px-4 py-3">
                  <p className="text-lg font-semibold text-fg">
                    {questionLimit}s
                  </p>
                  <p className="text-xs text-muted">Per question</p>
                </li>
                <li className="rounded-xl border border-line bg-subtle px-4 py-3">
                  <p className="text-lg font-semibold capitalize text-fg">
                    {mode || "Interview"}
                  </p>
                  <p className="text-xs text-muted">Mode</p>
                </li>
              </ul>

              <button
                type="button"
                onClick={beginInterview}
                className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-primary px-8 py-3 text-sm font-semibold text-primary-fg shadow-lg shadow-primary/20 transition-colors hover:bg-primary-hover"
              >
                Begin interview
              </button>
            </div>
          ) : (
            <>
              {!isIntroPhase && (
                <motion.div
                  key={currentIndex}
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-line border-l-4 border-l-primary bg-subtle p-5 sm:p-6"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                      Question {currentIndex + 1} of {questions.length}
                    </p>

                    <div className="flex items-center gap-2">
                      {currentIndex === questions.length - 1 && (
                        <span className="rounded-full bg-warning-soft px-3 py-1 text-xs font-semibold text-warning">
                          Final question
                        </span>
                      )}
                      <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-text">
                        {sectionLabel}
                      </span>
                    </div>
                  </div>

                  <p className="text-lg font-semibold leading-8 text-fg sm:text-xl">
                    {currentQuestion?.question}
                  </p>
                </motion.div>
              )}

              {isIntroPhase && (
                <div
                  role="status"
                  className="rounded-xl border border-line bg-subtle p-5 text-sm leading-7 text-muted"
                >
                  The interviewer is introducing the session. Your first
                  question will appear shortly.
                </div>
              )}

              <div className="pt-6">
                <div className="mb-3 flex items-center justify-between">
                  <label
                    htmlFor="interview-answer"
                    className="text-sm font-medium text-fg"
                  >
                    Your answer
                  </label>
                  <p className="text-xs text-muted">
                    {answer.length} / {MAX_ANSWER_LENGTH}
                  </p>
                </div>

                <textarea
                  id="interview-answer"
                  placeholder="Start speaking or type your answer here..."
                  onChange={(e) => {
                    setAnswer(e.target.value.slice(0, MAX_ANSWER_LENGTH));
                    if (error) setError("");
                  }}
                  value={answer}
                  maxLength={MAX_ANSWER_LENGTH}
                  disabled={controlsDisabled}
                  className="h-[220px] w-full resize-none rounded-xl border border-line bg-app p-4 text-[15px] leading-7 text-fg outline-none transition-colors placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:opacity-70 sm:h-[280px] sm:p-5"
                />

                {error && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl bg-error-soft px-4 py-3 text-sm text-error"
                  >
                    {error}
                  </div>
                )}

                {feedback && (
                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="status"
                    className="mt-5 rounded-xl bg-success-soft px-4 py-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-success">
                      AI feedback
                    </p>
                    <p className="mt-2 text-sm leading-7 text-fg">{feedback}</p>
                    {!finishFailed && (
                      <p className="mt-3 text-xs text-muted">
                        Moving on automatically...
                      </p>
                    )}
                  </motion.div>
                )}

                {finishFailed && (
                  <button
                    type="button"
                    onClick={finishInterview}
                    disabled={isFinishing}
                    className="mt-5 w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-fg transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isFinishing ? "Finishing interview..." : "Retry finishing"}
                  </button>
                )}

                {!feedback && (
                  <div className="mt-5 flex items-center gap-3">
                    <motion.button
                      type="button"
                      onClick={toggleMic}
                      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                      disabled={controlsDisabled}
                      aria-pressed={isMicOn}
                      aria-label={isMicOn ? "Mute microphone" : "Enable microphone"}
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        isMicOn
                          ? "border-primary/40 bg-primary-soft text-primary-text hover:bg-subtle"
                          : "border-line bg-subtle text-muted hover:bg-line"
                      }`}
                    >
                      {isMicOn ? (
                        <FaMicrophone size={17} aria-hidden="true" />
                      ) : (
                        <FaMicrophoneSlash size={17} aria-hidden="true" />
                      )}
                    </motion.button>

                    <motion.button
                      type="button"
                      onClick={() => submitAnswer(false)}
                      disabled={
                        isSubmitting ||
                        !currentQuestion ||
                        isTransitioning ||
                        isFinishing
                      }
                      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                      className="h-12 flex-1 rounded-xl bg-primary text-sm font-semibold text-primary-fg shadow-lg shadow-primary/20 transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
                    >
                      {isSubmitting
                        ? "Submitting answer..."
                        : isTransitioning
                          ? "Moving to next question..."
                          : isFinishing
                            ? "Finishing interview..."
                            : "Submit answer"}
                    </motion.button>
                  </div>
                )}

                <p className="pt-5 text-center text-xs text-muted">
                  {userName || "Candidate"} · session active
                </p>
              </div>
            </>
          )}
        </section>
      </motion.div>
    </div>
  );
}

export default Step2Interview;
