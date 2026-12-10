"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabaseClient";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchCustomers() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("customers")
          .select("id, full_name, email, phone, country, city, area, created_at")
          .order("created_at", { ascending: false });

        if (error) throw error;
        if (active) setCustomers(data || []);
      } catch (err) {
        console.error("Failed to fetch customers:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchCustomers();

    return () => {
      active = false;
    };
  }, []);

  const filteredCustomers = customers.filter((c) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      (c.full_name || "").toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q) ||
      (c.phone || "").toLowerCase().includes(q) ||
      (c.city || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Customers</h2>
          <p className="mt-1 text-sm text-slate-500">
            View and search registered customers across Fundi Universe.
          </p>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, phone, city..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none sm:w-72"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading customers...
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-bold text-slate-800">
              No customers found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {search
                ? "Try adjusting your search query."
                : "Registered customers will appear here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {customer.full_name || "Unnamed Customer"}
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-slate-700">
                        {customer.email || "No email"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {customer.phone || "No phone"}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-xs text-slate-600">
                      {[customer.area, customer.city, customer.country]
                        .filter(Boolean)
                        .join(", ") || "Not specified"}
                    </td>

                    <td className="px-6 py-4 text-right text-xs text-slate-500">
                      {customer.created_at
                        ? new Date(customer.created_at).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
            }
