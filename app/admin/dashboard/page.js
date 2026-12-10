"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabaseClient";

const quickActions = [
  {
    title: "Manage Professionals",
    description: "View and manage professionals",
    href: "/admin/dashboard/professionals",
    icon: "👨‍🔧",
  },
  {
    title: "View Customers",
    description: "Manage registered customers",
    href: "/admin/dashboard/customers",
    icon: "👥",
  },
  {
    title: "Review Verification",
    description: "Check pending verification",
    href: "/admin/dashboard/verification",
    icon: "✓",
  },
  {
    title: "Job Requests",
    description: "Monitor customer requests",
    href: "/admin/dashboard/jobs",
    icon: "📋",
  },
];

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({
    professionals: 0,
    customers: 0,
    jobs: 0,
    pendingVerification: 0,
    payments: 0,
    openTickets: 0,
  });
  const [recentJobs, setRecentJobs] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [supportTickets, setSupportTickets] = useState([]);
  const [statusNote, setStatusNote] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboardData() {
      setLoading(true);

      try {
        const [
          { count: profCount },
          { count: custCount },
          { count: jobCount },
          { data: latestJobs },
          { count: pendingCount },
          { count: paymentCount, data: latestPayments },
          { data: ticketsData },
        ] = await Promise.all([
          supabase
            .from("professional_profiles")
            .select("*", { count: "exact", head: true }),
          supabase
            .from("customers")
            .select("*", { count: "exact", head: true }),
          supabase
            .from("job_requests")
            .select("*", { count: "exact", head: true }),
          supabase
            .from("job_requests")
            .select("id, title, status, created_at")
            .order("created_at", { ascending: false })
            .limit(5),
          supabase
            .from("professional_profiles")
            .select("*", { count: "exact", head: true })
            .eq("is_verified", false),
          supabase
            .from("payments")
            .select(
              "id, amount, currency, payment_method, status, transaction_reference, created_at",
              { count: "exact" }
            )
            .order("created_at", { ascending: false })
            .limit(5),
          supabase
            .from("support_tickets")
            .select("id, subject, status, priority, created_at")
            .order("created_at", { ascending: false })
            .limit(5),
        ]);

        const openCount = (ticketsData || []).filter(
          (t) => String(t.status || "open").toLowerCase() !== "resolved"
        ).length;

        if (active) {
          setCounts({
            professionals: profCount || 0,
            customers: custCount || 0,
            jobs: jobCount || 0,
            pendingVerification: pendingCount || 0,
            payments: paymentCount || 0,
            openTickets: openCount,
          });
          setRecentJobs(latestJobs || []);
          setRecentPayments(latestPayments || []);
          setSupportTickets(ticketsData || []);
        }
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboardData();

    return () => {
      active = false;
    };
  }, []);

  async function handleResolveTicket(ticketId) {
    setStatusNote("");

    const { error } = await supabase
      .from("support_tickets")
      .update({ status: "resolved", updated_at: new Date().toISOString() })
      .eq("id", ticketId);

    if (error) {
      console.error("Ticket update error:", error);
      setStatusNote("Could not update support ticket status.");
      return;
    }

    setSupportTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === ticketId ? { ...ticket, status: "resolved" } : ticket
      )
    );
    setCounts((prev) => ({
      ...prev,
      openTickets: Math.max(0, prev.openTickets - 1),
    }));
    setStatusNote("Support ticket marked as resolved.");
  }

  const stats = [
    {
      title: "Professionals",
      value: loading ? "..." : counts.professionals.toLocaleString(),
      description: "Registered professionals",
      icon: "👨‍🔧",
    },
    {
      title: "Customers",
      value: loading ? "..." : counts.customers.toLocaleString(),
      description: "Registered customers",
      icon: "👥",
    },
    {
      title: "Job Requests",
      value: loading ? "..." : counts.jobs.toLocaleString(),
      description: "Total requests",
      icon: "📋",
    },
    {
      title: "Payments & Tickets",
      value: loading
        ? "..."
        : `${counts.payments.toLocaleString()} / ${counts.openTickets.toLocaleString()}`,
      description: `${counts.pendingVerification} pending verifications`,
      icon: "💳",
    },
  ];  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-semibold text-slate-500">Overview</p>

        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Dashboard Overview
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Welcome back, Frank. Here is what is happening across Fundi
              Universe.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex w-fit items-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            View Website
          </Link>
        </div>
      </section>

      {statusNote && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {statusNote}
        </div>
      )}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <p className="mt-4 text-3xl font-bold text-slate-900">
                  {stat.value}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-xl">
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div>
              <h3 className="font-bold text-slate-900">Recent Activity</h3>
              <p className="mt-1 text-sm text-slate-500">
                Latest job requests across the platform
              </p>
            </div>

            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
              Live
            </span>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex min-h-48 items-center justify-center text-sm text-slate-400">
                Loading recent activity...
              </div>
            ) : recentJobs.length === 0 ? (
              <div className="flex min-h-48 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
                <div className="text-center">
                  <div className="text-3xl">📊</div>
                  <p className="mt-3 font-semibold text-slate-700">
                    No recent activity
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Platform activity will appear here.
                  </p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentJobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {job.title || "Untitled Job Request"}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {job.created_at
                          ? new Date(job.created_at).toLocaleDateString()
                          : "Recent"}
                      </p>
                    </div>

                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">
                      {job.status || "pending"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <h3 className="font-bold text-slate-900">Platform Status</h3>
            <p className="mt-1 text-sm text-slate-500">Current system status</p>
          </div>

          <div className="space-y-4 p-6">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-800">Website</p>
                <p className="text-xs text-slate-400">Public platform</p>
              </div>
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                Online
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-800">Database</p>
                <p className="text-xs text-slate-400">Supabase</p>
              </div>
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                Connected
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Admin Security
                </p>
                <p className="text-xs text-slate-400">Protected area</p>
              </div>
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                Active
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Payments & Support Tickets */}
      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div>
              <h3 className="font-bold text-slate-900">Payments Audit</h3>
              <p className="mt-1 text-sm text-slate-500">
                Recent PayHero & service payment records
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {counts.payments} total
            </span>
          </div>

          <div className="p-6">
            {loading ? (
              <p className="text-sm text-slate-400">Loading payments...</p>
            ) : recentPayments.length === 0 ? (
              <p className="text-sm text-slate-500">
                No payment transactions recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentPayments.map((pay) => (
                  <div
                    key={pay.id}
                    className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {Number(pay.amount || 0).toLocaleString()}{" "}
                        {pay.currency || "TZS"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {pay.transaction_reference || pay.payment_method || "Payment"}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">
                      {pay.status || "pending"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div>
              <h3 className="font-bold text-slate-900">Support Tickets</h3>
              <p className="mt-1 text-sm text-slate-500">
                Help Center & customer inquiries
              </p>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              {counts.openTickets} open
            </span>
          </div>

          <div className="p-6">
            {loading ? (
              <p className="text-sm text-slate-400">Loading tickets...</p>
            ) : supportTickets.length === 0 ? (
              <p className="text-sm text-slate-500">
                No support tickets submitted yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {supportTickets.map((ticket) => {
                  const isResolved =
                    String(ticket.status || "").toLowerCase() === "resolved";
                  return (
                    <div
                      key={ticket.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {ticket.subject || "Support Ticket"}
                        </p>
                        <p className="text-xs capitalize text-slate-400">
                          Status: {ticket.status || "open"}
                        </p>
                      </div>
                      {!isResolved && (
                        <button
                          type="button"
                          onClick={() => handleResolveTicket(ticket.id)}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h3 className="text-xl font-bold text-slate-900">Quick Actions</h3>
          <p className="mt-1 text-sm text-slate-500">
            Quickly access important administration areas.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => (
            <Link
              key={action.title}
              href={action.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-xl transition group-hover:bg-slate-200">
                {action.icon}
              </div>

              <h4 className="mt-5 font-bold text-slate-900">{action.title}</h4>

              <p className="mt-2 text-sm leading-5 text-slate-500">
                {action.description}
              </p>

              <p className="mt-4 text-sm font-semibold text-slate-900">
                Open →
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Fundi Universe Administration
            </h3>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
              This private administration area will allow you to manage
              professionals, customers, job requests, verification, payments
              and platform settings.
            </p>
          </div>

          <Link
            href="/admin/dashboard/settings"
            className="inline-flex w-fit items-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Open Settings
          </Link>
        </div>
      </section>
    </div>
  );
        }
