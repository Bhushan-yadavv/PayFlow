const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is required. Set it to your deployed backend URL.");
}

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getDashboard: () => request("/dashboard"),

  listInvoices: (params = {}) => {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));
    const qs = new URLSearchParams(clean).toString();
    return request(`/invoices${qs ? `?${qs}` : ""}`);
  },

  getInvoice: (id) => request(`/invoices/${id}`),

  createInvoice: (data) =>
    request("/invoices", { method: "POST", body: JSON.stringify(data) }),

  updateInvoice: (id, data) =>
    request(`/invoices/${id}`, { method: "PATCH", body: JSON.stringify(data) }),

  deleteInvoice: (id) =>
    request(`/invoices/${id}`, { method: "DELETE" }),

  markInvoicePaid: (id) =>
    request(`/invoices/${id}/mark-paid`, { method: "PATCH" }),

  addPartialPayment: (id, amount) =>
    request(`/invoices/${id}/partial-payment`, {
      method: "POST",
      body: JSON.stringify({ amount }),
    }),

  sendReminder: (id, templateType) =>
    request(`/invoices/${id}/reminders`, {
      method: "POST",
      body: JSON.stringify({ templateType }),
    }),

  listReminders: (id) => request(`/invoices/${id}/reminders`),
  listActivities: (id) => request(`/invoices/${id}/activities`),
  listPromises: (id) => request(`/invoices/${id}/promises`),

  createPromise: (id, data) =>
    request(`/invoices/${id}/promises`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updatePromise: (id, promiseId, data) =>
    request(`/invoices/${id}/promises/${promiseId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};
