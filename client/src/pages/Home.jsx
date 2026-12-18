import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";

import {
  BsArrowRight,
  BsCheck2,
  BsPlus,
  BsVolumeUp,
  BsFileEarmarkText,
} from "react-icons/bs";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AuthModel from "../components/AuthModel";
import Logo from "../components/Logo";

import hrImg from "../assets/HR.png";
import techImg from "../assets/tech.png";
import confidenceImg from "../assets/confi.png";

// Must match the default `credits` value in server/models/user.model.js.
const FREE_SIGNUP_CREDITS = 250;

const heroWords = [
  "Frontend",
  "Backend",
  "Full Stack",
  "Data Analyst",
  "AI/ML",
  "Java Developer",
];

const demoScenes = [
  {
    mode: "Technical interview",
    number: 3,
    question: "Explain useEffect in React.",
    answer:
      "It runs side effects after render, like fetching data or syncing with the DOM.",
    feedback:
      "Clear and correct. Mention the dependency array and cleanup to show more depth.",
    score: 7.8,
  },
  {
    mode: "Technical interview",
    number: 4,
    question: "What is the difference between SQL and NoSQL databases?",
    answer:
      "SQL stores data in tables with a fixed schema, while NoSQL stores flexible documents.",
    feedback:
      "Good core idea. Add when you would choose each one to make it complete.",
    score: 7.2,
  },
  {
    mode: "HR interview",
    number: 2,
    question: "Tell me about a challenge you solved in a project.",
    answer:
      "Our API was slow, so I added caching and reduced the page load time.",
    feedback:
      "Strong example. Add the measurable result and your exact role.",
    score: 8.1,
  },
];

const topics = [
  "React",
  "Node.js",
  "JavaScript",
  "DSA",
  "System design",
  "SQL",
  "MongoDB",
  "Python",
  "Java",
  "HR round",
  "Behavioral",
  "Resume deep-dive",
];

const stats = [
  { count: FREE_SIGNUP_CREDITS, label: "Free credits on signup" },
  { text: "Every answer", label: "Scored with written feedback" },
  { text: "HR + Technical", label: "Interview rounds" },
  { text: "Your resume", label: "Shapes the questions" },
  { text: "Voice", label: "Questions asked aloud" },
];

const steps = [
  {
    number: "01",
    title: "Set up your round",
    desc: "Choose your target role, experience level, and whether you want an HR or technical interview. Add your resume if you want questions about your own projects.",
  },
  {
    number: "02",
    title: "Answer one question at a time",
    desc: "The interviewer asks each question aloud and a timer keeps you honest, just like a real round. You respond, then move to the next question.",
  },
  {
    number: "03",
    title: "Learn exactly what to fix",
    desc: "Get a score and written feedback for every answer. Your report is saved to your history, so you can see how you improve session after session.",
  },
];

const alsoIncluded = [
  {
    title: "Progressive difficulty",
    desc: "Questions start easier and get tougher as the session continues.",
  },
  {
    title: "Session history",
    desc: "Reopen any past interview and its full report whenever you need it.",
  },
  {
    title: "Pay for what you use",
    desc: "Interviews run on credits. Buy a pack only when you need more.",
  },
  {
    title: "Light and dark themes",
    desc: "Practise comfortably, whether it is morning or midnight.",
  },
];

const plans = [
  {
    id: "free",
    name: "Free",
    price: "₹0",
    credits: `${FREE_SIGNUP_CREDITS} credits`,
    points: ["Added to every new account", "AI feedback and reports"],
    cta: "Get started free",
    path: "/interview",
  },
  {
    id: "starter",
    name: "Starter",
    price: "₹50",
    credits: "200 credits",
    points: ["A simple way to get more sessions", "One-time purchase"],
    cta: "Choose Starter",
    path: "/pricing",
  },
  {
    id: "pro",
    name: "Pro",
    price: "₹100",
    credits: "500 credits",
    points: ["Best value per credit", "One-time purchase"],
    cta: "Choose Pro",
    path: "/pricing",
    badge: "Best value",
  },
];

