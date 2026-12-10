"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabaseClient";

export default function AdminProfessionalsPage() {
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  async function fetchProfessionals() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("professional_profiles")
        .select(
          "id, full_name, professional_name, business_name, email, phone, professional_category, professional_title, city, area, is_verified, is_available, is_active, rating, total_reviews, created_at"
        )
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProfessionals(data || []);
    } catch (err) {
      console.error("Failed to fetch professionals:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProfessionals();
  }, []);

  async function handleToggleActive(id, nextActive) {
    if (updatingId) return;
    setUpdatingId(id);

    try {
      const { error } = await supabase
        .from("professional_profiles")
        .update({
          is_active: nextActive,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (error) throw error;
      await fetchProfessionals();
    } catch (err) {
      console.error("Failed to update active status:", err);
      alert("Imeshindikana kubadili hali ya fundi: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  const filtered = professionals.filter((p) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    const name = (
      p.full_name ||
      p.professional_name ||
      p.business_name ||
      ""
    ).toLowerCase();
    return (
      name.includes(q) ||
      (p.email || "").toLowerCase().includes(q) ||
      (p.phone || "").toLowerCase().includes(q) ||
      (p.professional_category || "").toLowerCase().includes(q) ||
      (p.city || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Professionals</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage registered fundis, verification status, ratings, and account activity.
          </p>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search fundi, category, city..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none sm:w-72"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading professionals...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-bold text-slate-800">
              No professionals found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {search
                ? "No fundi matches your search."
                : "Registered professionals will appear here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Fundi</th>
                  <th className="px-6 py-4">Category & Area</th>
                  <th className="px-6 py-4">Rating</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Account</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((prof) => {
                  const displayName =
                    prof.full_name ||
                    prof.professional_name ||
                    prof.business_name ||
                    "Unnamed Fundi";
                  const isActive = prof.is_active !== false;

                  return (
                    <tr key={prof.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-900">{displayName}</p>
                        <p className="text-xs text-slate-500">
                          {prof.phone || prof.email || "No contact"}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {prof.professional_category ||
                            prof.professional_title ||
                            "General"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {[prof.area, prof.city].filter(Boolean).join(", ") ||
                            "Not specified"}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-xs font-semibold text-slate-700">
                        ⭐ {Number(prof.rating || 0).toFixed(1)} (
                        {prof.total_reviews || 0})
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              prof.is_verified
                                ? "bg-green-50 text-green-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {prof.is_verified ? "Verified" : "Unverified"}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              isActive
                                ? "bg-blue-50 text-blue-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {isActive ? "Active" : "Suspended"}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          disabled={updatingId === prof.id}
                          onClick={() => handleToggleActive(prof.id, !isActive)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                            isActive
                              ? "border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                              : "bg-blue-600 text-white hover:bg-blue-700"
                          }`}
                        >
                          {updatingId === prof.id
                            ? "..."
                            : isActive
                            ? "Suspend"
                            : "Activate"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
