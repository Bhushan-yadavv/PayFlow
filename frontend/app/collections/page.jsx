"use client";
import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import Layout from "../../components/Layout";
import InvoiceQueueCard from "../../components/invoices/InvoiceQueueCard";
import { useApi, useMutation } from "../../hooks/useApi";
import { api } from "../../services/api";
import { ClipboardList, Search } from "lucide-react";

export default function CollectionsQueue() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all_unpaid");
  const [sort, setSort] = useState("most_overdue");
  const [groupByCustomer, setGroupByCustomer] = useState(false);

  const fetcher = useCallback(
    () => api.listInvoices({ unpaid: "true", search: search || undefined, sort }),
    [search, sort]
  );
  const { data: invoices, loading, refetch } = useApi(fetcher, [search, sort]);

  const { mutate: markPaid } = useMutation(useCallback((id) => api.markInvoicePaid(id), []));
  const { mutate: sendReminder } = useMutation(
    useCallback(({ id, template }) => api.sendReminder(id, template), [])
  );

  function handleMarkPaid(id) {
    markPaid(id, { onSuccess: refetch });
  }

  function handleSendReminder(id, template) {
    sendReminder({ id, template }, { onSuccess: refetch });
  }

  const filteredInvoices = useMemo(() => {
    if (!invoices) return [];
    if (statusFilter === "overdue") return invoices.filter((i) => i.status === "overdue");
    if (statusFilter === "partially_paid") return invoices.filter((i) => i.status === "partially_paid");
    if (statusFilter === "pending") return invoices.filter((i) => i.status === "pending");
    return invoices;
  }, [invoices, statusFilter]);

  const groupedInvoices = useMemo(() => {
    if (!groupByCustomer) return null;
    return filteredInvoices.reduce((acc, inv) => {
      acc[inv.customerName] = [...(acc[inv.customerName] ?? []), inv];
      return acc;
    }, {});
  }, [filteredInvoices, groupByCustomer]);

  const filterCounts = {
    all_unpaid: invoices?.length,
    overdue: invoices?.filter((i) => i.status === "overdue").length,
    partially_paid: invoices?.filter((i) => i.status === "partially_paid").length,
    pending: invoices?.filter((i) => i.status === "pending").length,
  };

  return (
    <Layout>
      <div className="flex flex-col h-full">
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-5">
          <div className="max-w-4xl mx-auto space-y-4">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">Follow-ups</h1>
              <p className="text-sm text-slate-500 mt-1">A short list of customers to contact next.</p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                placeholder="Search by id, customer, number, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-2 overflow-x-auto">
                {[
                  { key: "all_unpaid", label: "All open" },
                  { key: "overdue", label: "Late" },
                  { key: "partially_paid", label: "Part-paid" },
                  { key: "pending", label: "Upcoming" },
                ].map(({ key, label }) => (
                  <FilterPill
                    key={key}
                    label={label}
                    active={statusFilter === key}
                    count={filterCounts[key]}
                    onClick={() => setStatusFilter(key)}
                  />
                ))}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={groupByCustomer}
                    onChange={(e) => setGroupByCustomer(e.target.checked)}
                    className="rounded"
                  />
                  Group by customer
                </label>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white">
                  <option value="most_overdue">Needs attention</option>
                  <option value="amount_desc">Largest Amount</option>
                  <option value="due_date_asc">Nearest Due Date</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto">
            {loading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-28 bg-slate-200 animate-pulse rounded-xl" />
                ))}
              </div>
            ) : filteredInvoices.length === 0 ? (
              <div className="text-center py-20 bg-white border border-slate-200 rounded-xl">
                <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                  <ClipboardList className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-lg font-medium text-slate-900">No follow-ups right now</h3>
                <p className="text-sm text-slate-500 mt-1 mb-6">Everything open is under control.</p>
                <Link href="/invoices/new" className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700">
                  Create Invoice
                </Link>
              </div>
            ) : groupByCustomer && groupedInvoices ? (
              <div className="space-y-8">
                {Object.entries(groupedInvoices).map(([customerName, customerInvoices]) => (
                  <div key={customerName}>
                    <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-3">
                      {customerName}
                      <span className="text-sm font-normal text-slate-500 ml-2">({customerInvoices.length})</span>
                    </h3>
                    <div className="space-y-3">
                      {customerInvoices.map((invoice) => (
                        <InvoiceQueueCard key={invoice.id} invoice={invoice} onMarkPaid={handleMarkPaid} onSendReminder={handleSendReminder} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredInvoices.map((invoice) => (
                  <InvoiceQueueCard key={invoice.id} invoice={invoice} onMarkPaid={handleMarkPaid} onSendReminder={handleSendReminder} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

function FilterPill({ label, active, onClick, count }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
        active
          ? "bg-slate-900 text-white"
          : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
      }`}
    >
      {label}
      {count !== undefined && (
        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${active ? "bg-slate-700 text-white" : "bg-slate-100 text-slate-500"}`}>
          {count}
        </span>
      )}
    </button>
  );
}
