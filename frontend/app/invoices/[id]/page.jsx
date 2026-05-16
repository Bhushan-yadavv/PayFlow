"use client";
import { useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Layout from "../../../components/Layout";
import StatusBadge from "../../../components/StatusBadge";
import ActionBadge from "../../../components/ActionBadge";
import SendReminderModal from "../../../components/invoices/SendReminderModal";
import PartialPaymentModal from "../../../components/invoices/PartialPaymentModal";
import AddPromiseModal from "../../../components/invoices/AddPromiseModal";
import { useApi, useMutation } from "../../../hooks/useApi";
import { api } from "../../../services/api";
import { formatCurrency } from "../../../utils/formatters";
import {
  ArrowLeft, IndianRupee, CalendarClock, History,
  Trash2, CheckCircle2, Mail, AlertCircle,
} from "lucide-react";

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function formatDateTime(d) {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export default function InvoiceDetail() {
  const { id } = useParams();
  const invoiceId = parseInt(id, 10);
  const router = useRouter();

  const fetcher = useCallback(() => api.getInvoice(invoiceId), [invoiceId]);
  const { data: detail, loading, refetch } = useApi(fetcher, [invoiceId]);

  const { mutate: markPaid, loading: markingPaid } = useMutation(
    useCallback(() => api.markInvoicePaid(invoiceId), [invoiceId])
  );
  const { mutate: deleteInvoice, loading: deleting } = useMutation(
    useCallback(() => api.deleteInvoice(invoiceId), [invoiceId])
  );

  function handleMarkPaid() {
    markPaid(undefined, { onSuccess: refetch });
  }

  function handleDelete() {
    if (confirm("Delete this invoice? This cannot be undone.")) {
      deleteInvoice(undefined, { onSuccess: () => router.push("/invoices") });
    }
  }

  if (loading || !detail) {
    return (
      <Layout>
        <div className="p-6 max-w-5xl mx-auto space-y-4">
          <div className="h-10 bg-slate-200 animate-pulse rounded w-32" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <div className="h-56 bg-slate-200 animate-pulse rounded-xl" />
              <div className="h-80 bg-slate-200 animate-pulse rounded-xl" />
            </div>
            <div className="space-y-4">
              <div className="h-48 bg-slate-200 animate-pulse rounded-xl" />
              <div className="h-48 bg-slate-200 animate-pulse rounded-xl" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const { invoice, customerContext, activities, promises } = detail;
  const receivedPercent = invoice.amount > 0
    ? Math.min(100, Math.round((invoice.amountPaid / invoice.amount) * 100))
    : 0;
  const story = buildInvoiceStory(invoice, activities, promises);

  return (
    <Layout>
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <Link href="/invoices" className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-semibold text-slate-900">Invoice #{invoice.invoiceNumber}</h1>
                <StatusBadge status={invoice.status} />
              </div>
              <p className="text-sm text-slate-500 mt-0.5">{invoice.customerName} · {invoice.customerEmail}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {invoice.status !== "paid" && (
              <>
                <PartialPaymentModal invoiceId={invoiceId} remainingBalance={invoice.remainingBalance} onSuccess={refetch} />
                <button onClick={handleMarkPaid} disabled={markingPaid} className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors">
                  <CheckCircle2 className="w-4 h-4" /> Mark Paid
                </button>
                <SendReminderModal invoiceId={invoiceId} onSuccess={refetch} />
              </>
            )}
            <button onClick={handleDelete} disabled={deleting} className="p-2 rounded-lg text-red-400 border border-red-200 hover:bg-red-50 transition-colors" title="Delete invoice">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="mb-6 pb-6 border-b border-slate-100">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Payment progress</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <MoneyTile label="Invoice amount" value={formatCurrency(invoice.amount)} />
                  <MoneyTile label="Received" value={formatCurrency(invoice.amountPaid)} tone="good" />
                  <MoneyTile label="Payment left" value={formatCurrency(invoice.remainingBalance)} tone={invoice.remainingBalance > 0 ? "warn" : "good"} />
                </div>
                <div className="mt-4">
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${receivedPercent}%` }} />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Due {formatDate(invoice.dueDate)}
                    {(invoice.daysOverdue ?? 0) > 0 ? ` · ${invoice.daysOverdue} days late` : ""}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Next step</p>
                  <ActionBadge action={invoice.nextAction} />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Notes</p>
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">
                    {invoice.notes || <span className="text-slate-400 italic">No notes provided</span>}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-5">
                <History className="w-5 h-5 text-slate-400" />
                <h2 className="font-medium text-slate-900">Invoice story</h2>
              </div>
              <div className="space-y-4">
                  {story.map((item) => {
                    const { Icon, iconBg } = activityStyle(item.type);
                    return (
                      <div key={item.id} className="flex gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${iconBg}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0 pb-4 border-b border-slate-100 last:border-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-medium text-slate-900">{item.title}</p>
                            <time className="text-xs text-slate-400 shrink-0">{item.date}</time>
                          </div>
                          <p className="text-sm text-slate-500 mt-0.5">{item.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Customer Context */}
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-4">Customer</p>
              <div className="space-y-3">
                <ContextRow label="Other open invoices" value={String(customerContext.totalUnpaidInvoices)} />
                <ContextRow label="Other open balance" value={formatCurrency(customerContext.totalUnpaidAmount)} />
                <ContextRow label="Emails sent" value={String(customerContext.remindersSentCount)} />
                {customerContext.lastReminderAt && (
                  <ContextRow label="Last Reminder" value={formatDate(customerContext.lastReminderAt)} />
                )}
              </div>
            </div>

            {/* Promises */}
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Payment promise</p>
                <AddPromiseModal invoiceId={invoiceId} onSuccess={refetch} />
              </div>
              {promises.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4">No promises recorded.</p>
              ) : (
                <div className="space-y-3">
                  {promises.map((promise) => (
                    <div key={promise.id} className="p-3 border border-slate-100 rounded-lg bg-slate-50">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-slate-900">{formatDate(promise.promisedDate)}</span>
                        <PromiseStatusBadge status={promise.status} />
                      </div>
                      {promise.note && <p className="text-xs text-slate-500">{promise.note}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function activityStyle(type) {
  const styles = {
    invoice_created: { Icon: IndianRupee, iconBg: "bg-slate-100 text-slate-500" },
    reminder_sent: { Icon: Mail, iconBg: "bg-blue-100 text-blue-600" },
    marked_paid: { Icon: CheckCircle2, iconBg: "bg-emerald-100 text-emerald-600" },
    partial_payment: { Icon: CheckCircle2, iconBg: "bg-emerald-100 text-emerald-600" },
    reminder_failed: { Icon: AlertCircle, iconBg: "bg-red-100 text-red-600" },
    promise_added: { Icon: CalendarClock, iconBg: "bg-amber-100 text-amber-600" },
  };
  return styles[type] ?? { Icon: History, iconBg: "bg-slate-100 text-slate-500" };
}

function MoneyTile({ label, value, tone = "default" }) {
  const toneClass = tone === "good"
    ? "bg-emerald-50 text-emerald-800"
    : tone === "warn"
    ? "bg-amber-50 text-amber-800"
    : "bg-slate-50 text-slate-900";

  return (
    <div className={`rounded-lg p-3 ${toneClass}`}>
      <p className="text-xs font-medium opacity-75">{label}</p>
      <p className="text-lg font-semibold mt-1">{value}</p>
    </div>
  );
}

function buildInvoiceStory(invoice, activities, promises) {
  const story = [
    {
      id: "created",
      type: "invoice_created",
      title: "Invoice generated",
      date: formatDate(invoice.createdAt),
      description: `${invoice.customerName} was billed ${formatCurrency(invoice.amount)}. Due date: ${formatDate(invoice.dueDate)}.`,
    },
  ];

  if (invoice.amountPaid > 0) {
    story.push({
      id: "received",
      type: "partial_payment",
      title: "Payment received",
      date: formatDate(invoice.updatedAt),
      description: `${formatCurrency(invoice.amountPaid)} received. ${formatCurrency(invoice.remainingBalance)} left to collect.`,
    });
  }

  if (promises.length > 0) {
    const latestPromise = promises[0];
    story.push({
      id: "promise",
      type: "promise_added",
      title: "Payment date noted",
      date: formatDate(latestPromise.promisedDate),
      description: latestPromise.note || "Customer shared a payment date.",
    });
  }

  const emailCount = activities.filter((activity) => activity.type === "reminder_sent").length;
  if (emailCount > 0) {
    story.push({
      id: "emails",
      type: "reminder_sent",
      title: "Follow-up emails sent",
      date: formatDate(activities.find((activity) => activity.type === "reminder_sent")?.createdAt),
      description: `${emailCount} follow-up email${emailCount === 1 ? "" : "s"} sent to the customer.`,
    });
  }

  story.push({
    id: "balance",
    type: invoice.remainingBalance > 0 ? "reminder_failed" : "marked_paid",
    title: invoice.remainingBalance > 0 ? "Payment left" : "Invoice settled",
    date: "Now",
    description: invoice.remainingBalance > 0
      ? `${formatCurrency(invoice.remainingBalance)} is still pending.`
      : "No amount is pending on this invoice.",
  });

  return story;
}

function ContextRow({ label, value }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-semibold text-slate-900">{value}</span>
    </div>
  );
}

function PromiseStatusBadge({ status }) {
  if (status === "kept") return <span className="text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">Kept</span>;
  if (status === "missed") return <span className="text-xs font-medium text-red-700 bg-red-100 px-2 py-0.5 rounded-full">Missed</span>;
  return <span className="text-xs font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">Pending</span>;
}
