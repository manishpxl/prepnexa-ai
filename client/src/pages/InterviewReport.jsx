import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft, FaExclamationTriangle } from "react-icons/fa";
import { ServerUrl } from "../config";
import Step3Report from "../components/Step3Report";

const getErrorMessage = (error) => {
  const status = error?.response?.status;

  if (status === 404) return "This interview report could not be found.";
  if (status === 403) return "You do not have access to this report.";
  if (status === 401) return "Please sign in again to view this report.";

  return "We could not load this interview report. Please try again.";
};

function ReportSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading report">
      <div className="mb-8 flex items-center gap-4">
        <div className="rounded-full border border-line bg-surface p-3">
          <FaArrowLeft className="text-muted" aria-hidden="true" />
        </div>

        <div>
          <div className="h-7 w-56 animate-pulse rounded bg-subtle" />
          <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-subtle" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <div className="animate-pulse rounded-2xl border border-line bg-surface p-8">
            <div className="mx-auto h-24 w-24 rounded-full bg-subtle" />
            <div className="mx-auto mt-5 h-4 w-32 rounded bg-subtle" />
            <div className="mx-auto mt-3 h-3 w-44 rounded bg-subtle" />
          </div>

          <div className="animate-pulse rounded-2xl border border-line bg-surface p-8">
            <div className="h-5 w-36 rounded bg-subtle" />
            <div className="mt-5 space-y-4">
              <div className="h-3 w-full rounded bg-subtle" />
              <div className="h-3 w-full rounded bg-subtle" />
              <div className="h-3 w-full rounded bg-subtle" />
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className="animate-pulse rounded-2xl border border-line bg-surface p-8">
            <div className="h-5 w-40 rounded bg-subtle" />
            <div className="mt-6 h-64 rounded-xl bg-subtle" />
          </div>

          <div className="animate-pulse rounded-2xl border border-line bg-surface p-8">
            <div className="h-5 w-44 rounded bg-subtle" />
            <div className="mt-6 space-y-5">
              <div className="h-24 rounded-xl bg-subtle" />
              <div className="h-24 rounded-xl bg-subtle" />
              <div className="h-24 rounded-xl bg-subtle" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InterviewReport() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, report: null, error: "" });

  const requestKey = `${id}:${reloadKey}`;
  const loading = Boolean(id) && result.key !== requestKey;
  const report = result.key === requestKey ? result.report : null;

  let errorMsg = "";
  if (!id) {
    errorMsg = "Invalid report link.";
  } else if (result.key === requestKey) {
    errorMsg =
      result.error ||
      (report ? "" : "This interview report is empty or unavailable.");
  }

  useEffect(() => {
    if (!id) return undefined;

    let ignore = false;
    const currentKey = `${id}:${reloadKey}`;

    const fetchReport = async () => {
      try {
        const response = await axios.get(
          `${ServerUrl}/api/interview/report/${id}`,
          { withCredentials: true }
        );

        if (!ignore) {
          setResult({
            key: currentKey,
            report: response.data || null,
            error: "",
          });
        }
      } catch (error) {
        console.error(error);

        if (!ignore) {
          setResult({
            key: currentKey,
            report: null,
            error: getErrorMessage(error),
          });
        }
      }
    };

    fetchReport();

    return () => {
      ignore = true;
    };
  }, [id, reloadKey]);

  return (
    <div className="min-h-screen bg-app px-4 py-8 text-fg sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {loading ? (
          <ReportSkeleton />
        ) : errorMsg ? (
          <div className="flex min-h-[60vh] items-center justify-center">
            <div
              role="alert"
              className="w-full max-w-lg rounded-2xl border border-line bg-surface p-8 text-center"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-error-soft text-error">
                <FaExclamationTriangle aria-hidden="true" />
              </div>

              <h1 className="text-2xl font-semibold text-fg">
                Unable to load report
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-muted">
                {errorMsg}
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/history")}
                  className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-fg transition-colors hover:bg-primary-hover"
                >
                  Back to history
                </button>

                {id && (
                  <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    className="rounded-xl border border-line bg-surface px-6 py-3 text-sm font-semibold text-fg transition-colors hover:bg-subtle"
                  >
                    Try again
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <Step3Report report={report} />
        )}
      </div>
    </div>
  );
}

export default InterviewReport;