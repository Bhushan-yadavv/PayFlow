"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAME } from "../config/app";
import { LayoutDashboard, FileText, ClipboardList, Receipt } from "lucide-react";

const navItems = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/collections", label: "Follow-ups", icon: ClipboardList },
  { href: "/invoices", label: "Invoices", icon: FileText },
];

export default function Layout({ children }) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-full bg-[#f6f7f9] overflow-hidden">
      <aside className="w-56 border-r border-slate-200 bg-white flex flex-col shrink-0">
        <div className="h-16 flex items-center px-5 border-b border-slate-100 gap-2">
          <div className="w-8 h-8 rounded-md bg-emerald-600 flex items-center justify-center">
            <Receipt className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-lg text-slate-900">{APP_NAME}</span>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
}
