import React, { useMemo, useState } from "react";
import {
  FaArrowLeft,
  FaDownload,
  FaCheckCircle,
  FaChartLine,
  FaBolt,
  FaChevronLeft,
  FaChevronRight,
  FaPlus,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const toScore = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.min(10, Math.max(0, number));
};

const formatScore = (value) => {
  const score = toScore(value);
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
};

const cardClass = "rounded-2xl border border-line bg-surface p-6 sm:p-7";

function Step3Report({ report }) {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [pdfError, setPdfError] = useState("");

  const finalScore = toScore(report?.finalScore);
  const confidence = toScore(report?.confidence);
  const communication = toScore(report?.communication);
  const correctness = toScore(report?.correctness);
  const questionWiseScore = Array.isArray(report?.questionWiseScore)
    ? report.questionWiseScore
    : [];

  const isIncomplete = Boolean(report?.status) && report.status !== "completed";

  const questionScoreData = useMemo(
    () =>
      questionWiseScore.map((item, index) => ({
        name: `Q${index + 1}`,
        score: toScore(item?.score),
      })),
    [questionWiseScore]
  );

  if (!report) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-line bg-surface px-8 py-10 text-center">
          <div className="mx-auto mb-5 h-12 w-12 animate-pulse rounded-xl bg-primary-soft" />
          <p className="text-lg font-semibold text-fg">Loading report...</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            Preparing your interview results.
          </p>
        </div>
      </div>
    );
  }

  const skills = [
    { label: "Confidence", value: confidence },
    { label: "Communication", value: communication },
    { label: "Correctness", value: correctness },
  ];

  let performanceText = "";
  let shortTagline = "";
  let advice = "";
  let scoreColor = "var(--error)";

  if (finalScore >= 8) {
    performanceText = "Strong performance in this session.";
    shortTagline = "Your answers scored high on clarity and correctness.";
    advice =
      "Keep refining your examples and practice concise, structured responses. Repeat the interview with a harder role or a different mode to keep improving.";
    scoreColor = "var(--success)";
  } else if (finalScore >= 5) {
    performanceText = "A solid base with room for refinement.";
    shortTagline = "Good foundation. Improve precision and delivery.";
    advice =
      "Work on answer structure, supporting examples, and concise delivery. Review the lower-scoring questions below and practice them again.";
    scoreColor = "var(--warning)";
  } else {
    performanceText = "More focused practice is recommended.";
    shortTagline = "Work on clarity, structure, and technical depth.";
    advice =
      "Focus on structured thinking and clearer explanations. Review the feedback for each question below, revise those topics, and retry the interview.";
    scoreColor = "var(--error)";
  }

  const percentage = Math.min((finalScore / 10) * 100, 100);
  const hasQuestions = questionWiseScore.length > 0;

  const safeQuestionIndex = hasQuestions
    ? Math.min(currentQuestionIndex, questionWiseScore.length - 1)
    : 0;

  const currentQuestion = hasQuestions
    ? questionWiseScore[safeQuestionIndex]
    : null;

  const currentQuestionNumber = safeQuestionIndex + 1;

  const handlePrevQuestion = () => {
    setCurrentQuestionIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleNextQuestion = () => {
    setCurrentQuestionIndex((prev) =>
      Math.min(prev + 1, questionWiseScore.length - 1)
    );
  };

  const downloadPDF = async () => {
    setPdfError("");
    setIsDownloading(true);

    try {
      // Load the PDF libraries only when the user asks for a download.
      const [jspdfModule, autoTableModule] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);

      const JsPDF = jspdfModule.jsPDF || jspdfModule.default;
      const autoTable = autoTableModule.default || autoTableModule.autoTable;

      const doc = new JsPDF("p", "mm", "a4");
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 16;
      const contentWidth = pageWidth - margin * 2;
      let currentY = 18;

      const addFooter = (pageNumber, totalPages) => {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(120, 120, 120);
        doc.text(
          `Page ${pageNumber} of ${totalPages}`,
          pageWidth / 2,
          pageHeight - 8,
          { align: "center" }
        );
      };

      const addWrappedText = (
        text,
        x,
        y,
        maxWidth,
        lineHeight = 5.5,
        fontSize = 10.5,
        color = [75, 85, 99]
      ) => {
        doc.setFontSize(fontSize);
        doc.setTextColor(...color);
        const split = doc.splitTextToSize(text || "", maxWidth);
        doc.text(split, x, y);
        return split.length * lineHeight;
      };

      doc.setFillColor(9, 9, 11);
      doc.rect(0, 0, pageWidth, 36, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(129, 140, 248);
      doc.text("PrepNexa AI Interview Report", pageWidth / 2, 16, {
        align: "center",
      });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(203, 213, 225);
      doc.text("AI-generated interview performance summary", pageWidth / 2, 24, {
        align: "center",
      });

      currentY = 44;

      doc.setFillColor(238, 242, 255);
      doc.roundedRect(margin, currentY, contentWidth, 24, 4, 4, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.setTextColor(17, 24, 39);
      doc.text(
        `Final Score: ${formatScore(finalScore)}/10`,
        pageWidth / 2,
        currentY + 9,
        { align: "center" }
      );

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      doc.setTextColor(75, 85, 99);
      doc.text(shortTagline, pageWidth / 2, currentY + 17, {
        align: "center",
      });

      currentY += 32;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(17, 24, 39);
      doc.text("Performance Summary", margin, currentY);

      currentY += 7;

      doc.setDrawColor(229, 231, 235);
      doc.setFillColor(249, 250, 251);
      doc.roundedRect(margin, currentY, contentWidth, 22, 4, 4, "FD");

      doc.setFont("helvetica", "normal");
      currentY += 8;
      const perfHeight = addWrappedText(
        performanceText,
        margin + 8,
        currentY,
        contentWidth - 16,
        5.5,
        11,
        [31, 41, 55]
      );

      currentY += Math.max(perfHeight + 10, 22);

      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [["Metric", "Score"]],
        body: [
          ["Confidence", `${formatScore(confidence)}/10`],
          ["Communication", `${formatScore(communication)}/10`],
          ["Correctness", `${formatScore(correctness)}/10`],
        ],
        theme: "grid",
        styles: {
          fontSize: 10,
          cellPadding: 4,
          textColor: [55, 65, 81],
          lineColor: [229, 231, 235],
          lineWidth: 0.2,
        },
        headStyles: {
          fillColor: [79, 70, 229],
          textColor: [255, 255, 255],
          halign: "center",
        },
        columnStyles: {
          0: { cellWidth: contentWidth * 0.65 },
          1: { halign: "center" },
        },
      });

      currentY = doc.lastAutoTable.finalY + 12;

      if (currentY > pageHeight - 70) {
        doc.addPage();
        currentY = 20;
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(17, 24, 39);
      doc.text("Guidance", margin, currentY);

      currentY += 6;

      const adviceLines = doc.splitTextToSize(advice, contentWidth - 16);
      const adviceBoxHeight = Math.max(24, adviceLines.length * 5.5 + 12);

      doc.setDrawColor(229, 231, 235);
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(
        margin,
        currentY,
        contentWidth,
        adviceBoxHeight,
        4,
        4,
        "FD"
      );

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      doc.setTextColor(75, 85, 99);
      doc.text(adviceLines, margin + 8, currentY + 8);

      currentY += adviceBoxHeight + 12;

      if (currentY > pageHeight - 90) {
        doc.addPage();
        currentY = 20;
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(17, 24, 39);
      doc.text("Question-wise Review", margin, currentY);

      currentY += 6;

      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [["#", "Question", "Score", "Feedback"]],
        body: questionWiseScore.map((q, i) => [
          `${i + 1}`,
          q?.question || "Question not available",
          `${formatScore(q?.score)}/10`,
          q?.feedback?.trim() || "No feedback available",
        ]),
        theme: "grid",
        styles: {
          fontSize: 9,
          cellPadding: 3.5,
          valign: "top",
          overflow: "linebreak",
          textColor: [55, 65, 81],
          lineColor: [229, 231, 235],
          lineWidth: 0.2,
        },
        headStyles: {
          fillColor: [79, 70, 229],
          textColor: [255, 255, 255],
          halign: "center",
        },
        alternateRowStyles: {
          fillColor: [249, 250, 251],
        },
        rowPageBreak: "avoid",
        columnStyles: {
          0: { cellWidth: 12, halign: "center" },
          1: { cellWidth: 68 },
          2: { cellWidth: 20, halign: "center" },
          3: { cellWidth: "auto" },
        },
      });

      const totalPages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i += 1) {
        doc.setPage(i);
        addFooter(i, totalPages);
      }

      const cleanDate = new Date().toISOString().slice(0, 10);
      doc.save(`PrepNexa_Interview_Report_${cleanDate}.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
      setPdfError("Could not generate the PDF. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  const axisProps = {
    tick: { fill: "var(--text-muted)", fontSize: 12 },
    axisLine: { stroke: "var(--border)" },
    tickLine: { stroke: "var(--border)" },
  };

  const motionProps = reduceMotion
    ? {}
    : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="text-fg">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <button
            type="button"
            onClick={() => navigate("/history")}
            aria-label="Back to interview history"
            className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:bg-subtle hover:text-fg"
          >
            <FaArrowLeft aria-hidden="true" />
          </button>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-text">
              PrepNexa AI
            </p>

            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
              Interview report
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
              Review your results, question-level feedback, and improvement
              areas before your next attempt.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate("/interview")}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold text-fg transition-colors hover:bg-subtle"
          >
            <FaPlus size={12} aria-hidden="true" />
            New interview
          </button>

          <button
            type="button"
            onClick={downloadPDF}
            disabled={isDownloading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-fg transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70"
          >
            <FaDownload size={14} aria-hidden="true" />
            {isDownloading ? "Generating PDF..." : "Download PDF"}
          </button>
        </div>
      </div>

      {isIncomplete && (
        <div
          role="status"
          className="mb-6 rounded-xl bg-warning-soft px-4 py-3 text-sm leading-6 text-warning"
        >
          This interview was not completed, so the scores below may be
          incomplete.
        </div>
      )}

      {pdfError && (
        <div
          role="alert"
          className="mb-6 rounded-xl bg-error-soft px-4 py-3 text-sm text-error"
        >
          {pdfError}
        </div>
      )}

      <motion.div {...motionProps} className={`mb-6 ${cardClass}`}>
        <div className="grid gap-8 lg:grid-cols-[1.2fr_320px]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary-text">
              <FaChartLine className="text-[11px]" aria-hidden="true" />
              Performance summary
            </div>

            <h3 className="mt-4 text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
              {performanceText}
            </h3>

            <p className="mt-3 text-sm leading-7 text-muted sm:text-base">
              {shortTagline}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {skills.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-line bg-subtle px-4 py-4"
                >
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted">
                    {item.label}
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-fg">
                    {formatScore(item.value)}/10
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center">
            <div className="w-full max-w-[280px] rounded-2xl border border-line bg-subtle p-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Final score
              </p>

              <div
                className="mx-auto mt-5 h-36 w-36"
                role="img"
                aria-label={`Final score ${formatScore(finalScore)} out of 10`}
              >
                <CircularProgressbar
                  value={percentage}
                  text={`${formatScore(finalScore)}/10`}
                  styles={buildStyles({
                    textSize: "16px",
                    pathColor: scoreColor,
                    textColor: "var(--text)",
                    trailColor: "var(--border)",
                  })}
                />
              </div>

              <p className="mt-4 text-sm leading-6 text-muted">
                Overall result for this interview session.
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
        <motion.div {...motionProps} className={cardClass}>
          <h3 className="text-lg font-semibold text-fg">Skill evaluation</h3>

          <div className="mt-6 space-y-5">
            {skills.map((skill) => (
              <div key={skill.label}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-fg">
                    {skill.label}
                  </span>
                  <span className="text-sm font-semibold text-primary-text">
                    {formatScore(skill.value)}/10
                  </span>
                </div>

                <div
                  className="h-2.5 overflow-hidden rounded-full bg-subtle"
                  role="progressbar"
                  aria-label={skill.label}
                  aria-valuemin={0}
                  aria-valuemax={10}
                  aria-valuenow={skill.value}
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.min(skill.value * 10, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl bg-primary-soft p-5">
            <div className="flex items-center gap-2">
              <FaBolt className="text-primary-text" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary-text">
                Guidance
              </p>
            </div>

            <p className="mt-3 text-sm leading-7 text-fg">{advice}</p>
            <p className="mt-3 text-xs text-muted">
              Based on your overall score for this session.
            </p>
          </div>
        </motion.div>

        <motion.div {...motionProps} className={cardClass}>
          <h3 className="text-lg font-semibold text-fg">Score by question</h3>
          <p className="mt-2 text-sm text-muted">
            Your score for each interview question, out of 10.
          </p>

          <div
            className="mt-6 h-72"
            role="img"
            aria-label={`Chart of scores for ${questionScoreData.length} questions`}
          >
            {questionScoreData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={questionScoreData}>
                  <defs>
                    <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--primary)"
                        stopOpacity={0.28}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--primary)"
                        stopOpacity={0.04}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" {...axisProps} />
                  <YAxis domain={[0, 10]} {...axisProps} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid var(--border)",
                      backgroundColor: "var(--surface)",
                      color: "var(--text)",
                    }}
                    labelStyle={{ color: "var(--text)" }}
                    itemStyle={{ color: "var(--text)" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="var(--primary)"
                    fill="url(#scoreFill)"
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-line text-sm text-muted">
                No question scores available.
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <motion.div {...motionProps} className={`mt-6 ${cardClass}`}>
        <div className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-fg">Question review</h3>
            <p className="mt-2 text-sm text-muted">
              Review one question at a time with focused feedback.
            </p>
          </div>

          {hasQuestions && (
            <div className="inline-flex items-center rounded-full bg-subtle px-3 py-1.5 text-sm font-medium text-muted">
              {currentQuestionNumber} / {questionWiseScore.length}
            </div>
          )}
        </div>

        {hasQuestions ? (
          <div className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-4xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  Question {currentQuestionNumber}
                </p>

                <p className="mt-3 text-base font-semibold leading-8 text-fg sm:text-[17px]">
                  {currentQuestion?.question || "Question not available"}
                </p>
              </div>

              <div className="inline-flex items-center self-start rounded-full bg-primary-soft px-3 py-1.5 text-sm font-bold text-primary-text">
                {formatScore(currentQuestion?.score)}/10
              </div>
            </div>

            <div className="mt-8 rounded-xl border border-line bg-subtle p-5">
              <div className="mb-3 flex items-center gap-2">
                <FaCheckCircle className="text-success" aria-hidden="true" />
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-success">
                  AI feedback
                </p>
              </div>

              <p className="max-w-4xl text-sm leading-8 text-fg">
                {currentQuestion?.feedback?.trim()
                  ? currentQuestion.feedback
                  : "No feedback available for this question."}
              </p>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
              <button
                type="button"
                onClick={handlePrevQuestion}
                disabled={safeQuestionIndex === 0}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FaChevronLeft size={12} aria-hidden="true" />
                Previous
              </button>

              <button
                type="button"
                onClick={handleNextQuestion}
                disabled={safeQuestionIndex === questionWiseScore.length - 1}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-fg transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <FaChevronRight size={12} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="pt-6 text-sm text-muted">
            No question-level breakdown is available for this report.
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default Step3Report;