/**
 * AML-Guard AI — Centralized API Service
 * All backend calls go through here. Token is injected automatically.
 */

const BASE_URL = "http://localhost:8000";

function getToken(): string | null {
  return localStorage.getItem("token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ access_token: string; user: any }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string) =>
    request<{ access_token: string; user: any }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  me: () => request<any>("/api/auth/me"),

  // Dashboard
  dashboardStats: () => request<any>("/api/dashboard/stats"),

  // Analysis
  analyzeTransaction: (data: {
    sender_upi: string;
    receiver_upi: string;
    amount: number;
    timestamp?: string;
  }) =>
    request<any>("/api/analyze/", { method: "POST", body: JSON.stringify(data) }),

  // UPI Search
  searchUPI: (upiId: string) =>
    request<any>(`/api/search/upi/${encodeURIComponent(upiId)}`),

  // Admin
  listRules: () => request<any>("/api/admin/rules"),
  addRule: (data: { description: string; source: string; category: string }) =>
    request<any>("/api/admin/rules", { method: "POST", body: JSON.stringify(data) }),
  deleteRule: (ruleId: string) =>
    request<any>(`/api/admin/rules/${ruleId}`, { method: "DELETE" }),
  listLogins: () => request<any>("/api/admin/logins"),

  // Feedback
  submitFeedback: (data: {
    transaction_id: string;
    is_true_positive: boolean;
    comments?: string;
  }) =>
    request<any>("/api/feedback/", { method: "POST", body: JSON.stringify(data) }),
  feedbackStats: () => request<any>("/api/feedback/stats"),

  // Feeds
  news: () => request<any>("/api/feeds/news"),
  alerts: () => request<any>("/api/feeds/alerts"),
  addAlert: (data: { severity: string; type: string; message: string }) =>
    request<any>("/api/feeds/alerts", { method: "POST", body: JSON.stringify(data) }),
  addNews: (data: { title: string; source: string; summary: string; url?: string }) =>
    request<any>("/api/feeds/news", { method: "POST", body: JSON.stringify(data) }),
  getAwareness: () => request<any>("/api/feeds/awareness"),
  addAwareness: (data: { title: string; source: string; description: string; tags: string }) =>
    request<any>("/api/feeds/awareness", { method: "POST", body: JSON.stringify(data) }),

  // Data upload
  uploadTransactions: (file: File) => {
    const token = getToken();
    const form = new FormData();
    form.append("file", file);
    return fetch(`${BASE_URL}/api/input/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    }).then((r) => r.json());
  },
};