const faqs = [
  {
    q: "Do I need to pay to try PrepNexa AI?",
    a: `No. Every new account starts with ${FREE_SIGNUP_CREDITS} free credits, so you can take an interview and read your report before you buy anything.`,
  },
  {
    q: "Which interview types can I practise?",
    a: "You can take HR interviews and technical interviews. You choose your target role and experience level, and you can upload your resume to get questions based on your own skills and projects.",
  },
  {
    q: "How does the voice interview work?",
    a: "The AI interviewer asks each question aloud, one at a time. Keep your device sound on, and answer at your own pace within the time given for each question.",
  },
  {
    q: "How are my answers evaluated?",
    a: "Each answer is scored by AI and comes with written feedback on what worked and what to improve. Treat it as practice guidance. It helps you prepare, but it cannot promise how a real interviewer will rate you.",
  },
  {
    q: "Is this a subscription?",
    a: "No. Credits are sold as one-time packs. You buy a pack when you need more credits, and nothing renews automatically.",
  },
  {
    q: "How do payments work?",
    a: "Payments are processed by Razorpay. The price and credits for each pack are set on our server, and credits appear in your account once the payment is verified.",
  },
  {
    q: "Where can I see my past interviews?",
    a: "Every finished session is saved to your history. Open any of them to see the scores and feedback for each answer.",
  },
];

/* ---------- Building blocks ---------- */

function SectionHeading({ id, eyebrow, title, desc, center = false }) {
  return (
    <div className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-text">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-3 text-3xl font-bold tracking-tight text-fg sm:text-4xl"
      >
        {title}
      </h2>
      {desc && <p className="mt-4 text-base leading-7 text-muted">{desc}</p>}
    </div>
  );
}

function Waveform({ bars = 28, className = "" }) {
  return (
    <div
      className={`flex h-10 items-center gap-[3px] ${className}`}
      aria-hidden="true"
    >
      {Array.from({ length: bars }, (_, index) => (
        <span
          key={index}
          className="wave-bar w-[3px] rounded-full bg-linear-to-t from-primary to-secondary"
          style={{
            height: `${30 + ((index * 37) % 70)}%`,
            animationDelay: `${(index % 7) * 0.12}s`,
            animationDuration: `${0.9 + (index % 5) * 0.15}s`,
          }}
        />
      ))}
    </div>
  );
}

function RotatingWord({ words, reduceMotion }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion) return undefined;

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % words.length);
    }, 2400);

    return () => clearInterval(timer);
  }, [words.length, reduceMotion]);

  return (
    <span className="relative block h-[1.25em] overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={words[index]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="block bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent"
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function CountUp({ to, reduceMotion }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView || reduceMotion) return undefined;

    const controls = animate(0, to, {
      duration: 1.3,
      ease: "easeOut",
      onUpdate: (latest) => setValue(Math.round(latest)),
    });

    return () => controls.stop();
  }, [inView, to, reduceMotion]);

  return <span ref={ref}>{reduceMotion ? to : value}</span>;
}

function ScoreRing({ score, max = 10 }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const target = circumference * (1 - score / max);

  return (
    <div className="relative h-16 w-16 shrink-0">
      <svg viewBox="0 0 80 80" className="-rotate-90" aria-hidden="true">
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          strokeWidth="7"
          className="stroke-line"
        />
        <motion.circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          className="stroke-primary"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: target }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.15 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-base font-bold leading-none text-fg">
          {score}
        </span>
        <span className="text-[9px] text-muted">/ {max}</span>
      </div>
    </div>
  );
}

