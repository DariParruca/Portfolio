export type NotificationStatus = "pending" | "sent" | "failed";

export type FeedbackRow = {
  id: string;
  name: string;
  email: string | null;
  rating: number;
  message: string;
  createdAt: string;
  notificationStatus?: NotificationStatus;
  lastNotificationError?: string | null;
};

export type FeedbackSubmission = {
  submissionId: string;
  turnstileToken: string;
  name: string;
  email?: string;
  rating: number;
  message: string;
  company?: string;
  dwellMs?: number;
};

export type FeedbackSubmissionResult = {
  ok: true;
  saved: true;
  id: string;
  notificationStatus: NotificationStatus;
};

export type FeedbackAdminResult = {
  feedback: FeedbackRow[];
  cvDownloads: number;
  notificationsConfigured: boolean;
  notificationCounts: Record<NotificationStatus, number>;
};

export class ApiError extends Error {
  constructor(message: string, public readonly status: number, public readonly code?: string) {
    super(message);
    this.name = "ApiError";
  }
}

const REQUEST_TIMEOUT_MS = 15_000;
const notificationStatuses: NotificationStatus[] = ["pending", "sent", "failed"];
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
const isNotificationStatus = (value: unknown): value is NotificationStatus =>
  typeof value === "string" && notificationStatuses.includes(value as NotificationStatus);

function apiBaseUrl(): string {
  const configured = (import.meta.env.VITE_API_URL as string | undefined)?.trim() ?? "";
  if (!configured) return ""; // Cloudflare serves /api on the portfolio's own origin.

  let url: URL;
  try { url = new URL(configured); }
  catch { throw new ApiError("The feedback service is not configured. Please try again later.", 503, "API_CONFIGURATION"); }

  const hostname = url.hostname.toLowerCase();
  const isLocal = hostname === "localhost" || hostname.endsWith(".localhost") ||
    /^127\./.test(hostname) || ["0.0.0.0", "[::1]", "[::]"].includes(hostname);
  const invalid = !["http:", "https:"].includes(url.protocol) || !!url.username || !!url.password || !!url.search || !!url.hash;
  if (invalid || (import.meta.env.PROD && (url.protocol !== "https:" || isLocal))) {
    throw new ApiError("The feedback service is not configured. Please try again later.", 503, "API_CONFIGURATION");
  }
  return url.href.replace(/\/+$/, "");
}

function accessSignInRequired(status = 401): ApiError {
  return new ApiError("Sign in with Cloudflare Access, then return to Owner access and enter your private key.", status, "ACCESS_SIGN_IN_REQUIRED");
}

function responseError(status: number, body?: unknown, ownerRequest = false): ApiError {
  const verificationMessages: Record<string, string> = {
    VERIFICATION_REQUIRED: "Please complete the security verification before sending your message.",
    VERIFICATION_FAILED: "Security verification expired or could not be confirmed. Please complete a new check and try again.",
    VERIFICATION_UNAVAILABLE: "Security verification is temporarily unavailable. Please try again later.",
  };
  const code = isRecord(body) && typeof body.code === "string" ? body.code : undefined;
  if (ownerRequest) {
    const legacyWrongKey = isRecord(body) && body.ok === false && body.message === "Unauthorized" && code === undefined;
    if (status === 401 && (code === "OWNER_KEY_INVALID" || legacyWrongKey)) {
      return new ApiError("The private owner key is incorrect.", 401, "OWNER_KEY_INVALID");
    }
    if (status === 401 || (status === 403 && code === "ACCESS_SIGN_IN_REQUIRED")) {
      return accessSignInRequired(status);
    }
  }
  if (code && Object.prototype.hasOwnProperty.call(verificationMessages, code)) {
    return new ApiError(verificationMessages[code], status, code);
  }
  const messages: Record<number, string> = {
    400: "Please check your name, email, rating, and message, then try again.",
    401: "The access key is incorrect.",
    403: "You do not have permission to access this information.",
    404: "The feedback service could not be reached. Please try again later.",
    409: "This retry differs from your earlier submission. Restore the original message, or reload the page to start a new submission.",
    413: "Your message is too long. Please shorten it and try again.",
    429: "Too many requests. Please wait a moment and try again.",
  };
  return new ApiError(messages[status] ?? (status >= 500
    ? "The feedback service is temporarily unavailable. Please try again later."
    : "The request could not be completed. Please try again."), status);
}

