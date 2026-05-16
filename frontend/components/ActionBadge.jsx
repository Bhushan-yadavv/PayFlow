export default function ActionBadge({ action }) {
  return (
    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-slate-50 text-slate-600 ring-1 ring-slate-200">
      {action}
    </span>
  );
}