/* One scene at a time: question -> answer -> feedback, then the next scene. */
function InterviewDemo({ reduceMotion }) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [stage, setStage] = useState("asking");
  const [typed, setTyped] = useState(0);

  const scene = demoScenes[sceneIndex];

  useEffect(() => {
    if (reduceMotion) return undefined;

    let timer;

    if (stage === "asking") {
      if (typed < scene.question.length) {
        timer = setTimeout(() => setTyped((value) => value + 1), 26);
      } else {
        timer = setTimeout(() => setStage("answering"), 600);
      }
    } else if (stage === "answering") {
      timer = setTimeout(() => setStage("feedback"), 2400);
    } else {
      timer = setTimeout(() => {
        setSceneIndex((value) => (value + 1) % demoScenes.length);
        setTyped(0);
        setStage("asking");
      }, 3800);
    }

    return () => clearTimeout(timer);
  }, [stage, typed, scene.question.length, reduceMotion]);

  const showAnswer = reduceMotion || stage !== "asking";
  const showFeedback = reduceMotion || stage === "feedback";
  const question = reduceMotion
    ? scene.question
    : scene.question.slice(0, typed);

  const status = showFeedback
    ? "Feedback ready"
    : showAnswer
      ? "Reviewing your answer"
      : "Asking aloud";

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-primary/10">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="relative flex h-9 w-9 items-center justify-center">
            <span
              className="absolute inset-0 animate-ping rounded-lg bg-primary opacity-20"
              aria-hidden="true"
            />
            <Logo size={36} showText={false} className="relative" />
          </span>
          <div>
            <p className="text-sm font-semibold text-fg">AI Interviewer</p>
            <p className="text-[11px] text-muted">
              {scene.mode} · Question {scene.number}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium text-muted">
          Sample preview
        </span>
      </div>

      <div className="min-h-[22rem] space-y-4 p-5">
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary-text">
              <BsVolumeUp aria-hidden="true" />
              {status}
            </p>
            {!showAnswer && <Waveform bars={18} className="h-5" />}
          </div>
          <p className="mt-2 min-h-[3.5rem] text-lg font-medium leading-7 text-fg">
            {question}
            {!reduceMotion && !showAnswer && (
              <span
                aria-hidden="true"
                className="ml-0.5 inline-block h-5 w-[2px] translate-y-0.5 animate-pulse bg-primary"
              />
            )}
          </p>
        </div>

        <AnimatePresence>
          {showAnswer && (
            <motion.div
              key={`answer-${sceneIndex}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-primary-fg"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider opacity-80">
                Your answer
              </p>
              <p className="mt-1.5 text-sm leading-6">{scene.answer}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showFeedback && (
            <motion.div
              key={`feedback-${sceneIndex}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="flex items-center gap-4 border-t border-line pt-4"
            >
              <ScoreRing score={scene.score} />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
                  AI feedback
                </p>
                <p className="mt-1 text-sm leading-6 text-muted">
                  {scene.feedback}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function FeatureRow({ eyebrow, title, desc, bullets, reverse, reveal, children }) {
  return (
    <motion.div
      {...reveal}
      className="grid items-center gap-10 py-10 lg:grid-cols-2 lg:gap-16"
    >
      <div className={reverse ? "lg:order-2" : ""}>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-text">
          {eyebrow}
        </p>
        <h3 className="mt-3 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
          {title}
        </h3>
        <p className="mt-4 text-base leading-7 text-muted">{desc}</p>
        <ul className="mt-5 space-y-2.5">
          {bullets.map((bullet) => (
            <li key={bullet} className="flex items-center gap-2.5 text-sm text-fg">
              <BsCheck2 className="shrink-0 text-success" aria-hidden="true" />
              {bullet}
            </li>
          ))}
        </ul>
      </div>

      <div className={reverse ? "lg:order-1" : ""}>{children}</div>
    </motion.div>
  );
}

/* ---------- Page ---------- */

function Home() {
  const { userData } = useSelector((state) => state.user);
  const [showAuth, setShowAuth] = useState(false);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  const currentPlan = userData ? userData.plan || "free" : null;

  const handleProtectedRoute = (path) => {
    if (!userData) {
      setShowAuth(true);
      return;
    }
    navigate(path);
  };

  const reveal = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-60px" },
          transition: { duration: 0.45, delay },
        };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-hidden bg-app text-fg">
        {!reduceMotion && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: progress }}
            className="fixed left-0 top-0 z-[60] h-0.5 w-full origin-left bg-linear-to-r from-primary to-secondary"
          />
        )}

        <Navbar />

        <main>
          {/* HERO */}
          <section
            aria-labelledby="hero-title"
            className="relative px-4 pb-12 pt-12 sm:px-6 md:pb-16 md:pt-20"
          >
            <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
            <div
              className="animate-orb pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="animate-orb pointer-events-none absolute -right-24 top-32 h-72 w-72 rounded-full bg-secondary/20 blur-3xl"
              style={{ animationDelay: "-6s" }}
              aria-hidden="true"
            />

            <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 py-1.5 text-xs font-medium text-muted backdrop-blur">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                  </span>
                  AI mock interviews for job seekers
                </div>

                <h1
                  id="hero-title"
                  aria-label="Get ready for your next interview"
                  className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-fg sm:text-5xl lg:text-6xl"
                >
                  <span aria-hidden="true">Get ready for your next</span>
                  <span aria-hidden="true">
                    <RotatingWord words={heroWords} reduceMotion={reduceMotion} />
                  </span>
                  <span aria-hidden="true">interview</span>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg">
                  PrepNexa AI interviews you out loud, scores every answer, and
                  shows you exactly what to fix, so the real interview feels
                  familiar.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <motion.button
                    type="button"
                    onClick={() => handleProtectedRoute("/interview")}
                    whileHover={reduceMotion ? undefined : { scale: 1.03 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-fg shadow-lg shadow-primary/25 transition-colors hover:bg-primary-hover"
                  >
                    Start free interview
                    <BsArrowRight aria-hidden="true" />
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => handleProtectedRoute("/history")}
                    className="rounded-xl border border-line bg-surface px-6 py-3 text-sm font-semibold text-fg transition-colors hover:bg-subtle"
                  >
                    View my reports
                  </button>
                </div>

                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
                  {[
                    `${FREE_SIGNUP_CREDITS} free credits to start`,
                    "No subscription",
                    "Secure payments via Razorpay",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <BsCheck2 className="text-success" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <InterviewDemo reduceMotion={reduceMotion} />
              </motion.div>
            </div>

            <div className="relative mx-auto mt-14 grid max-w-6xl grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-8 md:grid-cols-5">
              {stats.map((item, index) => (
                <div
                  key={item.label}
                  className={`${
                    index === stats.length - 1 ? "col-span-2 md:col-span-1" : ""
                  } ${index > 0 ? "md:border-l md:border-line md:pl-6" : ""}`}
                >
                  <p className="text-xl font-bold tracking-tight text-fg">
                    {item.count !== undefined ? (
                      <CountUp to={item.count} reduceMotion={reduceMotion} />
                    ) : (
                      item.text
                    )}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* TOPICS */}
          <section
            aria-label="Topics you can practise"
            className="border-y border-line py-5"
          >
            <p className="mb-3 text-center text-xs font-medium uppercase tracking-[0.18em] text-muted">
              Prepare for roles and topics like
            </p>
            <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]">
              <div className="animate-marquee flex w-max items-center">
                {[...topics, ...topics].map((topic, index) => (
                  <span
                    key={`${topic}-${index}`}
                    className="flex items-center text-sm font-medium text-muted"
                    aria-hidden={index >= topics.length}
                  >
                    <span className="px-5">{topic}</span>
                    <span className="h-1 w-1 rounded-full bg-line" />
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* HOW IT WORKS */}
          <section
            aria-labelledby="how-title"
            className="px-4 py-14 sm:px-6 md:py-20"
          >
            <div className="mx-auto max-w-6xl">
              <motion.div {...reveal()}>
                <SectionHeading
                  id="how-title"
                  eyebrow="How it works"
                  title="From setup to feedback in three steps"
                  desc="No scripts and no guesswork. Just a real interview experience and clear notes on how you did."
                />
              </motion.div>

              <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
                {steps.map((step, index) => (
                  <motion.li
                    key={step.number}
                    {...reveal(index * 0.1)}
                    className="list-none border-t border-line pt-6"
                  >
                    <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
                      {step.number}
                    </span>
                    <h3 className="mt-4 text-lg font-semibold text-fg">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-muted">
                      {step.desc}
                    </p>
                  </motion.li>
                ))}
              </ol>
            </div>
          </section>

          {/* FEATURES */}
          <section
            aria-labelledby="features-title"
            className="border-t border-line bg-subtle/40 px-4 py-14 sm:px-6 md:py-20"
          >
            <div className="mx-auto max-w-6xl">
              <motion.div {...reveal()}>
                <SectionHeading
                  id="features-title"
                  eyebrow="Platform"
                  title="Built to make you interview-ready"
                />
              </motion.div>

              <div className="mt-4 divide-y divide-line">
                <FeatureRow
                  eyebrow="Voice interviewer"
                  title="Hear the question. Think on your feet."
                  desc="Questions are asked aloud, so you practise listening and responding under a little pressure instead of just reading a prompt."
                  bullets={[
                    "Spoken questions",
                    "Timed answers",
                    "Difficulty that rises as you go",
                  ]}
                  reveal={reveal()}
                >
                  <div className="rounded-2xl border border-line bg-surface p-6">
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-2 text-xs font-semibold text-primary-text">
                        <BsVolumeUp aria-hidden="true" />
                        AI Interviewer is speaking
                      </p>
                      <span className="text-[11px] text-muted">Sample</span>
                    </div>
                    <Waveform bars={44} className="mt-5 h-14 justify-center" />
                    <p className="mt-5 text-center text-base font-medium leading-7 text-fg">
                      Walk me through how you would design a REST API for a
                      to-do app.
                    </p>
                  </div>
                </FeatureRow>

                <FeatureRow
                  eyebrow="AI evaluation"
                  title="Feedback you can act on."
                  desc="Every answer gets a score and written notes on what worked and what to improve, so each session makes the next one better."
                  bullets={[
                    "A score for each answer",
                    "Written feedback",
                    "Reports saved to your history",
                  ]}
                  reverse
                  reveal={reveal()}
                >
                  <div className="rounded-2xl border border-line bg-surface p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={confidenceImg}
                          alt=""
                          className="h-9 w-9 object-contain"
                          loading="lazy"
                        />
                        <p className="text-sm font-semibold text-fg">
                          Session report
                        </p>
                      </div>
                      <span className="text-[11px] text-muted">Sample</span>
                    </div>

                    <div className="mt-6 space-y-4">
                      {[
                        { label: "Question 1", score: 7.8 },
                        { label: "Question 2", score: 6.4 },
                        { label: "Question 3", score: 8.8 },
                      ].map((row, index) => (
                        <div key={row.label}>
                          <div className="mb-1.5 flex justify-between text-xs">
                            <span className="text-muted">{row.label}</span>
                            <span className="font-semibold text-fg">
                              {row.score} / 10
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-subtle">
                            <motion.div
                              initial={reduceMotion ? false : { width: 0 }}
                              whileInView={{ width: `${row.score * 10}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.9, delay: 0.15 * index }}
                              className="h-2 rounded-full bg-linear-to-r from-primary to-secondary"
                              style={
                                reduceMotion
                                  ? { width: `${row.score * 10}%` }
                                  : undefined
                              }
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </FeatureRow>

                <FeatureRow
                  eyebrow="Interview rounds"
                  title="Prepare for the round you are facing."
                  desc="Switch between HR and technical interviews, and upload your resume to get questions about your own skills and projects."
                  bullets={[
                    "HR and technical modes",
                    "Resume-based questions",
                    "Role and experience level you choose",
                  ]}
                  reveal={reveal()}
                >
                  <div className="rounded-2xl border border-line bg-surface p-6">
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { img: hrImg, label: "HR interview" },
                        { img: techImg, label: "Technical interview" },
                      ].map((mode) => (
                        <div
                          key={mode.label}
                          className="flex flex-col items-center gap-3 rounded-xl bg-subtle px-4 py-6 text-center"
                        >
                          <img
                            src={mode.img}
                            alt=""
                            className="h-12 w-12 object-contain"
                            loading="lazy"
                          />
                          <span className="text-sm font-semibold text-fg">
                            {mode.label}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center gap-3 rounded-xl bg-primary-soft px-4 py-3">
                      <BsFileEarmarkText
                        className="shrink-0 text-primary-text"
                        size={18}
                        aria-hidden="true"
                      />
                      <p className="text-sm text-fg">
                        Questions based on your resume
                      </p>
                    </div>
                  </div>
                </FeatureRow>
              </div>

              <motion.div
                {...reveal()}
                className="mt-6 border-t border-line pt-10"
              >
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">
                  Also included
                </h3>
                <div className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
                  {alsoIncluded.map((item) => (
                    <div key={item.title}>
                      <p className="text-sm font-semibold text-fg">
                        {item.title}
                      </p>
                      <p className="mt-1.5 text-sm leading-6 text-muted">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </section>

          {/* PRICING */}
          <section
            aria-labelledby="pricing-title"
            className="px-4 py-14 sm:px-6 md:py-20"
          >
            <div className="mx-auto max-w-6xl">
              <motion.div {...reveal()}>
                <SectionHeading
                  id="pricing-title"
                  eyebrow="Pricing"
                  title="Start free. Top up when you need to."
                  desc="Credits are one-time packs, never a subscription."
                  center
                />
              </motion.div>

              <div className="mt-12 grid gap-5 md:grid-cols-3">
                {plans.map((plan, index) => {
                  const isCurrent = plan.id === currentPlan;
                  const featured = Boolean(plan.badge);

                  return (
                    <motion.div
                      key={plan.id}
                      {...reveal(index * 0.1)}
                      whileHover={reduceMotion ? undefined : { y: -4 }}
                      className={`rounded-2xl p-px ${
                        featured || isCurrent
                          ? "bg-linear-to-b from-primary to-secondary"
                          : "bg-line"
                      }`}
                    >
                      <div className="flex h-full flex-col rounded-[15px] bg-surface p-7">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-lg font-semibold text-fg">
                            {plan.name}
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {isCurrent && (
                              <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-fg">
                                Current plan
                              </span>
                            )}
                            {plan.badge && (
                              <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary-text">
                                {plan.badge}
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="mt-5 text-5xl font-extrabold tracking-tight text-fg">
                          {plan.price}
                        </p>
                        <p className="mt-1 text-sm text-muted">{plan.credits}</p>

                        <ul className="mt-6 flex-1 space-y-3 text-sm text-muted">
                          {plan.points.map((point) => (
                            <li key={point} className="flex items-center gap-2">
                              <BsCheck2
                                aria-hidden="true"
                                className="shrink-0 text-success"
                              />
                              {point}
                            </li>
                          ))}
                        </ul>

                        <button
                          type="button"
                          onClick={() => handleProtectedRoute(plan.path)}
                          className={`mt-7 w-full rounded-xl py-3 text-sm font-semibold transition-colors ${
                            featured
                              ? "bg-primary text-primary-fg hover:bg-primary-hover"
                              : "border border-line text-fg hover:bg-subtle"
                          }`}
                        >
                          {plan.cta}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section
            aria-labelledby="faq-title"
            className="border-t border-line px-4 py-14 sm:px-6 md:py-20"
          >
            <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <SectionHeading
                  id="faq-title"
                  eyebrow="FAQ"
                  title="Questions, answered"
                  desc="Everything you need to know before your first mock interview."
                />
                <button
                  type="button"
                  onClick={() => handleProtectedRoute("/interview")}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary-text transition-opacity hover:opacity-80"
                >
                  Start your first interview
                  <BsArrowRight aria-hidden="true" />
                </button>
              </div>

              <div className="divide-y divide-line border-y border-line">
                {faqs.map((item, index) => (
                  <details
                    key={item.q}
                    open={index === 0 ? true : undefined}
                    className="group py-5"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-fg">
                      {item.q}
                      <BsPlus
                        size={24}
                        aria-hidden="true"
                        className="shrink-0 text-muted transition-transform group-open:rotate-45"
                      />
                    </summary>
                    <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          {/* FINAL CTA */}
          <section className="px-4 pb-14 sm:px-6 md:pb-20">
            <motion.div
              {...reveal()}
              className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-linear-to-br from-primary to-secondary px-6 py-14 text-center text-white sm:px-10"
            >
              <div
                className="animate-orb pointer-events-none absolute -left-10 -top-10 h-48 w-48 rounded-full bg-white/15 blur-2xl"
                aria-hidden="true"
              />
              <div
                className="animate-orb pointer-events-none absolute -bottom-12 -right-8 h-56 w-56 rounded-full bg-white/10 blur-2xl"
                style={{ animationDelay: "-7s" }}
                aria-hidden="true"
              />

              <div className="relative">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Walk into your next interview prepared.
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-white/85">
                  Take a full mock interview, get your report, and know exactly
                  what to improve.
                </p>
                <button
                  type="button"
                  onClick={() => handleProtectedRoute("/interview")}
                  className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-semibold text-slate-900 shadow-lg transition-transform hover:scale-[1.03]"
                >
                  Start free interview
                  <BsArrowRight aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </section>
        </main>

        {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}

        <Footer />
      </div>
    </MotionConfig>
  );
}

export default Home;