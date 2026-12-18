// Central runtime configuration for the client.
const rawServerUrl = import.meta.env.VITE_SERVER_URL || "http://localhost:8000";

if (import.meta.env.PROD && !import.meta.env.VITE_SERVER_URL) {
  console.error(
    "VITE_SERVER_URL is not set. API requests will go to http://localhost:8000."
  );
}

export const ServerUrl = rawServerUrl.replace(/\/+$/, "");