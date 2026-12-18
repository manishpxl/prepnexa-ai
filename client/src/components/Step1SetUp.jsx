import React, { useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  FaFileUpload,
  FaRegFileAlt,
  FaBriefcase,
  FaUserTie,
  FaCode,
  FaCheckCircle,
} from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
import axios from "axios";
import { ServerUrl } from "../config";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "../redux/userSlice";

const MAX_RESUME_SIZE_MB = 5;
const MAX_RESUME_SIZE_BYTES = MAX_RESUME_SIZE_MB * 1024 * 1024;
const MAX_ROLE_LENGTH = 100;
const MAX_EXPERIENCE_LENGTH = 50;
const INTERVIEW_COST = 50;

const inputClass =
  "w-full rounded-lg border border-line bg-transparent px-4 py-3 text-sm text-fg outline-none transition-colors placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20";

const infoItems = [
  {
    icon: FaCode,
    title: "Technical interview",
    desc: "Role-based questions on your core skills, tools, and problem solving.",
  },
  {
    icon: FaUserTie,
    title: "HR interview",
    desc: "Behavioral and communication questions to build confident answers.",
  },
  {
    icon: FaBriefcase,
    title: "Resume-based questions",
    desc: "Personalized to your experience, projects, and target role.",
  },
];

const modeOptions = [
  { value: "Technical", label: "Technical" },
  { value: "HR", label: "HR" },
];

const experienceSuggestions = ["Fresher", "1 year", "2 years", "3 years", "5 years"];

const firstNonEmptyArray = (...candidates) =>
  candidates.find((item) => Array.isArray(item) && item.length > 0) || [];

const formatFileSize = (bytes) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

