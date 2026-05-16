"use client";
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Layout from "../../../components/Layout";
import { useMutation } from "../../../hooks/useApi";
import { api } from "../../../services/api";
import { ArrowLeft, Receipt } from "lucide-react";

function generateInvoiceNumber() {
  return `INV-${Math.floor(Math.random() * 10000).toString().padStart(4, "0")}`;
}

function thirtyDaysFromNow() {
  return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
}

export default function NewInvoice() {
  const router = useRouter();
  const [form, setForm] = useState({
    invoiceNumber: generateInvoiceNumber(),
    customerName: "",
    customerEmail: "",
    amount: "",
    dueDate: thirtyDaysFromNow(),
    notes: "",
  });
  const [errors, setErrors] = useState({});

  const { mutate: createInvoice, loading } = useMutation(
    useCallback((data) => api.createInvoice(data), [])
  );

  function validate() {
    const e = {};
    if (!form.invoiceNumber) e.invoiceNumber = "Required";
    if (!form.customerName) e.customerName = "Required";
    if (!form.customerEmail || !/\S+@\S+\.\S+/.test(form.customerEmail)) e.customerEmail = "Valid email required";
    if (!form.amount || parseFloat(form.amount) <= 0) e.amount = "Must be greater than 0";
    if (!form.dueDate) e.dueDate = "Required";
    return e;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    createInvoice(
      { ...form, amount: parseFloat(form.amount) },
      { onSuccess: (inv) => router.push(`/invoices/${inv.id}`) }
    );
  }

  return (
    <Layout>
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/invoices" className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">New invoice</h1>
            <p className="text-sm text-slate-500">Add the basics. You can follow up later.</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
            <Receipt className="w-5 h-5 text-slate-500" />
            <h2 className="font-medium text-slate-900">Invoice details</h2>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Invoice Number" error={errors.invoiceNumber}>
                <input name="invoiceNumber" value={form.invoiceNumber} onChange={handleChange} placeholder="INV-0001" className={inputClass(errors.invoiceNumber)} />
              </Field>
              <Field label="Due Date" error={errors.dueDate}>
                <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} className={inputClass(errors.dueDate)} />
              </Field>
              <Field label="Customer Name" error={errors.customerName}>
                <input name="customerName" value={form.customerName} onChange={handleChange} placeholder="Acme Corp" className={inputClass(errors.customerName)} />
              </Field>
              <Field label="Customer Email" error={errors.customerEmail}>
                <input type="email" name="customerEmail" value={form.customerEmail} onChange={handleChange} placeholder="billing@acme.com" className={inputClass(errors.customerEmail)} />
              </Field>
              <Field label="Invoice amount" error={errors.amount} className="sm:col-span-2">
                <input type="number" name="amount" value={form.amount} onChange={handleChange} step="0.01" min="0.01" placeholder="0.00" className={inputClass(errors.amount)} />
              </Field>
              <Field label="Notes (Optional)" className="sm:col-span-2">
                <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} placeholder="Any internal notes..." className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none" />
              </Field>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Link href="/invoices" className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50">
                Cancel
              </Link>
              <button type="submit" disabled={loading} className="px-4 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors">
                {loading ? "Creating..." : "Create Invoice"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

function inputClass(error) {
  return `w-full px-3 py-2 border ${error ? "border-red-400" : "border-slate-200"} rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900`;
}

function Field({ label, error, children, className = "" }) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
