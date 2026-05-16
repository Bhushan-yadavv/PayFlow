"use client";
import { useCallback } from "react";
import Link from "next/link";
import Layout from "../components/Layout";
import { useApi } from "../hooks/useApi";
import { api } from "../services/api";
import { formatCurrency } from "../utils/formatters";
import { AlertCircle, IndianRupee, Wallet, ArrowRight } from "lucide-react";

export default function Dashboard() {
  const fetcher = useCallback(() => api.getDashboard(), []);
  const { data: dashboard, loading, error } = useApi(fetcher);

  if (loading) {
    return (
      <Layout>
        <div className="p-6 max-w-6xl mx-auto space-y-6">
          <div className="h-8 bg-slate-200 animate-pulse rounded w-48" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-slate-200 animate-pulse rounded-xl" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (!dashboard) {
    return (
      <Layout>
        <div className="p-6 max-w-6xl mx-auto">
          <div className="border border-red-200 bg-red-50 text-red-700 rounded-lg p-4">
            <p className="text-sm font-semibold">Failed to load dashboard.</p>
            {error && <p className="text-sm mt-1">{error}</p>}
          </div>
        </div>
      </Layout>
    );
  }

  const topAttention = dashboard.needsAttention.slice(0, 5);

  return (
    <Layout>
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Today</h1>
            <p className="text-sm text-slate-500 mt-1">See what needs a follow-up, then move on.</p>
          </div>
          <Link
            href="/invoices/new"
            className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors"
          >
            Create Invoice
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SummaryCard
            label="Payment left"
            value={formatCurrency(dashboard.summary.totalUnpaidAmount)}
            icon={<IndianRupee className="w-4 h-4 text-slate-400" />}
          />
          <SummaryCard
            label="Received"
            value={formatCurrency(dashboard.summary.totalPaidAmount)}
            icon={<Wallet className="w-4 h-4 text-slate-400" />}
          />
          <Link href="/collections" className="block">
            <div className="bg-white border border-rose-100 rounded-lg p-4 hover:border-rose-200 transition-colors h-full">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-slate-500">Need follow-up</p>
                <AlertCircle className="w-4 h-4 text-rose-500" />
              </div>
              <p className="text-2xl font-semibold text-slate-900">{dashboard.summary.overdueCount}</p>
            </div>
          </Link>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-medium text-slate-900">Next follow-ups</h2>
              <p className="text-xs text-slate-500 mt-0.5">Oldest unpaid invoices appear first.</p>
            </div>
            <Link href="/collections" className="flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-800">
              Open list <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
              {topAttention.length === 0 ? (
                <div className="p-10 text-center">
                  <Wallet className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-700">Nothing needs follow-up right now.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {topAttention.map((invoice) => (
                    <Link key={invoice.id} href={`/invoices/${invoice.id}`} className="px-4 py-3 flex items-center justify-between gap-4 hover:bg-slate-50">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{invoice.customerName}</p>
                        <p className="text-xs text-slate-500 mt-0.5">#{invoice.invoiceNumber}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold text-slate-900">{formatCurrency(invoice.remainingBalance)}</p>
                        {(invoice.daysOverdue ?? 0) > 0 && (
                          <p className="text-xs text-rose-600 mt-0.5">{invoice.daysOverdue} days late</p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
        </div>
      </div>
    </Layout>
  );
}

function SummaryCard({ label, value, icon }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        {icon}
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}
