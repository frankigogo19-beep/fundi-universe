"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  UserRound,
  ClipboardList,
  ShieldCheck,
  Wallet,
  Star,
  ChartNoAxesCombined,
  Flag,
  Settings,
  LogOut,
  Globe,
  Menu,
  X,
  ExternalLink,
  ChevronRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { supabase } from "../../../lib/supabaseClient";

const menuGroups = [
  {
    title: "MAIN MENU",
    items: [
      { name: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
      { name: "Professionals", href: "/admin/dashboard/professionals", icon: BriefcaseBusiness },
      { name: "Customers", href: "/admin/dashboard/customers", icon: UserRound },
      { name: "Users Management", href: "/admin/dashboard/users", icon: Users },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      { name: "Job Requests", href: "/admin/dashboard/jobs", icon: ClipboardList },
      { name: "Verification", href: "/admin/dashboard/verification", icon: ShieldCheck },
      { name: "Payments", href: "/admin/dashboard/payments", icon: Wallet },
      { name: "Reviews", href: "/admin/dashboard/reviews", icon: Star },
    ],
  },
  {
    title: "INSIGHTS",
    items: [
      { name: "Analytics", href: "/admin/dashboard/analytics", icon: ChartNoAxesCombined },
      { name: "Reports & Disputes", href: "/admin/dashboard/reports", icon: Flag },
    ],
  },
];

function isActive(pathname, href) {
  if (href === "/admin/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const [checking, setChecking] = useState(true);
  const [accessError, setAccessError] = useState("");
  const [adminName, setAdminName] = useState("Administrator");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function checkAdmin() {
      setChecking(true);
      setAccessError("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          throw new Error(`Authentication error: ${userError.message}`);
        }

        if (!user) {
          router.replace("/login");
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("full_name, role")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) {
          console.error("Admin profile error:", profileError);
          throw new Error(`Profile query failed: ${profileError.message}`);
        }

        if (!profile) {
          throw new Error(
            "Your account profile could not be found. Please check your profile record and database permissions."
          );
        }

        if (profile.role !== "admin") {
          router.replace("/dashboard");
          return;
        }

        if (active) {
          setAdminName(profile.full_name || "Administrator");
          setChecking(false);
        }
      } catch (error) {
        console.error("Admin access error:", error);

        if (active) {
          setAccessError(
            error.message || "Unable to verify administrator access."
          );
          setChecking(false);
        }
      }
    }

    checkAdmin();

    return () => {
      active = false;
    };
  }, [router, retryCount]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("Logout error:", error);
        setLoggingOut(false);
        return;
      }

      router.replace("/login");
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  }

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB] px-4">
        <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-9 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#10213C] text-white">
            <Globe size={29} />
          </div>
          <h2 className="mt-5 text-lg font-bold text-slate-900">
            Fundi Universe
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Verifying administrator access...
          </p>
          <LoaderCircle className="mx-auto mt-5 animate-spin text-blue-600" />
        </div>
      </main>
    );
  }

  if (accessError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB] px-4">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertCircle size={29} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            Admin Access Verification Failed
          </h2>

          <p className="mt-3 break-words text-sm leading-6 text-slate-600">
            {accessError}
          </p>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="mt-6 w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
          >
            Try Again
          </button>

          <Link
            href="/"
            className="mt-4 inline-block text-sm font-semibold text-slate-500 hover:text-blue-600"
          >
            Back to Website
          </Link>
        </div>
      </main>
    );
  }

  const initial = adminName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#101D33] text-white shadow-xl transition-transform duration-300 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/10 px-6">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500 text-white shadow-lg shadow-blue-500/20">
              <Globe size={25} />
            </div>

            <div>
              <p className="text-[15px] font-extrabold tracking-tight">
                Fundi Universe
              </p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[2px] text-blue-300">
                Administration
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.8px] text-slate-500">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition-all ${
                        active
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                          : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon size={19} strokeWidth={active ? 2.4 : 1.9} />
                      <span className="flex-1">{item.name}</span>
                      {active && <ChevronRight size={16} />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          <div>
            <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.8px] text-slate-500">
              SYSTEM
            </p>

            <Link
              href="/admin/dashboard/settings"
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition ${
                isActive(pathname, "/admin/dashboard/settings")
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Settings size={19} />
              <span>Settings</span>
            </Link>
          </div>
        </nav>

        <div className="shrink-0 border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold">
              {initial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{adminName}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Platform Administrator
              </p>
            </div>

            <ShieldCheck size={17} className="text-blue-400" />
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
          >
            <LogOut size={18} />
            {loggingOut ? "Signing out..." : "Logout"}
          </button>

          <p className="mt-4 text-center text-[10px] text-slate-600">
            FUNDI UNIVERSE • ADMIN PANEL
          </p>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[270px]">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
          <div className="flex h-[82px] items-center justify-between px-4 sm:px-7 lg:px-9">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[1.7px] text-slate-400">
                  Fundi Universe / Admin
                </p>

                <h1 className="mt-1 text-lg font-extrabold tracking-tight text-slate-900">
                  {pathname === "/admin/dashboard"
                    ? "Dashboard Overview"
                    : pathname
                        .split("/")
                        .pop()
                        .replaceAll("-", " ")
                        .replace(/\b\w/g, (c) => c.toUpperCase())}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:border-blue-200 hover:text-blue-600 sm:flex"
              >
                <ExternalLink size={15} />
                View Website
              </Link>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#101D33] text-sm font-bold text-white">
                {initial}
              </div>
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-82px)] p-4 sm:p-7 lg:p-9">
          <div className="mx-auto max-w-[1500px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
