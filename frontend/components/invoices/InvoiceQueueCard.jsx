"use client";
import Link from "next/link";
import StatusBadge from "../StatusBadge";
import { formatCurrency } from "../../utils/formatters";
import { CheckCircle2, Mail, ArrowRight } from "lucide-react";

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function InvoiceQueueCard({ invoice, onMarkPaid, onSendReminder }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <StatusBadge status={invoice.status} />
            {(invoice.daysOverdue ?? 0) > 0 && (
              <span className="text-xs text-rose-600 font-medium">{invoice.daysOverdue} days late</span>
            )}
          </div>
          <Link href={`/invoices/${invoice.id}`} className="font-semibold text-slate-900 hover:underline">
            {invoice.customerName}
          </Link>
          <p className="text-sm text-slate-500 truncate">{invoice.customerEmail}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
            <span>#{invoice.invoiceNumber}</span>
            <span>Due {formatDate(invoice.dueDate)}</span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-lg font-bold text-slate-900">{formatCurrency(invoice.remainingBalance)}</p>
          <p className="text-xs text-slate-400 mt-0.5">{invoice.nextAction}</p>
        </div>
      </div>
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
        <p className="text-xs text-slate-500">{invoice.reminderCount} email{invoice.reminderCount !== 1 ? "s" : ""} sent</p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onSendReminder(invoice.id, "friendly")}
            title="Send reminder"
            className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Mail className="w-4 h-4" />
          </button>
          <button
            onClick={() => onMarkPaid(invoice.id)}
            title="Mark as paid"
            className="p-1.5 rounded-md text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
          </button>
          <Link href={`/invoices/${invoice.id}`} className="p-1.5 rounded-md text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors">
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
