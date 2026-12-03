import {
  Bell,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  Handshake,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  PanelLeftClose,
  ScrollText,
  Settings,
  Compass,
  X,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Fragment, useEffect, useState } from "react";
import { useDemo } from "../state/store";
import { ToastProvider } from "../components/ui";
const nav = [
  ["Dashboard", "/dashboard", LayoutDashboard],
  ["Transactions", "/transactions", Building2],
  ["Messages", "/messages", MessageSquareText],
  ["Offers", "/offers", ScrollText],
  ["Documents", "/documents", FileText],
  ["Deadlines", "/deadlines", CalendarDays],
  ["Handoffs", "/handoffs", Handshake],
  ["Settings", "/settings", Settings],
] as const;
const steps = [
  {
    path: "/transactions/redwood",
    title: "Open the showcase property",
    body: "Review the transaction workspace for 1234 Redwood Avenue.",
  },
  {
    path: "/offers/redwood",
    title: "Prepare an AI-assisted offer",
    body: "Use AI Auto-Fill, then generate and save the draft offer.",
  },
  {
    path: "/documents?transaction=redwood",
    title: "Check transaction documents",
    body: "Run the AI document check to find the missing signature.",
  },
  {
    path: "/deadlines?transaction=redwood",
    title: "Review and update deadlines",
    body: "Simulate the contract amendment and approve the new closing date.",
  },
  {
    path: "/handoffs?transaction=redwood",
    title: "Generate the TC handoff",
    body: "Create a complete handoff packet and share it with the TC.",
  },
  {
    path: "/messages?transaction=redwood",
    title: "Prepare the follow-up",
    body: "Open the draft assistant beside the client name to prepare an amendment notification for the transaction coordinator.",
  },
];
export function Layout() {
  const [mobile, setMobile] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { state, dispatch } = useDemo();
  const loc = useLocation();
  const navigate = useNavigate();
  const unreviewed = state.alerts.filter((a) => !a.reviewed).length;
  const tour = state.tour;
  const step = steps[tour.step];
  useEffect(() => setMobile(false), [loc.pathname]);
  const go = (n: number) => {
    const i = Math.max(0, Math.min(steps.length - 1, n));
    dispatch({ type: "SET_TOUR", tour: { active: true, step: i } });
    navigate(steps[i].path);
  };
  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#F5F7FA]">
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex ${collapsed ? "w-[72px]" : "w-[224px]"} flex-col border-r border-slate-200/80 bg-[#14263D] text-white transition-all max-lg:hidden`}
        >
          <div className="flex h-[68px] items-center gap-3 border-b border-white/10 px-5">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-600">
              <Compass size={20} />
            </div>
            {!collapsed && (
              <div>
                <div className="font-bold tracking-tight">AI Acquisition</div>
                <div className="text-[10px] font-semibold uppercase tracking-[.18em] text-slate-400">
                  Workspace
                </div>
              </div>
            )}
          </div>
          <nav
            aria-label="Main navigation"
            className="flex flex-1 flex-col gap-1 p-3"
          >
            {!collapsed && <div className="nav-section-label">Workspace</div>}
            {nav.map(([name, path, Icon]) => (
              <Fragment key={path}>
                {name === "Offers" && (
                  <div
                    className={
                      collapsed
                        ? "my-3 border-t border-white/10"
                        : "nav-section-label mt-5"
                    }
                  >
                    {!collapsed && "Transaction tools"}
                  </div>
                )}
                <NavLink
                  key={path}
                  to={path}
                  title={name}
                  style={
                    name === "Settings" ? { marginTop: "auto" } : undefined
                  }
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition ${isActive ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"}`
                  }
                >
                  <Icon size={19} />
                  {!collapsed && name}
                </NavLink>
              </Fragment>
            ))}
          </nav>
          <div className="m-3 rounded-xl border border-white/10 bg-white/5 p-3">
            {!collapsed && (
              <>
                <div className="mb-1 flex items-center gap-2 text-xs font-bold text-slate-200">
                  <span className="h-2 w-2 rounded-full bg-blue-400" />
                  Demo Mode
                </div>
                <p className="text-[11px] leading-4 text-slate-400">
                  Fictional data • No live services
                </p>
              </>
            )}
            <button
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed(!collapsed)}
              className="mt-2 flex w-full justify-center rounded-lg p-2 text-slate-300 hover:bg-white/5"
            >
              {collapsed ? (
                <ChevronRight size={17} />
              ) : (
                <PanelLeftClose size={17} />
              )}
            </button>
          </div>
        </aside>
        <div
          className={`transition-all ${collapsed ? "lg:pl-[72px]" : "lg:pl-[224px]"}`}
        >
          <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-200/80 bg-white px-4 sm:px-7">
            <div className="flex items-center gap-3">
              <button
                className="rounded-lg p-2 text-slate-600 lg:hidden"
                aria-label="Open navigation"
                onClick={() => setMobile(true)}
              >
                <Menu />
              </button>
              <div>
                <div className="max-w-[135px] truncate text-[11px] font-medium uppercase tracking-[.10em] text-slate-500 sm:max-w-none">
                  Northstar Realty Group
                </div>
                <div className="hidden text-sm font-semibold text-slate-700 sm:block">
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  dispatch({
                    type: "SET_TOUR",
                    tour: { active: true, step: 0 },
                  });
                  navigate(steps[0].path);
                }}
                className="btn btn-secondary hidden sm:inline-flex"
              >
                <Compass size={15} />
                Demo tour
              </button>
              <button
                aria-label="View items needing attention"
                onClick={() => navigate("/dashboard#attention")}
                className="relative rounded-lg border border-slate-200 p-2.5 text-slate-500"
              >
                <Bell size={18} />
                {unreviewed > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                    {unreviewed}
                  </span>
                )}
              </button>
              <div className="grid h-10 w-10 place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                MB
              </div>
            </div>
          </header>
          <main className="mx-auto max-w-[1640px] p-4 sm:p-7">
            <Outlet />
          </main>
        </div>
        {mobile && (
          <div
            className="fixed inset-0 z-[70] bg-slate-950/40 lg:hidden"
            onClick={() => setMobile(false)}
          >
            <aside
              className="h-full w-[280px] bg-[#14263D] p-4 text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between">
                <b>AI Acquisition</b>
                <button
                  aria-label="Close navigation"
                  onClick={() => setMobile(false)}
                >
                  <X />
                </button>
              </div>
              {nav.map(([name, path, Icon]) => (
                <NavLink
                  key={path}
                  to={path}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-slate-300"
                >
                  <Icon size={19} />
                  {name}
                </NavLink>
              ))}
            </aside>
          </div>
        )}
        {tour.active && step && (
          <div className="fixed bottom-5 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl border border-blue-200 bg-white p-5 shadow-2xl">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[.15em] text-blue-600">
                Guided demo • {tour.step + 1} of {steps.length}
              </span>
              <button
                aria-label="Close demo tour"
                onClick={() =>
                  dispatch({
                    type: "SET_TOUR",
                    tour: { active: false, step: tour.step },
                  })
                }
                className="text-slate-400"
              >
                <X size={17} />
              </button>
            </div>
            <h3 className="font-bold text-slate-900">{step.title}</h3>
            <p className="mt-1 text-sm text-slate-500">{step.body}</p>
            <div className="mt-4 flex justify-between">
              <button
                disabled={tour.step === 0}
                onClick={() => go(tour.step - 1)}
                className="btn btn-secondary disabled:opacity-40"
              >
                <ChevronLeft size={15} />
                Back
              </button>
              {tour.step === steps.length - 1 ? (
                <button
                  onClick={() =>
                    dispatch({
                      type: "SET_TOUR",
                      tour: { active: false, step: 0 },
                    })
                  }
                  className="btn btn-primary"
                >
                  Finish tour
                </button>
              ) : (
                <button
                  onClick={() => go(tour.step + 1)}
                  className="btn btn-primary"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </ToastProvider>
  );
}
