const statusConfig = {
  paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100" },
  pending: { label: "Upcoming", className: "bg-slate-50 text-slate-600 ring-1 ring-slate-200" },
  overdue: { label: "Needs follow-up", className: "bg-rose-50 text-rose-700 ring-1 ring-rose-100" },
  partially_paid: { label: "Part-paid", className: "bg-amber-50 text-amber-700 ring-1 ring-amber-100" },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] ?? { label: status, className: "bg-slate-100 text-slate-600" };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  );
}
