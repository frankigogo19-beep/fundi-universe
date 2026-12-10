"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabaseClient";

export default function VerificationPage() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [updatingId, setUpdatingId] = useState(null);

  async function fetchProfessionals() {
    setLoading(true);
    try {
      let query = supabase
        .from("professional_profiles")
        .select(
          "id, full_name, professional_name, business_name, email, phone, professional_category, professional_title, country, city, area, is_verified, verification_status, national_id, national_id_type, national_id_document_url, created_at"
        )
        .order("created_at", { ascending: false });

      if (filter === "pending") {
        query = query.eq("is_verified", false);
      } else if (filter === "verified") {
        query = query.eq("is_verified", true);
      }

      const { data, error } = await query;
      if (error) throw error;
      setProfiles(data || []);
    } catch (err) {
      console.error("Error loading verification list:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProfessionals();
  }, [filter]);

  async function handleVerification(id, approve) {
    if (updatingId) return;
    setUpdatingId(id);

    try {
      const { error } = await supabase
        .from("professional_profiles")
        .update({
          is_verified: approve,
          verification_status: approve ? "verified" : "rejected",
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (error) throw error;
      await fetchProfessionals();
    } catch (err) {
      console.error("Verification update failed:", err);
      alert("Imeshindikana kusasisha status: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Filter */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Professional Verification
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review identification documents and approve registered professionals.
          </p>
        </div>

        <div className="flex gap-2 rounded-xl border border-slate-200 bg-white p-1">
          {[
            { key: "pending", label: "Pending" },
            { key: "verified", label: "Verified" },
            { key: "all", label: "All" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                filter === tab.key
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading professionals...
          </div>
        ) : profiles.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-bold text-slate-800">
              No professionals found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              No records match the selected filter ({filter}).
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Professional</th>
                  <th className="px-6 py-4">Category & Location</th>
                  <th className="px-6 py-4">ID / Document</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {profiles.map((prof) => {
                  const displayName =
                    prof.full_name ||
                    prof.professional_name ||
                    prof.business_name ||
                    "Unnamed Fundi";

                  return (
                    <tr key={prof.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-900">{displayName}</p>
                        <p className="text-xs text-slate-500">
                          {prof.email || "No email"} • {prof.phone || "No phone"}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {prof.professional_category ||
                            prof.professional_title ||
                            "General"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {[prof.area, prof.city, prof.country]
                            .filter(Boolean)
                            .join(", ") || "Location not set"}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-xs font-semibold text-slate-700">
                          {prof.national_id_type || "ID"}:{" "}
                          {prof.national_id || "Not provided"}
                        </p>
                        {prof.national_id_document_url ? (
                          <a
                            href={prof.national_id_document_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-block text-xs font-bold text-blue-600 hover:underline"
                          >
                            View Document ↗
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">
                            No document uploaded
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {prof.is_verified ? (
                          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                            Verified
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 capitalize">
                            {prof.verification_status || "Pending"}
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex gap-2">
                          {!prof.is_verified && (
                            <button
                              type="button"
                              disabled={updatingId === prof.id}
                              onClick={() => handleVerification(prof.id, true)}
                              className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-50"
                            >
                              {updatingId === prof.id ? "..." : "Approve"}
                            </button>
                          )}

                          {prof.verification_status !== "rejected" && (
                            <button
                              type="button"
                              disabled={updatingId === prof.id}
                              onClick={() => handleVerification(prof.id, false)}
                              className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          )}
                        </div>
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
