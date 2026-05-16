"use client";
import { useState, useCallback } from "react";
import Link from "next/link";
import Layout from "../../components/Layout";
import StatusBadge from "../../components/StatusBadge";
import { useApi, useMutation } from "../../hooks/useApi";
import { api } from "../../services/api";
import { formatCurrency } from "../../utils/formatters";
import { Search, CheckCircle2, MessageSquare, ArrowRight } from "lucide-react";

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function InvoicesList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("due_date_asc");
  const [reminderMenu, setReminderMenu] = useState(null);

  const fetcher = useCallback(
    () => api.listInvoices({ search: search || undefined, status: status !== "all" ? status : undefined, sort }),
    [search, status, sort]
  );
  const { data: invoices, loading, refetch } = useApi(fetcher, [search, status, sort]);

  const { mutate: markPaid } = useMutation(useCallback((id) => api.markInvoicePaid(id), []));
  const { mutate: sendReminder } = useMutation(
    useCallback(({ id, template }) => api.sendReminder(id, template), [])
  );

  function handleMarkPaid(id) {
    markPaid(id, { onSuccess: refetch });
  }

  function handleSendReminder(id, template) {
    sendReminder({ id, template }, { onSuccess: () => { refetch(); setReminderMenu(null); } });
  }

  return (
    <Layout>
      <div className="flex flex-col h-full">
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-semibold text-slate-900">Invoices</h1>
              <Link href="/invoices/new" className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors">
                New Invoice
              </Link>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                  placeholder="Search by id, customer, number, email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white">
                <option value="all">All</option>
                <option value="pending">Upcoming</option>
                <option value="overdue">Needs follow-up</option>
                <option value="partially_paid">Part-paid</option>
                <option value="paid">Paid</option>
              </select>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white">
                <option value="due_date_asc">Nearest Due</option>
                <option value="due_date_desc">Furthest Due</option>
                <option value="amount_desc">Largest Amount</option>
                <option value="most_overdue">Needs attention</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-6 py-4">
          <div className="max-w-5xl mx-auto">
            {loading ? (
              <div className="space-y-2">
                {[...Array(6)].map((_, i) => <div key={i} className="h-14 bg-slate-200 animate-pulse rounded-lg" />)}
              </div>
            ) : !invoices || invoices.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-sm text-slate-500">No invoices found.</p>
                <Link href="/invoices/new" className="mt-4 inline-block px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-700">
                  Create your first invoice
                </Link>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Invoice</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider hidden md:table-cell">Due</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                      <th className="text-right px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Balance</th>
                      <th className="text-right px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoices.map((invoice) => (
                      <tr key={invoice.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <Link href={`/invoices/${invoice.id}`} className="font-medium hover:underline text-slate-900">
                            {invoice.customerName}
                          </Link>
                          <p className="text-xs text-slate-400 truncate max-w-[220px]">#{invoice.invoiceNumber} · {invoice.customerEmail}</p>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <p className="text-slate-900">{formatDate(invoice.dueDate)}</p>
                          {(invoice.daysOverdue ?? 0) > 0 && (
                            <p className="text-xs text-rose-600 font-medium">{invoice.daysOverdue} days late</p>
                          )}
                        </td>
                        <td className="px-4 py-3"><StatusBadge status={invoice.status} /></td>
                        <td className="px-4 py-3 text-right font-semibold">{formatCurrency(invoice.remainingBalance)}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {invoice.status !== "paid" && (
                              <>
                                <div className="relative">
                                  <button
                                    onClick={() => setReminderMenu(reminderMenu === invoice.id ? null : invoice.id)}
                                    className="p-1.5 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                    title="Send reminder"
                                  >
                                    <MessageSquare className="w-4 h-4" />
                                  </button>
                                  {reminderMenu === invoice.id && (
                                    <div className="absolute right-0 top-8 z-20 bg-white border border-slate-200 rounded-lg shadow-lg w-40 py-1">
                                      {["friendly", "overdue", "final"].map((t) => (
                                        <button
                                          key={t}
                                          onClick={() => handleSendReminder(invoice.id, t)}
                                          className="w-full text-left px-3 py-1.5 text-sm hover:bg-slate-50 capitalize"
                                        >
                                          {t === "final" ? "Final" : t === "overdue" ? "Follow-up" : "Gentle nudge"}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                                <button
                                  onClick={() => handleMarkPaid(invoice.id)}
                                  className="p-1.5 rounded text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                                  title="Mark as paid"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            <Link href={`/invoices/${invoice.id}`} className="p-1.5 rounded text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors">
                              <ArrowRight className="w-4 h-4" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