function Step1Setup({ onStart }) {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const reduceMotion = useReducedMotion();
  const fileInputRef = useRef(null);

  const roleId = useId();
  const experienceId = useId();

  const profile = userData?.profile;
  const defaultRole =
    userData?.role ||
    userData?.targetRole ||
    userData?.jobRole ||
    profile?.role ||
    "";
  const defaultExperience =
    userData?.experience ||
    userData?.yearsOfExperience ||
    profile?.experience ||
    "";
  const defaultMode = userData?.interviewMode === "HR" ? "HR" : "Technical";
  const defaultSkills = firstNonEmptyArray(userData?.skills, profile?.skills);
  const defaultProjects = firstNonEmptyArray(
    userData?.projects,
    profile?.projects
  );

  // `null` means "use the saved profile value until the user changes it".
  const [roleInput, setRoleInput] = useState(null);
  const [experienceInput, setExperienceInput] = useState(null);
  const [modeInput, setModeInput] = useState(null);
  const [skillsInput, setSkillsInput] = useState(null);
  const [projectsInput, setProjectsInput] = useState(null);

  const role = roleInput ?? defaultRole;
  const experience = experienceInput ?? defaultExperience;
  const mode = modeInput ?? defaultMode;
  const skills = skillsInput ?? defaultSkills;
  const projects = projectsInput ?? defaultProjects;

  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [analysisDone, setAnalysisDone] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");

  const credits = typeof userData?.credits === "number" ? userData.credits : null;
  const notEnoughCredits = credits !== null && credits < INTERVIEW_COST;

  const canStart =
    role.trim() &&
    experience.trim() &&
    !loading &&
    !analyzing &&
    !notEnoughCredits;

  const acceptFile = (file) => {
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Please upload your resume as a PDF file.");
      return;
    }

    if (file.size > MAX_RESUME_SIZE_BYTES) {
      setError(`Resume must be smaller than ${MAX_RESUME_SIZE_MB} MB.`);
      return;
    }

    setError("");
    setResumeFile(file);
    setResumeText("");
    setAnalysisDone(false);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    event.target.value = "";
    acceptFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    acceptFile(event.dataTransfer?.files?.[0] || null);
  };

  const handleRemoveResume = () => {
    setResumeFile(null);
    setResumeText("");
    setAnalysisDone(false);
    setError("");
  };

  const handleUploadResume = async () => {
    if (!resumeFile || analyzing) return;

    setError("");
    setAnalyzing(true);

    const formData = new FormData();
    formData.append("resume", resumeFile);

    try {
      const result = await axios.post(
        `${ServerUrl}/api/interview/resume`,
        formData,
        { withCredentials: true }
      );

      const parsedRole = result?.data?.role || "";
      const parsedExperience = result?.data?.experience || "";

      if (parsedRole) setRoleInput(parsedRole);
      if (parsedExperience) setExperienceInput(parsedExperience);

      setProjectsInput(
        Array.isArray(result?.data?.projects) ? result.data.projects : []
      );
      setSkillsInput(
        Array.isArray(result?.data?.skills) ? result.data.skills : []
      );
      setResumeText(result?.data?.resumeText || "");
      setAnalysisDone(true);
    } catch (err) {
      console.error("Resume upload error:", err?.response?.data || err);

      setError(
        err?.response?.data?.message ||
          "Resume analysis failed. Please try again."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStart = async () => {
    if (!canStart) return;

    setError("");
    setLoading(true);

    const payload = {
      role: role.trim(),
      experience: experience.trim(),
      mode,
      resumeText: resumeText || "",
      projects: Array.isArray(projects) ? projects : [],
      skills: Array.isArray(skills) ? skills : [],
    };

    try {
      const result = await axios.post(
        `${ServerUrl}/api/interview/generate-questions`,
        payload,
        { withCredentials: true }
      );

      if (userData) {
        dispatch(
          setUserData({
            ...userData,
            role: payload.role,
            experience: payload.experience,
            interviewMode: payload.mode,
            skills: payload.skills,
            projects: payload.projects,
            credits: result?.data?.creditsLeft ?? userData.credits,
          })
        );
      }

      onStart(result.data);
    } catch (err) {
      console.error("Start interview error:", err?.response?.data || err);

      setError(
        err?.response?.data?.message ||
          "Unable to start the interview right now."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleStart();
  };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden rounded-2xl border border-line bg-surface"
    >
      <div className="grid lg:grid-cols-[1fr_500px]">
        {/* INFO PANEL */}
        <div className="hidden bg-subtle p-12 lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-text">
              Mock interview
            </p>

            <h2 className="mt-4 max-w-md text-3xl font-bold leading-tight tracking-tight text-fg">
              Set up your mock interview
            </h2>

            <p className="mt-4 max-w-md text-base leading-7 text-muted">
              Pick your role, experience, and interview type. Add your resume
              for personalized questions.
            </p>
          </div>

          <ul className="mt-12 space-y-6">
            {infoItems.map((item) => {
              const Icon = item.icon;

              return (
                <li key={item.title} className="flex items-start gap-4">
                  <span className="mt-0.5 text-primary-text">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-fg">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-muted">
                      {item.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-10">
          <div className="mx-auto max-w-md">
            <div className="mb-8 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-fg">
                  Interview details
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Fill in the details to begin.
                </p>
              </div>

              <p className="shrink-0 text-right text-sm text-muted">
                Credits
                <span className="block text-lg font-semibold text-fg">
                  {credits ?? 0}
                </span>
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <label
                  htmlFor={roleId}
                  className="mb-2 block text-sm font-medium text-fg"
                >
                  Target role
                </label>
                <input
                  id={roleId}
                  type="text"
                  value={role}
                  maxLength={MAX_ROLE_LENGTH}
                  onChange={(e) => setRoleInput(e.target.value)}
                  placeholder="Frontend Developer"
                  autoComplete="off"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor={experienceId}
                  className="mb-2 block text-sm font-medium text-fg"
                >
                  Experience
                </label>
                <input
                  id={experienceId}
                  type="text"
                  value={experience}
                  maxLength={MAX_EXPERIENCE_LENGTH}
                  onChange={(e) => setExperienceInput(e.target.value)}
                  placeholder="Fresher / 2 years"
                  autoComplete="off"
                  className={inputClass}
                />

                <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
                  {experienceSuggestions.map((item) => {
                    const active =
                      experience.trim().toLowerCase() === item.toLowerCase();

                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setExperienceInput(item)}
                        aria-pressed={active}
                        className={`text-xs font-medium transition-colors ${
                          active
                            ? "text-primary-text underline underline-offset-4"
                            : "text-muted hover:text-fg"
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p
                  id="interview-mode-label"
                  className="mb-2 block text-sm font-medium text-fg"
                >
                  Interview mode
                </p>

                <div
                  role="radiogroup"
                  aria-labelledby="interview-mode-label"
                  className="grid grid-cols-2 rounded-lg bg-subtle p-1"
                >
                  {modeOptions.map((option) => {
                    const active = mode === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setModeInput(option.value)}
                        className={`rounded-md px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                          active
                            ? "bg-surface text-fg shadow-sm"
                            : "text-muted hover:text-fg"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium text-fg">Resume</p>
                  <span className="text-xs text-muted">Optional</span>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 transition-colors ${
                    dragActive
                      ? "border-primary bg-primary-soft"
                      : "border-line"
                  }`}
                >
                  <span className="text-primary-text">
                    {resumeFile ? (
                      <FaRegFileAlt size={18} aria-hidden="true" />
                    ) : (
                      <FaFileUpload size={18} aria-hidden="true" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-fg">
                      {resumeFile ? resumeFile.name : "Drop a PDF or choose a file"}
                    </p>
                    <p className="text-xs text-muted">
                      {resumeFile
                        ? formatFileSize(resumeFile.size)
                        : `PDF, up to ${MAX_RESUME_SIZE_MB} MB`}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 text-sm font-semibold">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={analyzing}
                      className="text-muted transition-colors hover:text-fg disabled:opacity-50"
                    >
                      {resumeFile ? "Replace" : "Choose"}
                    </button>

                    {resumeFile && (
                      <button
                        type="button"
                        onClick={handleUploadResume}
                        disabled={analyzing}
                        className="text-primary-text transition-opacity hover:opacity-80 disabled:opacity-50"
                      >
                        {analyzing
                          ? "Analyzing..."
                          : analysisDone
                            ? "Re-analyze"
                            : "Analyze"}
                      </button>
                    )}
                  </div>
                </div>

                {resumeFile && !analyzing && (
                  <button
                    type="button"
                    onClick={handleRemoveResume}
                    className="mt-2 text-xs text-muted transition-colors hover:text-error"
                  >
                    Remove file
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="sr-only"
                  tabIndex={-1}
                  aria-label="Upload resume PDF"
                  onChange={handleFileChange}
                />

                {analysisDone && (
                  <div role="status" className="mt-3">
                    <p className="flex items-center gap-2 text-sm font-medium text-success">
                      <FaCheckCircle aria-hidden="true" />
                      Resume analyzed
                    </p>

                    {skills.length > 0 && (
                      <p className="mt-1 text-xs leading-5 text-muted">
                        {skills.slice(0, 6).join(" · ")}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {error && (
                <p role="alert" className="text-sm text-error">
                  {error}
                </p>
              )}

              {notEnoughCredits && (
                <p role="status" className="text-sm leading-6 text-warning">
                  You need at least {INTERVIEW_COST} credits to start an
                  interview.{" "}
                  <Link to="/pricing" className="font-semibold underline">
                    Get more credits
                  </Link>
                </p>
              )}

              <div>
                <button
                  type="submit"
                  disabled={!canStart}
                  aria-busy={loading}
                  className="group flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3.5 text-sm font-semibold text-primary-fg transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Starting interview..." : "Start interview"}
                  {!loading && (
                    <FiArrowRight
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-1"
                    />
                  )}
                </button>

                <p className="mt-3 text-center text-xs text-muted">
                  Each interview uses {INTERVIEW_COST} credits.
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </motion.div>
  );
}

export default Step1Setup;