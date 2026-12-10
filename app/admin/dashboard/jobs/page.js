"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabaseClient";

const STATUS_OPTIONS = ["pending", "open", "in_progress", "completed", "cancelled"];

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);

  async function fetchJobs() {
    setLoading(true);
    try {
      let query = supabase
        .from("job_requests")
        .select(
          "id, title, category, location, city, area, budget, currency, urgency, status, created_at"
        )
        .order("created_at", { ascending: false });

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      setJobs(data || []);
    } catch (err) {
      console.error("Failed to fetch job requests:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchJobs();
  }, [statusFilter]);

  async function handleStatusChange(jobId, newStatus) {
    if (updatingId) return;
    setUpdatingId(jobId);

    try {
      const { error } = await supabase
        .from("job_requests")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", jobId);

      if (error) throw error;
      await fetchJobs();
    } catch (err) {
      console.error("Failed to update job status:", err);
      alert("Imeshindikana kubadili status: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Job Requests</h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor incoming customer requests, budgets, and progress status.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-fit rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st.replace("_", " ").toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading job requests...
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-bold text-slate-800">
              No job requests found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Job requests created by customers will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Job & Category</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Budget</th>
                  <th className="px-6 py-4">Urgency</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">
                        {job.title || "Untitled Request"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {job.category || "General"} •{" "}
                        {job.created_at
                          ? new Date(job.created_at).toLocaleDateString()
                          : ""}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-xs text-slate-600">
                      {job.location ||
                        [job.area, job.city].filter(Boolean).join(", ") ||
                        "Not specified"}
                    </td>

                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {job.budget != null
                        ? `${Number(job.budget).toLocaleString()} ${job.currency || "TZS"}`
                        : "—"}
                    </td>

                    <td className="px-6 py-4 text-xs font-semibold capitalize text-slate-600">
                      {job.urgency || "normal"}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <select
                        aria-label={`Status for ${job.title || "job"}`}
                        disabled={updatingId === job.id}
                        value={job.status || "pending"}
                        onChange={(e) =>
                          handleStatusChange(job.id, e.target.value)
                        }
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold capitalize text-slate-800 focus:border-blue-500 focus:outline-none"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st.replace("_", " ")}
                          </option>
                        ))}
                      </select>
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