async function requestJson(path: string, options: RequestInit = {}, ownerRequest = false): Promise<unknown> {
  const baseUrl = apiBaseUrl();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  try {
    const response = await fetch(`${baseUrl}${path}`, { ...options, headers, signal: controller.signal });
    if (ownerRequest && (response.type === "opaqueredirect" || (response.status >= 300 && response.status < 400))) {
      // Do not follow an Access login redirect with a private-key POST body.
      throw accessSignInRequired();
    }
    const contentType = response.headers.get("Content-Type") ?? "";
    if (!response.ok) {
      let problem: unknown;
      if (/\bapplication\/(?:[\w.+-]+\+)?json\b/i.test(contentType)) {
        try { problem = await response.json(); }
        catch {
          if (controller.signal.aborted) throw new ApiError("The request took too long. Please try again.", 408, "TIMEOUT");
        }
      }
      // Only known machine codes affect public wording; never display server HTML or raw messages.
      throw responseError(response.status, problem, ownerRequest);
    }
    if (!/\bapplication\/(?:[\w.+-]+\+)?json\b/i.test(contentType)) {
      throw new ApiError("The feedback service returned an unexpected response. Please try again later.", 502, "INVALID_RESPONSE");
    }
    try { return await response.json(); }
    catch {
      if (controller.signal.aborted) throw new ApiError("The request took too long. Please try again.", 408, "TIMEOUT");
      throw new ApiError("The feedback service returned an unexpected response. Please try again later.", 502, "INVALID_RESPONSE");
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (controller.signal.aborted) throw new ApiError("The request took too long. Please try again.", 408, "TIMEOUT");
    throw new ApiError("Could not connect to the feedback service. Check your connection and try again.", 0, "NETWORK");
  } finally {
    clearTimeout(timeout);
  }
}

function invalidResponse(): never {
  throw new ApiError("The feedback service returned an unexpected response. Please try again later.", 502, "INVALID_RESPONSE");
}

export async function submitFeedback({ data }: { data: FeedbackSubmission }): Promise<FeedbackSubmissionResult> {
  const result = await requestJson("/api/feedback", {
    method: "POST",
    body: JSON.stringify({ ...data, email: data.email?.trim() || null, company: data.company ?? "" }),
  });
  if (!isRecord(result) || result.ok !== true || result.saved !== true || typeof result.id !== "string" ||
    !result.id.trim() || !isNotificationStatus(result.notificationStatus)) invalidResponse();
  return result as FeedbackSubmissionResult;
}

export async function getFeedbackAdmin({ data }: { data: { key: string } }): Promise<FeedbackAdminResult> {
  const result = await requestJson("/api/feedback/admin", {
    method: "POST",
    credentials: "same-origin",
    redirect: "manual",
    headers: { "X-Requested-With": "XMLHttpRequest" },
    body: JSON.stringify({ key: data.key }),
  }, true);
  if (!isRecord(result) || !Array.isArray(result.feedback) || !isCount(result.cvDownloads) ||
    typeof result.notificationsConfigured !== "boolean" || !isRecord(result.notificationCounts)) invalidResponse();
  const counts = result.notificationCounts;
  if (!notificationStatuses.every(status => isCount(counts[status]))) invalidResponse();
  for (const row of result.feedback) {
    if (!isRecord(row) || typeof row.id !== "string" || typeof row.name !== "string" ||
      !(row.email === null || typeof row.email === "string") || typeof row.rating !== "number" ||
      !Number.isInteger(row.rating) || row.rating < 1 || row.rating > 5 || typeof row.message !== "string" ||
      typeof row.createdAt !== "string" || (row.notificationStatus !== undefined && !isNotificationStatus(row.notificationStatus)) ||
      (row.lastNotificationError !== undefined && row.lastNotificationError !== null && typeof row.lastNotificationError !== "string")) invalidResponse();
  }
  return result as FeedbackAdminResult;
}

function parseCount(result: unknown): { count: number } {
  if (!isRecord(result) || !isCount(result.count)) invalidResponse();
  return { count: result.count };
}

export async function trackCvDownload({ data }: { data: { userAgent?: string; referrer?: string } }): Promise<{ count: number }> {
  return parseCount(await requestJson("/api/cv-download", { method: "POST", body: JSON.stringify(data) }));
}

export async function getCvDownloadCount(): Promise<{ count: number }> {
  return parseCount(await requestJson("/api/cv-download/count"));
}
