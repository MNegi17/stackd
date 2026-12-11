import NativeSplash from "./NativeSplash";
import {catchUpDaily} from "./daily";
import { isNative, shareNativeFile, printReport, authRedirect } from "./native";
import ThemedSelect from "./ThemedSelect";
import {
  isValidElement,
  type SelectHTMLAttributes,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type FormEvent,
} from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  ChartNoAxesCombined,
  Target,
  Repeat,
  Receipt,
  Landmark,
  Sparkles,
  Settings,
  Plus,
  Search,
  ChevronDown,
  ChevronRight,
  ArrowUpRight,
  ArrowDownLeft,
  Bell,
  Download,
  MoreHorizontal,
  X,
  Trash2,
  Pencil,
  LogOut,
  Check,
  CheckCircle2,
  Menu,
  Sun,
  Moon,
  RefreshCw,
  Upload,
  ShieldCheck,
  Leaf,
  ArrowUp,
  ArrowDown,
  Send,
  Utensils,
  ShoppingBag,
  Car,
  House,
  Zap,
  Film,
  Briefcase,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  type Data,
  type RecordItem,
  type Table,
  type Kind,
  tables,
  emptyData,
  demoData,
  money,
  dateLabel,
  today,
  rangeFor,
  inRange,
  totals,
  spending,
  balance,
  budgetUsage,
  categories,
  incomeCategories,
  methods,
  sum,
  nextDate,
  paise,
} from "./model";
import {
  configured,
  supabase,
  readData,
  saveRecord,
  deleteRecords,
  rpc,
} from "./data";
import Landing, { Brand, type PublicView } from "./Landing";
import {
  SlideAction,
  SwipeDeck,
  ExpenseCelebration,
  expenseMessage,
} from "./Interactions";

const nav = [
  ["Overview", LayoutDashboard],
  ["Transactions", ArrowLeftRight],
  ["Income", Wallet],
  ["Budgets", ChartNoAxesCombined],
  ["Analytics", ChartNoAxesCombined],
  ["Goals", Target],
  ["Subscriptions", Repeat],
  ["Bills & reminders", Receipt],
  ["Accounts", Landmark],
  ["stackd AI", Sparkles],
] as const;
const palette = [
  "#30E48D",
  "#C8F53C",
  "#61A4F4",
  "#e7be7c",
  "#a5a2d2",
  "#6291ad",
  "#b4cbbe",
];
const categoryIcon = (c?: string) =>
  c === "Food & Dining"
    ? Utensils
    : c === "Shopping"
      ? ShoppingBag
      : c === "Transportation"
        ? Car
        : c === "Rent"
          ? House
          : c === "Utilities"
            ? Zap
            : c === "Salary" || c === "Freelance"
              ? Briefcase
              : c === "Entertainment" || c === "Subscriptions"
                ? Film
                : Wallet;
const titles: Record<string, [string, string]> = {
  Overview: ["", "Your money, at a glance"],
  Transactions: [
    "Every little transaction, all in one place.",
    "Your transactions",
  ],
  Income: ["Make room for more possibilities.", "Your income"],
  Budgets: [
    "A plan for your money. Space for your life.",
    "Your budget planner",
  ],
  Analytics: [
    "Understand your habits. Shape your future.",
    "Your money, in focus",
  ],
  Goals: ["Big dreams start with small steps.", "Your savings goals"],
  Subscriptions: [
    "Small payments. The complete picture.",
    "Your subscriptions",
  ],
  "Bills & reminders": ["One less thing on your mind.", "Bills & reminders"],
  Accounts: ["A home for every rupee.", "Your accounts"],
  "stackd AI": ["Your stack.", "Meet your money assistant"],
  Settings: ["Make yourself at home.", "Settings"],
};
function Button({
  children,
  onClick,
  variant = "",
  type = "button",
  disabled = false,
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      type={type}
      className={"btn " + variant}
      onClick={onClick}
      disabled={disabled}
      title={title}
    >
      {children}
    </button>
  );
}
function Empty({
  title = "Your next goal",
  text = "Add your first entry to see the bigger picture.",
  action,
}: {
  title?: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <Leaf size={25} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
function Progress({ value, color }: { value: number; color?: string }) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span
        style={{
          width: Math.max(0, Math.min(100, value)) + "%",
          background: color || (value > 100 ? "#d76b5c" : undefined),
        }}
      />
    </div>
  );
}
function Modal({
  title,
  children,
  onClose,
  sheet = false,
}: {
  sheet?: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    ref.current?.showModal();
    return () => previous?.focus();
  }, []);
  return (
    <dialog
      className={sheet ? "sk-transaction-sheet" : undefined}
      ref={ref}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-heading">
        <h2>{title}</h2>
        <button
          className="icon-btn"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  if (
    isValidElement<SelectHTMLAttributes<HTMLSelectElement>>(children) &&
    children.type === "select"
  )
    return (
      <div className={"field " + (wide ? "wide" : "")}>
        <span>{label}</span>
        <ThemedSelect key={children.key} {...children.props} label={label} />
      </div>
    );
  return (
    <label className={"field " + (wide ? "wide" : "")}>
      <span>{label}</span>
      {children}
    </label>
  );
}

export default function App({
  initialPage = "Overview",
  initialView,
}: { initialPage?: string; initialView?: PublicView } = {}) {
  const viewFromPath = (): PublicView => {
    if (typeof window === "undefined") return "landing";
    if (window.location.pathname === "/login") return "login";
    if (window.location.pathname === "/signup") return "signup";
    if (window.location.pathname === "/demo") return "app";
    return isNative() ? "login" : "landing";
  };
  const [view, setView] = useState<PublicView>(initialView || viewFromPath);
  const [bootElapsed,setBootElapsed]=useState(!isNative());
  const [authReady,setAuthReady]=useState(!isNative() || !configured);
  const sessionUser=useRef<string|null>(null);
  useEffect(()=>{if(!isNative())return;const timer=setTimeout(()=>setBootElapsed(true),2000);return()=>clearTimeout(timer)},[]);
  const [data, setData] = useState<Data>(demoData),
    [demo, setDemo] = useState(true),
    [user, setUser] = useState<{
      id: string;
      email?: string;
      user_metadata?: { name?: string };
    } | null>(null),
    [page, setPage] = useState(initialPage),
    [period, setPeriod] = useState("This month"),
    [range, setRange] = useState<[string, string]>(rangeFor("This month")),
    [editor, setEditor] = useState<{
      table: Table;
      item?: RecordItem;
      type?: Kind;
      daily?: boolean;
    } | null>(null),
    [toast, setToast] = useState(""),
    [busy, setBusy] = useState(false),
    [auth, setAuth] = useState(false),
    [setup, setSetup] = useState(false),
    [dark, setDark] = useState(() => {
      try {
        return (
          typeof localStorage !== "undefined" &&
          localStorage.getItem("stackd-theme") === "dark"
        );
      } catch {
        return false;
      }
    }),
    [mobile, setMobile] = useState(false),
    [notifications, setNotifications] = useState(false),
    [confirm, setConfirm] = useState<{
      text: string;
      run: () => Promise<void>;
    } | null>(null),
    [fund, setFund] = useState<RecordItem | null>(null),
    [install, setInstall] = useState<any>(null),
    [online, setOnline] = useState(navigator.onLine),
    [profile, setProfile] = useState(""),
    [notifyEnabled, setNotifyEnabled] = useState(true);
  const [celebration, setCelebration] = useState<{
    message: string;
    amount: string;
  } | null>(null);
  useEffect(() => {
    if (!celebration) return;
    const timer = setTimeout(() => setCelebration(null), 6500);
    return () => clearTimeout(timer);
  }, [celebration]);
  const notice = (s: string) => setToast(s);
  const navigate = (next: PublicView) => {
    if(isNative() && next==="landing")next=user?"app":"login";
    setView(next);
    window.history.pushState(
      {},
      "",
      next === "landing"
        ? "/"
        : next === "app"
          ? user
            ? "/app"
            : "/demo"
          : `/${next}`,
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  useEffect(() => {
    const back = () =>
      setView(
        window.location.pathname === "/app" && user ? "app" : viewFromPath(),
      );
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [user]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 5000);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try {
      localStorage.setItem("stackd-theme", dark ? "dark" : "light");
    } catch {
      /* Theme preference storage is optional. */
    }
  }, [dark]);
  useEffect(() => {
    const onInstall = (e: Event) => {
      e.preventDefault();
      setInstall(e);
    };
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("beforeinstallprompt", onInstall);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("beforeinstallprompt", onInstall);
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  const reload = async () => {
    if(demo){setData(d=>catchUpDaily(d));return;}
    if (!supabase) return;
    setBusy(true);
    try {
      await rpc("process_recurring");
      setData(await readData());
    } catch (e) {
      notice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    if (!supabase) return;
    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setAuthReady(true);
        setUser(session?.user || null);
        if(session && sessionUser.current===session.user.id && event==="TOKEN_REFRESHED")return;
        sessionUser.current=session?.user.id||null;
        if (session) {
          setView("app");
          window.history.replaceState({}, "", "/app");
          setDemo(false);
          setAuth(event === "PASSWORD_RECOVERY");
          setData(emptyData());
          setBusy(true);
          setTimeout(() => {
            rpc("process_recurring")
              .then(readData)
              .then(setData)
              .catch((e) => notice(errorMessage(e)))
              .finally(() => setBusy(false));
            supabase!
              .from("profiles")
              .select("*")
              .eq("id", session.user.id)
              .single()
              .then(({ data: p }) => {
                if (p) {
                  setProfile(p.name);
                  setNotifyEnabled(p.notifications);
                }
              });
          }, 0);
        } else if (event === "SIGNED_OUT") {
          setView(isNative()?"login":"landing");
          window.history.replaceState({}, "", isNative()?"/login":"/");
          setDemo(true);
          setData(demoData());
          setPage("Overview");
        }
      },
    );
    if(isNative())supabase.auth.getSession().then(({error})=>{if(error)notice("Please sign in again to reconnect.");setAuthReady(true)}).catch(()=>{notice("Could not restore sign-in. Please sign in again.");setAuthReady(true)});
    return () => listener.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (view !== 'app') return;
    let day = today();
    const resume = () => { if (document.visibilityState === 'visible') void reload(); };
    const timer = setInterval(() => { if (day !== today()) { day = today(); resume(); } }, 60000);
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('stackd:resume', resume);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', resume); window.removeEventListener('stackd:resume', resume); };
  }, [user?.id, demo, view]);
  const changePage = (p: string) => {
    setPage(p);
    setMobile(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const save = async (table: Table, item: RecordItem) => {
    if(!demo && table==="transactions" && item.frequency==="Daily"){try{await rpc("daily_expenses_available")}catch(e){if(["PGRST202","42883"].includes((e as {code?:string}).code||""))throw new Error("Daily schedules need database update 003_daily_expenses.sql.");throw e}}
    const createdExpense =
      table === "transactions" &&
      item.type === "expense" &&
      !data.transactions.some((r) => r.id === item.id);
    if (demo) {
      setData((d) => catchUpDaily({
        ...d,
        [table]: d[table].some((r) => r.id === item.id)
          ? d[table].map((r) => (r.id === item.id ? item : r))
          : [...d[table], item],
      }));
    } else {
      await saveRecord(table, item, user!.id);
      if(table==="transactions" && item.recurring && item.frequency==="Daily")await rpc("process_recurring");
      setData(await readData());
    }
    if (createdExpense) {
      setToast("");
      setCelebration({
        message: expenseMessage(item.category),
        amount: money(item.amount || 0),
      });
    } else
      notice(
        demo
          ? "Stackd in this temporary demo."
          : "Saved. You’re all caught up.",
      );
  };
  const remove = (table: Table, ids: string[]) =>
    setConfirm({
      text: `Delete ${ids.length === 1 ? "this entry" : ids.length + " entries"}? This cannot be undone.`,
      run: async () => {
        if (
          table === "accounts" &&
          [...data.transactions, ...data.bills, ...data.subscriptions].some(
            (t) =>
              ids.includes(t.account_id || "") ||
              ids.includes(t.destination_id || ""),
          )
        )
          throw new Error(
            "This account has transactions. Move or remove them before deleting the account.",
          );
        if (demo)
          setData((d) => ({
            ...d,
            [table]: d[table].filter((r) => !ids.includes(r.id)),
          }));
        else {
          await deleteRecords(table, ids);
          setData(await readData());
        }
        notice("Deleted.");
      },
    });
  const markPaid = async (b: RecordItem) => {
    setBusy(true);
    try {
      if (demo) {
        setData((d) => ({
          ...d,
          bills: d.bills
            .map((x) => (x.id === b.id ? { ...x, status: "Paid" } : x))
            .concat(
              b.recurring
                ? [
                    {
                      ...b,
                      id: crypto.randomUUID(),
                      status: "Pending",
                      date: nextDate(b.date!, b.frequency),
                    },
                  ]
                : [],
            ),
          transactions: [
            ...d.transactions,
            {
              id: crypto.randomUUID(),
              name: b.name,
              amount: b.amount,
              date: today(),
              type: "expense",
              category: b.category,
              method: b.method,
              account_id: b.account_id,
            },
          ],
        }));
      } else {
        await rpc("pay_bill", { bill: b.id });
        setData(await readData());
      }
      setToast("");
      setCelebration({
        message: "Bill handled. Expense stackd. One less thing on your mind.",
        amount: money(b.amount || 0),
      });
    } catch (e) {
      notice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const rows = inRange(data.transactions, ...range),
    stats = totals(rows),
    previousRange = rangeFor("Last month"),
    previous = totals(inRange(data.transactions, ...previousRange)),
    overall = data.budgets.find((b) => b.category === "Overall"),
    budgetRemaining = overall
      ? budgetUsage(overall, data.transactions).remaining
      : null;
  const upcoming = data.bills
    .filter((b) => b.status !== "Paid")
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  const add = (table: Table, type?: Kind, daily=false) => {
    if (
      ["transactions", "subscriptions", "bills"].includes(table) &&
      !data.accounts.length
    ) {
      notice("Create an account first so your balance stays accurate.");
      setEditor({ table: "accounts" });
      return;
    }
    setEditor({ table, type, daily });
  };
  const selectedMonth = new Date(range[0] + "T12:00:00").toLocaleDateString(
    "en-IN",
    { month: "long", year: "numeric" },
  );
  if(isNative() && (!bootElapsed || !authReady))return <NativeSplash restoring={bootElapsed}/>;
  if (view !== "app")
    return (
      <>
        {view === "landing" ? (
          <Landing onNavigate={navigate} signedIn={!!user} />
        ) : (
          <Auth
            key={view}
            initialMode={view}
            presentation="page"
            signedIn={false}
            notice={notice}
            onClose={() => navigate("landing")}
            onSetup={() =>
              notice(
                "The secure workspace is not configured yet. You can explore the demo from the home page.",
              )
            }
            onSuccess={(mode) => {
              if (mode === "login" || mode === "change") {
                setView("app");
                window.history.replaceState({}, "", "/app");
              } else navigate("login");
            }}
            onModeChange={(mode) => {
              if (mode === "signup" || mode === "login") navigate(mode);
              else window.history.replaceState({}, "", "/login");
            }}
          />
        )}
        {toast && (
          <div className="toast public-toast" role="status">
            <CheckCircle2 size={19} />
            {toast}
            <button
              onClick={() => setToast("")}
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </div>
        )}
      </>
    );
  return (
    <div className="app">
      <aside className={"sidebar " + (mobile ? "open" : "")}>
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            navigate("landing");
          }}
        >
          <img
            className="sk-sidebar-lockup"
            src="/brand/stackd-lockup-on-dark.svg"
            alt="stackd"
          />
          <img
            className="sk-sidebar-lockup sk-sidebar-light"
            src="/brand/stackd-lockup-on-light.svg"
            alt="stackd"
          />
        </a>
        <div className="workspace">
          <span className="avatar small">{(profile || "M").slice(0, 1)}</span>
          <div>
            <strong>
              {demo ? "Personal workspace" : profile || "My workspace"}
            </strong>
            <small>Stack more. Stress less.</small>
          </div>
        </div>
        <span className="nav-label">YOUR WORKSPACE</span>
        <nav>
          {nav.map(([n, I], i) => (
            <button
              key={n}
              className={page === n ? "active" : ""}
              onClick={() => changePage(n)}
            >
              <I size={19} />
              <span>{n}</span>
              {i === 9 && <span className="new-tag">NEW</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="leaf-circle">
              <Leaf size={19} />
            </span>
            <h4>Little steps. Big futures.</h4>
            <p>Make your next move.</p>
            <button onClick={() => changePage("Goals")}>
              Explore your goals <ChevronRight size={15} />
            </button>
          </div>
          <button
            className={"settings-link " + (page === "Settings" ? "active" : "")}
            onClick={() => changePage("Settings")}
          >
            <Settings size={19} />
            Settings
          </button>
          <button
            className="profile"
            onClick={() =>
              demo
                ? setAuth(true)
                : setConfirm({
                    text: "Sign out of your secure session?",
                    run: async () => {
                      await supabase!.auth.signOut();
                    },
                  })
            }
          >
            <span className="avatar">{(profile || "M").slice(0, 1)}</span>
            <span>
              <strong>
                {demo
                  ? "My personal space"
                  : profile || user?.email?.split("@")[0]}
              </strong>
              <small>{demo ? "Demo workspace" : "Personal account"}</small>
            </span>
            {demo ? <ChevronRight size={18} /> : <LogOut size={18} />}
          </button>
        </div>
      </aside>
      {mobile && <div className="scrim" onClick={() => setMobile(false)} />}
      <main>
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-btn mobile-menu"
              onClick={() => setMobile(true)}
              aria-label="Open menu"
            >
              <Menu />
            </button>
            <span>My workspace</span>
            <ChevronRight size={15} />
            <strong>{page}</strong>
          </div>
          <div className="header-actions">
            <span className="secure">
              <ShieldCheck size={15} />
              {demo ? "Personal finance, made simple" : "Secure workspace"}
            </span>
            <button
              className="icon-btn notification-btn"
              onClick={() => setNotifications(true)}
              aria-label="Notifications"
            >
              <Bell size={19} />
              {upcoming.length > 0 && <i />}
            </button>
            <span className="avatar small">{(profile || "M").slice(0, 1)}</span>
          </div>
        </header>
        {demo && (
          <div className="demo-banner">
            <span>
              <span className="demo-dot" />
              Demo workspace{" "}
              <span className="demo-detail">
                · Sample data, yours to explore. Changes reset on refresh.
              </span>
            </span>
            <button
              onClick={() => (configured ? setAuth(true) : setSetup(true))}
            >
              {configured
                ? "Sign in to save your data"
                : "Connect your workspace"}
              <ChevronRight size={14} />
            </button>
          </div>
        )}
        {!online && (
          <div className="offline-banner">
            You’re offline. The app shell is available; reconnect to access or
            save financial data.
          </div>
        )}
        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {page === "Overview"
                  ? "A FRESH PERSPECTIVE ON YOUR FINANCES"
                  : "YOUR PERSONAL FINANCE SPACE"}
              </div>
              <h1>
                {page === "Overview"
                  ? `Hello, ${profile || "there"} `
                  : titles[page][1]}
                {page === "Overview" && <span className="hello">✳</span>}
              </h1>
            </div>
            <div className="heading-actions">
              {["Overview", "Analytics", "Transactions", "Income"].includes(
                page,
              ) && (
                <div className="select-wrap">
                  <select
                    aria-label="Date range"
                    value={period}
                    onChange={(e) => {
                      setPeriod(e.target.value);
                      if (e.target.value !== "Custom range")
                        setRange(rangeFor(e.target.value));
                    }}
                  >
                    {[
                      "Today",
                      "This week",
                      "This month",
                      "Last month",
                      "This year",
                      "Custom range",
                    ].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </div>
              )}
              <Button
                variant="primary"
                onClick={() =>
                  add(
                    page === "Goals"
                      ? "goals"
                      : page === "Budgets"
                        ? "budgets"
                        : page === "Subscriptions"
                          ? "subscriptions"
                          : page === "Bills & reminders"
                            ? "bills"
                            : page === "Accounts"
                              ? "accounts"
                              : "transactions",
                    page === "Income" ? "income" : "expense",
                  )
                }
              >
                <Plus size={18} />
                {page === "Goals"
                  ? "New goal"
                  : page === "Budgets"
                    ? "New budget"
                    : page === "Subscriptions"
                      ? "Add subscription"
                      : page === "Bills & reminders"
                        ? "Add bill"
                        : page === "Accounts"
                          ? "Add account"
                          : page === "Income"
                            ? "Add income"
                            : "Add transaction"}
              </Button>
            </div>
          </div>
          {period === "Custom range" &&
            ["Overview", "Analytics", "Transactions", "Income"].includes(
              page,
            ) && (
              <div className="custom-range">
                <Field label="From">
                  <input
                    type="date"
                    value={range[0]}
                    max={range[1]}
                    onChange={(e) => setRange([e.target.value, range[1]])}
                  />
                </Field>
                <Field label="To">
                  <input
                    type="date"
                    value={range[1]}
                    min={range[0]}
                    onChange={(e) => setRange([range[0], e.target.value])}
                  />
                </Field>
              </div>
            )}
          {busy && (
            <div className="loading-line" role="status">
              Syncing your workspace…
            </div>
          )}
          {["Overview","Transactions"].includes(page)&&<section className="sk-daily-panel"><div><strong>Daily spending, on repeat.</strong><small>Set your usual amount once.</small></div><Button onClick={()=>add("transactions","expense",true)}><Repeat size={16}/>Daily auto-entry</Button>{data.transactions.filter(t=>t.frequency==="Daily").map(t=><div className="sk-daily-plan" key={t.id}><div><strong>{money(t.amount||0)} / day</strong><span>{t.name} · {t.recurring?"Active":"Paused"}</span></div><button onClick={()=>setEditor({table:"transactions",item:t,daily:true})}>Edit</button><button disabled={busy} onClick={async()=>{setBusy(true);try{await save("transactions",{...t,recurring:!t.recurring,next_date:!t.recurring?(t.date===today()?nextDate(today(),"Daily"):today()):undefined})}catch(e){notice(errorMessage(e))}finally{setBusy(false)}}}>{t.recurring?"Pause":"Resume"}</button></div>)}</section>}
          {page === "Overview" && (
            <>
              <div className="sk-dashboard-deck">
                <SwipeDeck
                  labels={[
                    "The budget check",
                    "Your next big thing",
                    "Coming up",
                  ]}
                  label="Your money snapshots"
                >
                  {[
                    <div className="sk-dash-snapshot lime" key="budget">
                      <div>
                        <small>THE BUDGET CHECK</small>
                        <strong>
                          {budgetRemaining === null
                            ? "Your money. Your plan."
                            : money(budgetRemaining)}
                        </strong>
                        <p>
                          {budgetRemaining === null
                            ? "Set your first budget and give every rupee a little direction."
                            : budgetRemaining >= 0
                              ? "Left in your monthly budget. Make it your kind of month."
                              : "Over your current budget. The numbers are here when you need them."}
                        </p>
                      </div>
                      <button onClick={() => changePage("Budgets")}>
                        Your budgets
                        <ChevronRight size={18} />
                      </button>
                    </div>,
                    <div className="sk-dash-snapshot blue" key="goals">
                      <div>
                        <small>YOUR NEXT BIG THING</small>
                        <strong>
                          {data.goals[0]?.name || "What are we stacking for?"}
                        </strong>
                        <p>
                          {data.goals[0]
                            ? `${money(data.goals[0].saved || 0)} saved towards ${money(data.goals[0].target || 0)}. Little by little.`
                            : "A trip, a new phone, a safety net. Give your goal a name."}
                        </p>
                      </div>
                      <button onClick={() => changePage("Goals")}>
                        Your goals
                        <ChevronRight size={18} />
                      </button>
                    </div>,
                    <div className="sk-dash-snapshot mint" key="bills">
                      <div>
                        <small>A HEADS-UP, BESTIE</small>
                        <strong>
                          {upcoming[0]?.name || "No bills on the radar."}
                        </strong>
                        <p>
                          {upcoming[0]
                            ? `${money(upcoming[0].amount || 0)} due ${dateLabel(upcoming[0].date)}. You’ve got the full picture.`
                            : "Add bills and subscriptions to keep the monthly stuff in view."}
                        </p>
                      </div>
                      <button onClick={() => changePage("Bills & reminders")}>
                        Your bills
                        <ChevronRight size={18} />
                      </button>
                    </div>,
                  ]}
                </SwipeDeck>
              </div>
              <section className="summary-grid">
                <div className="balance-card">
                  <div className="metric-top">
                    <span>Total balance</span>
                    <span className="balance-icon">
                      <Wallet size={19} />
                    </span>
                  </div>
                  <strong>
                    {money(
                      data.accounts.reduce(
                        (n, a) => n + paise(balance(a, data.transactions)),
                        0,
                      ) / 100,
                    )}
                  </strong>
                  <span className="balance-caption">
                    Across {data.accounts.length} personal accounts
                  </span>
                  <div className="balance-bottom">
                    <span>
                      <i />
                      Your money, in balance
                    </span>
                    <button
                      aria-label="View accounts"
                      onClick={() => changePage("Accounts")}
                    >
                      <ArrowUpRight size={19} />
                    </button>
                  </div>
                  <div className="balance-art" />
                </div>
                <Metric
                  label="Total income"
                  value={money(stats.income)}
                  icon={<ArrowDownLeft />}
                  detail="Money coming in"
                  accent="green"
                />
                <Metric
                  label="Total expenses"
                  value={money(stats.expenses)}
                  icon={<ArrowUpRight />}
                  detail={
                    period === "This month" && previous.expenses
                      ? `${(((stats.expenses - previous.expenses) / previous.expenses) * 100).toFixed(1)}% vs last month`
                      : "Spending in selected period"
                  }
                  accent="orange"
                />
                <Metric
                  label="Net savings"
                  value={money(stats.savings)}
                  icon={<Wallet />}
                  detail={`${stats.rate.toFixed(1)}% savings rate`}
                  accent="blue"
                />
              </section>
              <div className="dashboard-grid">
                <section className="card cashflow-card">
                  <CardHeading
                    title="Money in, money out"
                    subtitle="A clearer picture of your cash flow"
                    action={<span className="soft-pill">{selectedMonth}</span>}
                  />
                  <CashChart rows={rows} start={range[0]} end={range[1]} />
                  <div className="chart-footer">
                    <span>
                      <i className="legend-dot" />
                      Income <strong>{money(stats.income)}</strong>
                    </span>
                    <span>
                      <i className="legend-dot light" />
                      Expenses <strong>{money(stats.expenses)}</strong>
                    </span>
                    <span className="chart-net">
                      Net cash flow <strong>{money(stats.savings)}</strong>
                    </span>
                  </div>
                </section>
                <section className="card breakdown-card">
                  <CardHeading
                    title="Where it all goes"
                    subtitle="Your spending, by category"
                  />
                  <CategoryChart rows={rows} />
                </section>
                <section className="card recent-card">
                  <CardHeading
                    title="Recent transactions"
                    subtitle="The little things that add up"
                    action={
                      <button
                        className="text-link"
                        onClick={() => changePage("Transactions")}
                      >
                        View all <ChevronRight size={16} />
                      </button>
                    }
                  />
                  <TransactionList
                    rows={[...rows]
                      .sort((a, b) =>
                        (b.date || "").localeCompare(a.date || ""),
                      )
                      .slice(0, 5)}
                    data={data}
                    edit={(r) => setEditor({ table: "transactions", item: r })}
                  />
                </section>
                <section className="card budget-card">
                  <CardHeading
                    title="Your budget"
                    subtitle="This month"
                    action={
                      <button
                        className="icon-btn"
                        aria-label="View budgets"
                        onClick={() => changePage("Budgets")}
                      >
                        <MoreHorizontal size={20} />
                      </button>
                    }
                  />
                  <div className="budget-total">
                    <span>Left to spend</span>
                    <strong>
                      {budgetRemaining === null
                        ? "No budget yet"
                        : money(budgetRemaining)}
                    </strong>
                    {overall && (
                      <small>
                        of{" "}
                        {money(budgetUsage(overall, data.transactions).limit)}{" "}
                        monthly budget
                      </small>
                    )}
                  </div>
                  {overall && (
                    <Progress
                      value={
                        (budgetUsage(overall, data.transactions).used /
                          budgetUsage(overall, data.transactions).limit) *
                        100
                      }
                    />
                  )}
                  <div className="budget-categories">
                    {data.budgets
                      .filter((b) => b.category !== "Overall")
                      .slice(0, 3)
                      .map((b, i) => {
                        const u = budgetUsage(b, data.transactions);
                        return (
                          <div key={b.id}>
                            <div>
                              <span>
                                <i style={{ background: palette[i] }} />
                                {b.category}
                              </span>
                              <strong>
                                {money(u.used)}{" "}
                                <small>/ {money(u.limit)}</small>
                              </strong>
                            </div>
                            <Progress
                              value={(u.used / u.limit) * 100}
                              color={palette[i]}
                            />
                          </div>
                        );
                      })}
                  </div>
                  <button
                    className="text-link"
                    onClick={() => changePage("Budgets")}
                  >
                    Set a budget <ChevronRight size={16} />
                  </button>
                </section>
                <section className="card goals-preview">
                  <CardHeading
                    title="Your goals"
                    subtitle=""
                    action={
                      <button
                        className="text-link"
                        onClick={() => changePage("Goals")}
                      >
                        All goals <ChevronRight size={16} />
                      </button>
                    }
                  />
                  <div className="mini-goals">
                    {data.goals.length ? (
                      data.goals
                        .slice(0, 2)
                        .map((g) => (
                          <GoalCard
                            key={g.id}
                            goal={g}
                            compact
                            onFund={() => setFund(g)}
                          />
                        ))
                    ) : (
                      <Empty
                        text="Pick something worth saving for."
                        action={
                          <Button onClick={() => add("goals")}>
                            Create a goal
                          </Button>
                        }
                      />
                    )}
                  </div>
                </section>
                <section className="card bills-preview">
                  <CardHeading
                    title="Coming up next"
                    subtitle="A heads-up for your future self"
                    action={
                      <button
                        className="text-link"
                        onClick={() => changePage("Bills & reminders")}
                      >
                        View all <ChevronRight size={16} />
                      </button>
                    }
                  />
                  {upcoming.length ? (
                    upcoming.slice(0, 3).map((b) => (
                      <div className="upcoming-row" key={b.id}>
                        <span className="category-icon">
                          <Zap size={19} />
                        </span>
                        <div>
                          <strong>{b.name}</strong>
                          <small>Due {dateLabel(b.date)}</small>
                        </div>
                        <strong>{money(b.amount || 0)}</strong>
                      </div>
                    ))
                  ) : (
                    <Empty title="All caught up" text="No upcoming bills." />
                  )}
                  <div className="subscription-foot">
                    <Repeat size={16} />
                    {
                      data.subscriptions.filter((s) => s.status === "Active")
                        .length
                    }{" "}
                    active subscriptions
                    <button onClick={() => changePage("Subscriptions")}>
                      Manage
                    </button>
                  </div>
                </section>
              </div>
              <div className="bottom-note">
                <ShieldCheck size={14} />A little more awareness. A little less
                worry. That’s stackd.
              </div>
            </>
          )}
          {(page === "Transactions" || page === "Income") && (
            <Transactions
              key={page}
              rows={rows.filter(
                (r) => page !== "Income" || r.type === "income",
              )}
              data={data}
              onEdit={(r) => setEditor({ table: "transactions", item: r })}
              onDelete={(ids) => remove("transactions", ids)}
              notice={notice}
              incomeOnly={page === "Income"}
            />
          )}

          {page === "Analytics" && (
            <Analytics rows={rows} data={data} range={range} />
          )}
          {page === "Budgets" && (
            <>
              <div className="info-strip">
                <Leaf size={21} />
                <span>
                  Give every rupee a purpose. Budgets use their own period;
                  blank dates follow the current month. Rollover carries unused
                  funds from the immediately preceding period.
                </span>
              </div>
              <div className="entity-grid">
                {data.budgets.map((b) => {
                  const u = budgetUsage(b, data.transactions);
                  return (
                    <section className="card entity-card" key={b.id}>
                      <EntityHeading
                        icon={<ChartNoAxesCombined />}
                        title={b.name}
                        subtitle={
                          b.start_date
                            ? `${dateLabel(b.start_date)} – ${dateLabel(b.end_date)}`
                            : "This month"
                        }
                        edit={() => setEditor({ table: "budgets", item: b })}
                        remove={() => remove("budgets", [b.id])}
                      />
                      <div className="entity-amount">
                        {money(u.remaining)}
                        <small>remaining of {money(u.limit)}</small>
                      </div>
                      <Progress value={(u.used / u.limit) * 100} />
                      <div className="split muted">
                        <span>{money(u.used)} spent</span>
                        <strong>{Math.round((u.used / u.limit) * 100)}%</strong>
                      </div>
                      {u.carried > 0 && (
                        <p className="muted">
                          Includes {money(u.carried)} rollover.
                        </p>
                      )}
                      <p
                        className={
                          "budget-status " + (u.remaining < 0 ? "danger" : "")
                        }
                      >
                        {u.remaining < 0
                          ? "Over budget — time to adjust the plan."
                          : u.used / u.limit > 0.8
                            ? "Approaching your limit. Keep an eye on this one."
                            : "Looking good. Keep your momentum."}
                      </p>
                      <small className="muted">
                        Previous month spent:{" "}
                        {money(
                          spending(
                            inRange(data.transactions, ...previousRange),
                            b.category === "Overall" ? undefined : b.category,
                          ),
                        )}
                      </small>
                    </section>
                  );
                })}
              </div>
              {!data.budgets.length && (
                <Empty
                  action={
                    <Button onClick={() => add("budgets")}>
                      Plan a budget
                    </Button>
                  }
                />
              )}
            </>
          )}
          {page === "Goals" && (
            <>
              <section className="summary-grid three">
                <Metric
                  label="Dreams in progress"
                  value={String(
                    data.goals.filter((g) => (g.saved || 0) < g.target!).length,
                  )}
                  icon={<Target />}
                  detail="A future worth saving for"
                />
                <Metric
                  label="Saved towards goals"
                  value={money(sum(data.goals, "saved"))}
                  icon={<Wallet />}
                  detail="Allocated savings · not additional income"
                />
                <Metric
                  label="Goals achieved"
                  value={String(
                    data.goals.filter((g) => (g.saved || 0) >= g.target!)
                      .length,
                  )}
                  icon={<CheckCircle2 />}
                  detail="Every milestone matters"
                />
              </section>
              <div className="entity-grid">
                {data.goals.map((g) => (
                  <GoalCard
                    key={g.id}
                    goal={g}
                    onFund={() => setFund(g)}
                    onEdit={() => setEditor({ table: "goals", item: g })}
                    onDelete={() => remove("goals", [g.id])}
                  />
                ))}
              </div>
              {!data.goals.length && (
                <Empty
                  action={
                    <Button onClick={() => add("goals")}>Create a goal</Button>
                  }
                />
              )}
            </>
          )}
          {page === "Subscriptions" && (
            <>
              <section className="summary-grid three">
                <Metric
                  label="Monthly equivalent"
                  value={money(
                    data.subscriptions
                      .filter((s) => s.status === "Active")
                      .reduce(
                        (n, s) =>
                          n +
                          s.amount! *
                            (s.frequency === "Yearly"
                              ? 1 / 12
                              : s.frequency === "Weekly"
                                ? 52 / 12
                                : 1),
                        0,
                      ),
                  )}
                  icon={<Repeat />}
                  detail="Normalized across billing frequencies"
                />
                <Metric
                  label="Annual equivalent"
                  value={money(
                    data.subscriptions
                      .filter((s) => s.status === "Active")
                      .reduce(
                        (n, s) =>
                          n +
                          s.amount! *
                            (s.frequency === "Yearly"
                              ? 1
                              : s.frequency === "Weekly"
                                ? 52
                                : 12),
                        0,
                      ),
                  )}
                  icon={<Wallet />}
                  detail="Based on active subscriptions"
                />
                <Metric
                  label="Active subscriptions"
                  value={String(
                    data.subscriptions.filter((s) => s.status === "Active")
                      .length,
                  )}
                  icon={<CheckCircle2 />}
                  detail="Renewals are recorded on sync"
                />
              </section>
              <div className="info-strip">
                <RefreshCw size={19} />
                <span>
                  Due renewals become expenses when you sign in or sync. Each
                  renewal is recorded only once.
                </span>
                <Button
                  onClick={
                    demo
                      ? () =>
                          notice(
                            "Demo renewals are not generated automatically. Connect Supabase to enable recurring processing.",
                          )
                      : reload
                  }
                  disabled={busy}
                >
                  Sync renewals
                </Button>
              </div>
              <div className="entity-grid">
                {data.subscriptions.map((s) => (
                  <section className="card entity-card" key={s.id}>
                    <EntityHeading
                      title={s.name}
                      subtitle={s.category || "Subscription"}
                      icon={<Repeat />}
                      edit={() =>
                        setEditor({ table: "subscriptions", item: s })
                      }
                      remove={() => remove("subscriptions", [s.id])}
                    />
                    <div className="entity-amount">
                      {money(s.amount || 0)}
                      <small>{s.frequency}</small>
                    </div>
                    <div className="split">
                      <span
                        className={
                          "pill " + (s.status === "Cancelled" ? "neutral" : "")
                        }
                      >
                        {s.status}
                      </span>
                      <span className="muted">
                        Next: {dateLabel(s.next_date)}
                      </span>
                    </div>
                    <p className="muted">
                      {s.method} ·{" "}
                      {data.accounts.find((a) => a.id === s.account_id)?.name}
                    </p>
                    {s.notes && <p>{s.notes}</p>}
                    <Button
                      onClick={() =>
                        save("subscriptions", {
                          ...s,
                          status:
                            s.status === "Active" ? "Cancelled" : "Active",
                          next_date:
                            s.status === "Cancelled" && s.next_date! < today()
                              ? nextDate(today(), s.frequency)
                              : s.next_date,
                        }).catch((e) => notice(errorMessage(e)))
                      }
                    >
                      {s.status === "Active" ? "Mark cancelled" : "Mark active"}
                    </Button>
                    <button
                      className="text-link"
                      onClick={() => {
                        changePage("Transactions");
                        setPeriod("This year");
                        setRange(rangeFor("This year"));
                      }}
                    >
                      View transaction history <ChevronRight size={15} />
                    </button>
                  </section>
                ))}
              </div>
              {!data.subscriptions.length && (
                <Empty
                  action={
                    <Button onClick={() => add("subscriptions")}>
                      Add a subscription
                    </Button>
                  }
                />
              )}
            </>
          )}
          {page === "Bills & reminders" && (
            <>
              <section className="summary-grid three">
                <Metric
                  label="Upcoming payments"
                  value={money(sum(upcoming))}
                  icon={<Receipt />}
                  detail={`${upcoming.length} unpaid bills`}
                />
                <Metric
                  label="Overdue"
                  value={money(sum(upcoming.filter((b) => b.date! < today())))}
                  icon={<AlertCircle />}
                  detail="Unpaid bills before today"
                  accent="orange"
                />
                <Metric
                  label="Paid bills"
                  value={money(
                    sum(data.bills.filter((b) => b.status === "Paid")),
                  )}
                  icon={<CheckCircle2 />}
                  detail="Already recorded as expenses"
                />
              </section>
              <div className="entity-grid">
                {[...data.bills]
                  .sort((a, b) => (a.date || "").localeCompare(b.date || ""))
                  .map((b) => (
                    <section className="card entity-card" key={b.id}>
                      <EntityHeading
                        title={b.name}
                        subtitle={b.category || "Bill"}
                        icon={<Receipt />}
                        edit={() =>
                          b.status === "Paid"
                            ? notice(
                                "This bill is already recorded. Edit its expense on the Transactions page.",
                              )
                            : setEditor({ table: "bills", item: b })
                        }
                        remove={() => remove("bills", [b.id])}
                      />
                      <div className="entity-amount">
                        {money(b.amount || 0)}
                      </div>
                      <div className="split">
                        <span
                          className={
                            "pill " +
                            (b.status !== "Paid" && b.date! < today()
                              ? "warning"
                              : "")
                          }
                        >
                          {b.status === "Paid"
                            ? "Paid"
                            : b.date! < today()
                              ? "Overdue"
                              : "Upcoming"}
                        </span>
                        <span className="muted">Due {dateLabel(b.date)}</span>
                      </div>
                      <p className="muted">
                        {b.recurring
                          ? `${b.frequency} recurring bill`
                          : "One-time payment"}
                        {b.reminder_date
                          ? ` · Reminder ${dateLabel(b.reminder_date)}`
                          : ""}
                      </p>
                      {b.status !== "Paid" && (
                        <Button onClick={() => markPaid(b)} disabled={busy}>
                          <Check size={16} />
                          Mark paid & record expense
                        </Button>
                      )}
                    </section>
                  ))}
              </div>
              {!data.bills.length && (
                <Empty
                  action={
                    <Button onClick={() => add("bills")}>Add a bill</Button>
                  }
                />
              )}
            </>
          )}
          {page === "Accounts" && (
            <>
              <div className="info-strip">
                <Landmark size={20} />
                <span>
                  Your accounts are manually managed. Record credit card
                  repayments as transfers to avoid counting purchases twice.
                </span>
              </div>
              <div className="entity-grid">
                {data.accounts.map((a) => (
                  <section className="card entity-card account-card" key={a.id}>
                    <EntityHeading
                      title={a.name}
                      subtitle="Personal account"
                      icon={<Landmark />}
                      edit={() => setEditor({ table: "accounts", item: a })}
                      remove={() => remove("accounts", [a.id])}
                    />
                    <div className="entity-amount">
                      {money(balance(a, data.transactions))}
                      <small>Current balance</small>
                    </div>
                    <div className="account-summary">
                      <span>
                        Income
                        <strong>
                          {money(
                            totals(rows.filter((t) => t.account_id === a.id))
                              .income,
                          )}
                        </strong>
                      </span>
                      <span>
                        Expenses
                        <strong>
                          {money(
                            totals(rows.filter((t) => t.account_id === a.id))
                              .expenses,
                          )}
                        </strong>
                      </span>
                    </div>
                    <details>
                      <summary>
                        Transaction history (
                        {
                          data.transactions.filter(
                            (t) =>
                              t.account_id === a.id ||
                              t.destination_id === a.id,
                          ).length
                        }
                        )
                      </summary>
                      <TransactionList
                        data={data}
                        rows={data.transactions.filter(
                          (t) =>
                            t.account_id === a.id || t.destination_id === a.id,
                        )}
                        edit={(r) =>
                          setEditor({ table: "transactions", item: r })
                        }
                      />
                    </details>
                  </section>
                ))}
              </div>
              {!data.accounts.length && (
                <Empty
                  text="Add your bank account, wallet or cash balance to get started."
                  action={
                    <Button onClick={() => add("accounts")}>
                      Create an account
                    </Button>
                  }
                />
              )}
            </>
          )}
          {page === "stackd AI" && (
            <Assistant data={data} rows={rows} range={range} />
          )}
          {page === "Settings" && (
            <SettingsPage
              data={data}
              demo={demo}
              user={user}
              profile={profile}
              setProfile={setProfile}
              notifyEnabled={notifyEnabled}
              setNotifyEnabled={setNotifyEnabled}
              dark={dark}
              setDark={setDark}
              notice={notice}
              onSetup={() => (configured ? setAuth(true) : setSetup(true))}
              onCategory={() => add("categories")}
              onDeleteCategory={(id) => remove("categories", [id])}
              onAccount={() => changePage("Accounts")}
              onRestore={async (restored) => {
                if (demo) {
                  setData(restored);
                  notice("Backup restored in this temporary demo.");
                } else {
                  await rpc("restore_backup", { payload: restored });
                  setData(await readData());
                  notice("Backup restored securely.");
                }
              }}
              onDeleteAccount={() =>
                setConfirm({
                  text: "Permanently delete your account and all financial records? Export a backup first. This cannot be undone.",
                  run: async () => {
                    if (demo) {
                      setData(emptyData());
                      notice("Demo data cleared.");
                    } else {
                      await deleteAccountFiles(user!.id);
                      await rpc("delete_my_account");
                      await supabase!.auth.signOut();
                    }
                  },
                })
              }
              install={install}
              onInstall={async () => {
                await install.prompt();
                setInstall(null);
              }}
            />
          )}
        </div>
      </main>
      <nav className="bottom-nav">
        {[
          ["Overview", LayoutDashboard],
          ["Transactions", ArrowLeftRight],
          ["Add", Plus],
          ["Budgets", ChartNoAxesCombined],
          ["More", Menu],
        ].map(([n, I]) => {
          const Icon = I as typeof Plus;
          return (
            <button
              key={String(n)}
              className={
                (page === n ? "active " : "") + (n === "Add" ? "quick-add" : "")
              }
              onClick={() =>
                n === "Add"
                  ? add("transactions", "expense")
                  : n === "More"
                    ? setMobile(true)
                    : changePage(String(n))
              }
            >
              <Icon size={21} />
              <span>{String(n)}</span>
            </button>
          );
        })}
      </nav>
      {editor && (
        <Editor
          table={editor.table}
          item={editor.item}
          type={editor.type}
          daily={editor.daily}
          data={data}
          demo={demo}
          userId={user?.id}
          onClose={() => setEditor(null)}
          onSave={async (item) => {
            await save(editor.table, item);
            setEditor(null);
          }}
        />
      )}
      {fund && (
        <Modal title={`Save for ${fund.name}`} onClose={() => setFund(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const delta =
                Number(f.get("amount")) *
                (f.get("direction") === "withdraw" ? -1 : 1);
              setBusy(true);
              try {
                if ((fund.saved || 0) + delta < 0)
                  throw new Error(
                    "You cannot withdraw more than the saved amount.",
                  );
                if (demo)
                  await save("goals", {
                    ...fund,
                    saved: (paise(fund.saved || 0) + paise(delta)) / 100,
                  });
                else {
                  await rpc("fund_goal", { goal: fund.id, delta });
                  setData(await readData());
                }
                setFund(null);
                notice("Goal savings updated.");
              } catch (e) {
                notice(errorMessage(e));
              } finally {
                setBusy(false);
              }
            }}
          >
            <p className="muted">
              This allocates existing savings to a goal. It does not create
              income or move money between accounts.
            </p>
            <div className="form-grid">
              <Field label="Action">
                <select name="direction">
                  <option value="add">Add savings</option>
                  <option value="withdraw">Withdraw savings</option>
                </select>
              </Field>
              <Field label="Amount (₹)">
                <input
                  autoFocus
                  name="amount"
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  max="9999999999"
                />
              </Field>
            </div>
            <p>
              Currently saved: <strong>{money(fund.saved || 0)}</strong>
            </p>
            <div className="modal-footer">
              <Button onClick={() => setFund(null)}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={busy}>
                Update savings
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {confirm && (
        <Modal title="Please confirm" onClose={() => setConfirm(null)}>
          <p>{confirm.text}</p>
          <div className="modal-footer">
            <Button onClick={() => setConfirm(null)}>Cancel</Button>
            <Button
              variant="danger-btn"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await confirm.run();
                  setConfirm(null);
                } catch (e) {
                  notice(errorMessage(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              Confirm
            </Button>
          </div>
        </Modal>
      )}
      {setup && (
        <Modal
          title="Your personal workspace awaits"
          onClose={() => setSetup(false)}
        >
          <div className="setup-icon">
            <ShieldCheck size={34} />
          </div>
          <p>
            Connect Supabase to save your finances securely across devices. The
            demo is temporary and uses sample data.
          </p>
          <ol className="setup-steps">
            <li>Create a Supabase project.</li>
            <li>
              Run <code>supabase/migrations/001_spendrova.sql</code> and{" "}
              <code>002_backup.sql</code> in its SQL editor.
            </li>
            <li>
              Copy <code>.env.example</code> to <code>.env</code> and add your
              project URL and publishable key.
            </li>
            <li>
              Set the app URL in Supabase Authentication, restart the app, then
              sign up.
            </li>
          </ol>
          <p className="muted">
            Never use a service-role key in the app. Full instructions are in
            README.md.
          </p>
          <div className="modal-footer">
            <Button variant="primary" onClick={() => setSetup(false)}>
              Keep exploring
            </Button>
          </div>
        </Modal>
      )}
      {auth && (
        <Auth
          onClose={() => setAuth(false)}
          onSetup={() => {
            setAuth(false);
            setSetup(true);
          }}
          notice={notice}
          signedIn={!!user}
        />
      )}
      {notifications && (
        <Modal
          title="A little heads-up"
          onClose={() => setNotifications(false)}
        >
          <p className="muted">
            In-app reminders appear when you open stackd.{" "}
            {notifyEnabled
              ? "Notifications are enabled."
              : "Notifications are paused in settings."}
          </p>
          {notifyEnabled ? (
            <>
              {upcoming
                .filter((b) => !b.reminder_date || b.reminder_date <= today())
                .map((b) => (
                  <div className="upcoming-row" key={b.id}>
                    <span className="category-icon">
                      <Bell size={18} />
                    </span>
                    <div>
                      <strong>{b.name}</strong>
                      <small>
                        {b.date! < today() ? "Overdue" : "Due"}{" "}
                        {dateLabel(b.date)}
                      </small>
                    </div>
                    <strong>{money(b.amount || 0)}</strong>
                  </div>
                ))}
              {data.subscriptions
                .filter(
                  (s) =>
                    s.status === "Active" &&
                    s.next_date! <= nextDate(today(), "Weekly"),
                )
                .map((s) => (
                  <div className="upcoming-row" key={s.id}>
                    <Repeat size={20} />
                    <div>
                      <strong>{s.name} renewal</strong>
                      <small>{dateLabel(s.next_date)}</small>
                    </div>
                    <strong>{money(s.amount || 0)}</strong>
                  </div>
                ))}
              {!upcoming.length && !data.subscriptions.length && (
                <Empty
                  title="You’re all caught up"
                  text="Add bills and subscriptions to get reminders here."
                />
              )}
            </>
          ) : (
            <Empty title="Reminders paused" text="Turn them on in Settings." />
          )}
        </Modal>
      )}
      {celebration && (
        <ExpenseCelebration
          {...celebration}
          demo={demo}
          onClose={() => setCelebration(null)}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={19} />
          {toast}
          <button
            onClick={() => setToast("")}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

function errorMessage(e: unknown) {
  return e instanceof Error
    ? e.message
    : (e as { message?: string })?.message ||
        "Something went wrong. Please try again.";
}
async function deleteAccountFiles(userId: string) {
  for (;;) {
    const { data, error } = await supabase!.storage
      .from("receipts")
      .list(userId, { limit: 100 });
    if (error) throw error;
    if (!data?.length) break;
    const result = await supabase!.storage
      .from("receipts")
      .remove(data.map((f) => `${userId}/${f.name}`));
    if (result.error) throw result.error;
  }
}
function CardHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="card-heading">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
function Metric({
  label,
  value,
  icon,
  detail,
  accent = "green",
}: {
  label: string;
  value: string;
  icon: ReactNode;
  detail: string;
  accent?: string;
}) {
  return (
    <div className="metric card">
      <div className="metric-top">
        <span>{label}</span>
        <span className={"metric-icon " + accent}>{icon}</span>
      </div>
      <strong>{value}</strong>
      <span className="metric-detail">{detail}</span>
    </div>
  );
}
function EntityHeading({
  icon,
  title,
  subtitle,
  edit,
  remove,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  edit: () => void;
  remove: () => void;
}) {
  return (
    <div className="entity-heading">
      <span className="category-icon">{icon}</span>
      <div>
        <h3>{title}</h3>
        <small>{subtitle}</small>
      </div>
      <div className="row-actions">
        <button
          className="icon-btn"
          aria-label={`Edit ${title}`}
          onClick={edit}
        >
          <Pencil size={16} />
        </button>
        <button
          className="icon-btn"
          aria-label={`Delete ${title}`}
          onClick={remove}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
function chartData(rows: RecordItem[], start: string, end: string) {
  const days =
    Math.round(
      (new Date(end).getTime() - new Date(start).getTime()) / 86400000,
    ) + 1;
  const monthly = days > 62;
  const map = new Map<string, RecordItem[]>();
  const d = new Date(start + "T12:00:00");
  for (let i = 0; i < Math.min(days, 3700); i++) {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const key = monthly ? iso.slice(0, 7) : iso;
    map.set(key, []);
    d.setDate(d.getDate() + 1);
  }
  for (const r of rows) {
    const k = monthly ? r.date!.slice(0, 7) : r.date!;
    map.get(k)?.push(r);
  }
  return Array.from(map, ([date, r]) => ({
    name: new Date(
      (monthly ? date + "-01" : date) + "T12:00:00",
    ).toLocaleDateString(
      "en-IN",
      monthly ? { month: "short" } : { day: "2-digit", month: "short" },
    ),
    ...totals(r),
  }));
}
function CashChart({
  rows,
  start,
  end,
  bar = false,
}: {
  rows: RecordItem[];
  start: string;
  end: string;
  bar?: boolean;
}) {
  if (!rows.length)
    return (
      <Empty
        title="Your story starts here"
        text="Add transactions to see your cash flow."
      />
    );
  const points = chartData(rows, start, end);
  return (
    <div
      className="chart"
      role="img"
      aria-label="Income and expenses chart for the selected period"
    >
      <ResponsiveContainer width="100%" height="100%">
        {bar ? (
          <BarChart data={points}>
            <CartesianGrid
              strokeDasharray="3 5"
              vertical={false}
              stroke="var(--line)"
            />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              minTickGap={25}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
              axisLine={false}
              tickLine={false}
              width={45}
              tick={{ fontSize: 12 }}
            />
            <Tooltip formatter={(v) => money(Number(v))} />
            <Bar
              dataKey="income"
              fill="#30E48D"
              radius={[4, 4, 0, 0]}
              name="Income"
            />
            <Bar
              dataKey="expenses"
              fill="#C8F53C"
              radius={[4, 4, 0, 0]}
              name="Expenses"
            />
          </BarChart>
        ) : (
          <AreaChart data={points}>
            <defs>
              <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#30E48D" stopOpacity={0.16} />
                <stop offset="100%" stopColor="#30E48D" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 5"
              vertical={false}
              stroke="var(--line)"
            />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              minTickGap={32}
              tick={{ fontSize: 12, fill: "#8b9499" }}
            />
            <YAxis
              tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
              axisLine={false}
              tickLine={false}
              width={45}
              tick={{ fontSize: 12, fill: "#8b9499" }}
            />
            <Tooltip
              formatter={(v) => money(Number(v))}
              contentStyle={{ borderRadius: 12, border: "1px solid #e4e9e6" }}
            />
            <Area
              type="monotone"
              dataKey="income"
              stroke="#30E48D"
              fill="url(#incomeFill)"
              strokeWidth={2.5}
              name="Income"
            />
            <Area
              type="monotone"
              dataKey="expenses"
              stroke="#C8F53C"
              fill="transparent"
              strokeWidth={2.5}
              name="Expenses"
            />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
function CategoryChart({ rows }: { rows: RecordItem[] }) {
  const groups = Array.from(
    new Set(
      rows
        .filter((r) => r.type === "expense" || r.type === "refund")
        .map((r) => r.category || "Other"),
    ),
  )
    .map((name) => ({ name, value: spending(rows, name) }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value);
  const total = groups.reduce((s, c) => s + c.value, 0);
  return groups.length ? (
    <>
      <div className="donut">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={groups}
              dataKey="value"
              innerRadius="72%"
              outerRadius="94%"
              paddingAngle={4}
              stroke="none"
              cornerRadius={5}
            >
              {groups.map((c, i) => (
                <Cell key={c.name} fill={palette[i % palette.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v) => money(Number(v))} />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <small>Total spending</small>
          <strong>{money(total)}</strong>
        </div>
      </div>
      <div className="category-legend">
        {groups.slice(0, 4).map((c, i) => (
          <div key={c.name}>
            <span>
              <i style={{ background: palette[i] }} />
              {c.name}
            </span>
            <strong>{Math.round((c.value / total) * 100)}%</strong>
          </div>
        ))}
      </div>
      {groups.length > 4 && (
        <small className="muted">
          + {groups.length - 4} more categories shown in chart
        </small>
      )}
    </>
  ) : (
    <Empty
      title="A clean slate"
      text="Your expense categories will appear here."
    />
  );
}
function TransactionList({
  rows,
  data,
  edit,
}: {
  rows: RecordItem[];
  data: Data;
  edit: (r: RecordItem) => void;
}) {
  return rows.length ? (
    <div className="transaction-list">
      <div className="transaction-list-header">
        <span>Transaction</span>
        <span>Category</span>
        <span>Amount</span>
      </div>
      {rows.map((r) => {
        const I = categoryIcon(r.category);
        return (
          <button
            className="transaction-row"
            key={r.id}
            onClick={() => edit(r)}
          >
            <span
              className={
                "category-icon " + (r.type === "income" ? "income" : "")
              }
            >
              <I size={18} />
            </span>
            <span className="transaction-description">
              <strong>{r.name}</strong>
              <small>
                {dateLabel(r.date)}{" "}
                <span>
                  ·{" "}
                  {r.method ||
                    data.accounts.find((a) => a.id === r.account_id)?.name}
                </span>
              </small>
            </span>
            <span className="category-label">{r.category}</span>
            <strong
              className={
                r.type === "income" || r.type === "refund" ? "positive" : ""
              }
            >
              {r.type === "income" || r.type === "refund"
                ? "+"
                : r.type === "transfer"
                  ? ""
                  : "−"}
              {money(r.amount || 0)}
            </strong>
          </button>
        );
      })}
    </div>
  ) : (
    <Empty
      title="Nothing here just yet"
      text="Your transactions for this period will appear here."
    />
  );
}
function GoalCard({
  goal: g,
  compact = false,
  onFund,
  onEdit,
  onDelete,
}: {
  goal: RecordItem;
  compact?: boolean;
  onFund: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  const pct = ((g.saved || 0) / g.target!) * 100;
  const months = Math.max(
    1,
    Math.ceil((new Date(g.date!).getTime() - Date.now()) / (30.44 * 86400000)),
  );
  return (
    <section className={compact ? "mini-goal" : "card entity-card goal-card"}>
      <div className="goal-top">
        <span className="goal-icon">{g.icon || "◈"}</span>
        {!compact && (
          <div className="row-actions">
            <button
              className="icon-btn"
              aria-label={`Edit ${g.name}`}
              onClick={onEdit}
            >
              <Pencil size={16} />
            </button>
            <button
              className="icon-btn"
              aria-label={`Delete ${g.name}`}
              onClick={onDelete}
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
        <span className="goal-percent">{Math.round(pct)}%</span>
      </div>
      <h3>{g.name}</h3>
      {!compact && (
        <p className="muted">{g.notes || "A little closer, every day."}</p>
      )}
      <div className="goal-values">
        <strong>{money(g.saved || 0)}</strong>
        <span>of {money(g.target || 0)}</span>
      </div>
      <Progress value={pct} />
      {!compact && (
        <>
          <p className="muted">Target: {dateLabel(g.date)}</p>
          <div className="milestones">
            {[25, 50, 75, 100].map((n) => (
              <span key={n} className={pct >= n ? "achieved" : ""}>
                {pct >= n ? "✓ " : ""}
                {n}%
              </span>
            ))}
          </div>
          <p className="goal-guidance">
            {pct >= 100
              ? "You did it. A milestone worth celebrating!"
              : g.date! < today()
                ? "Your target date has passed. Update your plan when you’re ready."
                : `${money(Math.max(0, g.target! - (g.saved || 0)) / months)} per month to reach your target date.`}
          </p>
        </>
      )}
      <button className={compact ? "text-link" : "btn"} onClick={onFund}>
        <Plus size={15} />
        {pct >= 100 ? "Manage savings" : "Add to this goal"}
      </button>
    </section>
  );
}

function Editor({
  table,
  item,
  type,
  daily=false,
  data,
  demo,
  userId,
  onClose,
  onSave,
}: {
  table: Table;
  item?: RecordItem;
  type?: Kind;
  daily?: boolean;
  data: Data;
  demo: boolean;
  userId?: string;
  onClose: () => void;
  onSave: (r: RecordItem) => Promise<void>;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [typeChosen, setTypeChosen] = useState(
    !!item || daily || table !== "transactions",
  );
  const [kind, setKind] = useState<Kind>(item?.type || type || "expense"),
    [recurring, setRecurring] = useState(item?.recurring ?? daily),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  const isTx = table === "transactions",
    hasAccount = isTx || table === "subscriptions" || table === "bills";
  const label = {
    transactions: "transaction",
    accounts: "account",
    categories: "category",
    budgets: "budget",
    goals: "goal",
    subscriptions: "subscription",
    bills: "bill",
  }[table];
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const f = new FormData(e.currentTarget);
      const str = (k: string) => String(f.get(k) || "");
      const num = (k: string) => Number(f.get(k) || 0);
      const record: RecordItem = {
        id: item?.id || crypto.randomUUID(),
        name: str("name").trim(),
      };
      if (!record.name) throw new Error("Please enter a name.");
      if (table !== "accounts" && table !== "categories" && table !== "goals")
        record.amount = num("amount");
      if (table === "accounts") record.opening_balance = num("opening_balance");
      if (table === "goals") {
        record.target = num("target");
        record.saved = item?.saved || num("saved");
        record.date = str("date");
        record.icon = str("icon");
      }
      if (table !== "categories")
        record.notes = isTx ? (item?.notes || (daily ? "Scheduled daily estimate" : undefined)) : str("notes");
      if (hasAccount) {
        record.account_id = str("account_id");
        if (!record.account_id) throw new Error("Add an account first.");
        record.method = str("method");
        record.category = str("category");
      }
      if (isTx) {
        record.type = kind;
        record.date = str("date");
        record.subcategory = str("subcategory");
        record.recurring = recurring;
        record.frequency = daily ? "Daily" : str("frequency") || "Monthly";
        record.next_date = recurring
          ? item?.next_date || (item && !item.recurring && record.frequency==="Daily" ? today() : nextDate(record.date, record.frequency))
          : undefined;
        if (kind === "transfer") {
          record.destination_id = str("destination_id");
          if (!record.destination_id)
            throw new Error("Choose a destination account.");
          if (record.account_id === record.destination_id)
            throw new Error("Choose two different accounts for a transfer.");
        }
        record.receipt = item?.receipt;
      }
      if (table === "budgets") {
        record.category = str("category");
        record.start_date = str("start_date") || undefined;
        record.end_date = str("end_date") || undefined;
        record.rollover = f.get("rollover") === "on";
        if (
          !!record.start_date !== !!record.end_date ||
          (record.start_date && record.end_date! < record.start_date)
        )
          throw new Error(
            "Choose a valid start and end date, or leave both blank.",
          );
      }
      if (table === "subscriptions") {
        record.frequency = str("frequency");
        record.next_date = str("next_date");
        record.status = str("status");
      }
      if (table === "bills") {
        record.date = str("date");
        record.reminder_date = str("reminder_date") || undefined;
        record.status = item?.status || "Pending";
        record.recurring = recurring;
        record.frequency = str("frequency") || "Monthly";
      }
      for (const k of [
        "amount",
        "target",
        "saved",
        "opening_balance",
      ] as const) {
        const n = record[k];
        if (
          n !== undefined &&
          (!Number.isFinite(n) ||
            Math.abs(n) > 9999999999 ||
            Math.abs(n * 100 - Math.round(n * 100)) > 0.0001)
        )
          throw new Error(
            "Enter valid amounts with at most two decimal places.",
          );
      }
      await onSave(record);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };
  const options = (values: string[]) =>
    values.map((v) => <option key={v}>{v}</option>);
  const accountSelect = (
    <select
      name="account_id"
      required
      defaultValue={item?.account_id || data.accounts[0]?.id}
    >
      {data.accounts.map((a) => (
        <option value={a.id} key={a.id}>
          {a.name}
        </option>
      ))}
    </select>
  );
  return (
    <Modal
      sheet={isTx}
      title={
        isTx && !typeChosen
          ? "What are we stacking?"
          : `${item ? "Edit" : "Add"} ${isTx ? kind : label}`
      }
      onClose={onClose}
    >
      <form ref={formRef} onSubmit={onSubmit}>
        {isTx && !daily && (
          <div
            className={typeChosen ? "segmented" : "segmented sk-type-picker"}
          >
            {(["expense", "income", "refund", "transfer"] as Kind[]).map(
              (t) => (
                <button
                  type="button"
                  key={t}
                  className={typeChosen && kind === t ? "selected" : ""}
                  aria-pressed={typeChosen && kind === t}
                  onClick={() => {
                    setKind(t);
                    setTypeChosen(true);
                  }}
                >
                  {t}
                </button>
              ),
            )}
          </div>
        )}
        {typeChosen && (
          <div className="sk-editor-details">
            {daily&&<p className="sk-daily-hint">One estimated expense per day. Catches up when you open or sync. Don’t log the same spending twice.</p>}
            {kind === "transfer" && isTx && (
              <p className="info-inline">Move money between your accounts.</p>
            )}
            {kind === "refund" && isTx && (
              <p className="info-inline">Money back. Spending adjusted.</p>
            )}
            <div className="form-grid">
              <Field
                label={
                  isTx
                    ? kind === "income"
                      ? "Income source"
                      : "Merchant / description"
                    : "Name"
                }
                wide
              >
                <input
                  name="name"
                  autoFocus
                  required
                  maxLength={120}
                  defaultValue={item?.name || (daily ? "Daily spending" : "")}
                  placeholder={
                    isTx ? "What was it for?" : `Give your ${label} a name`
                  }
                />
              </Field>
              {table !== "categories" &&
                table !== "accounts" &&
                table !== "goals" && (
                  <Field label="Amount (₹)">
                    <input
                      name="amount"
                      type="number"
                      min="0.01"
                      step="0.01"
                      max="9999999999"
                      required
                      defaultValue={item?.amount ?? (daily ? 1000 : undefined)}
                      placeholder="0.00"
                    />
                  </Field>
                )}
              {(isTx || table === "goals" || table === "bills") && (
                <Field
                  label={
                    table === "goals"
                      ? "Target date"
                      : table === "bills"
                        ? "Due date"
                        : "Transaction date"
                  }
                >
                  <input
                    name="date"
                    type="date"
                    required
                    defaultValue={item?.date || today()}
                  />
                </Field>
              )}
              {hasAccount && (
                <>
                  <Field label="Category">
                    <select
                      key={kind}
                      name="category"
                      defaultValue={
                        item?.category ||
                        (kind === "income"
                          ? "Salary"
                          : table === "subscriptions"
                            ? "Subscriptions"
                            : "Other")
                      }
                    >
                      {options([
                        ...new Set([
                          ...(kind === "income" && isTx
                            ? incomeCategories
                            : categories),
                          ...data.categories.map((c) => c.name),
                        ]),
                      ])}
                    </select>
                  </Field>
                  <Field label="Payment method">
                    <select name="method" defaultValue={item?.method || "UPI"}>
                      {options(methods)}
                    </select>
                  </Field>
                  <Field
                    label={
                      kind === "transfer" && isTx ? "From account" : "Account"
                    }
                  >
                    {accountSelect}
                  </Field>
                </>
              )}
              {isTx && (
                <>
                  {kind === "transfer" ? (
                    <Field label="To account">
                      <select
                        name="destination_id"
                        required
                        defaultValue={item?.destination_id || ""}
                      >
                        <option value="" disabled>
                          Select account
                        </option>
                        {data.accounts.map((a) => (
                          <option value={a.id} key={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </Field>
                  ) : (
                    <Field label="Subcategory (optional)">
                      <input
                        name="subcategory"
                        maxLength={100}
                        defaultValue={item?.subcategory}
                        placeholder="e.g. Lunch, coffee"
                      />
                    </Field>
                  )}
                </>
              )}
              {table === "accounts" && (
                <Field label="Opening balance (₹)" wide>
                  <input
                    name="opening_balance"
                    type="number"
                    step="0.01"
                    min="-9999999999"
                    max="9999999999"
                    defaultValue={item?.opening_balance || 0}
                  />
                </Field>
              )}
              {table === "goals" && (
                <>
                  <Field label="Target amount (₹)">
                    <input
                      name="target"
                      type="number"
                      min="0.01"
                      max="9999999999"
                      step="0.01"
                      required
                      defaultValue={item?.target}
                    />
                  </Field>
                  {!item && (
                    <Field label="Already saved (₹)">
                      <input
                        name="saved"
                        type="number"
                        min="0"
                        max="9999999999"
                        step="0.01"
                        defaultValue="0"
                      />
                    </Field>
                  )}
                  <Field label="Goal icon">
                    <select name="icon" defaultValue={item?.icon || "◈"}>
                      {options(["◈", "✈", "⌂", "☀", "♧", "★"])}
                    </select>
                  </Field>
                </>
              )}
              {table === "budgets" && (
                <>
                  <Field label="Budget category">
                    <select
                      name="category"
                      defaultValue={item?.category || "Overall"}
                    >
                      {options([
                        "Overall",
                        ...categories,
                        ...data.categories.map((c) => c.name),
                      ])}
                    </select>
                  </Field>
                  <Field label="Period start (optional)">
                    <input
                      name="start_date"
                      type="date"
                      defaultValue={item?.start_date}
                    />
                  </Field>
                  <Field label="Period end (optional)">
                    <input
                      name="end_date"
                      type="date"
                      defaultValue={item?.end_date}
                    />
                  </Field>
                  <label className="check-field wide">
                    <input
                      type="checkbox"
                      name="rollover"
                      defaultChecked={item?.rollover}
                    />
                    Carry unused budget from the previous period
                  </label>
                </>
              )}
              {table === "subscriptions" && (
                <>
                  <Field label="Next renewal date">
                    <input
                      name="next_date"
                      type="date"
                      required
                      defaultValue={item?.next_date || today()}
                    />
                  </Field>
                  <Field label="Status">
                    <select
                      name="status"
                      defaultValue={item?.status || "Active"}
                    >
                      {options(["Active", "Cancelled"])}
                    </select>
                  </Field>
                </>
              )}
              {table === "bills" && (
                <Field label="Reminder date (optional)">
                  <input
                    name="reminder_date"
                    type="date"
                    defaultValue={item?.reminder_date}
                  />
                </Field>
              )}
              {(isTx || table === "bills") && (
                <label className="check-field wide">
                  <input
                    type="checkbox"
                    checked={recurring}
                    onChange={(e) => setRecurring(e.target.checked)}
                  />
                  Make this a recurring {label}
                </label>
              )}
              {!daily && (recurring || table === "subscriptions") && (
                <Field label="Frequency">
                  <select
                    name="frequency"
                    defaultValue={item?.frequency || (daily ? "Daily" : "Monthly")}
                  >
                    {options(isTx && kind==="expense" ? ["Daily","Weekly", "Monthly", "Yearly"] : ["Weekly", "Monthly", "Yearly"])}
                  </select>
                </Field>
              )}
              {table !== "categories" && !isTx && (
                <Field label="Notes (optional)" wide>
                  <textarea
                    name="notes"
                    rows={2}
                    maxLength={2000}
                    defaultValue={item?.notes}
                    placeholder="Anything you’d like to remember…"
                  />
                </Field>
              )}
            </div>
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            {isTx && !item && (
              <div className="sk-expense-slide">
                <SlideAction
                  label="Slide to stack it"
                  disabled={saving}
                  onConfirm={() => formRef.current?.requestSubmit()}
                />
              </div>
            )}
            <div className="modal-footer">
              <Button onClick={onClose} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? "Saving…" : item ? "Save changes" : `Add ${label}`}
              </Button>
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}

async function downloadFile(content: BlobPart, name: string, type: string) {
  if (isNative()) {
    try {
      await shareNativeFile(new Blob([content], { type }), name);
    } catch (e) {
      window.alert(errorMessage(e));
    }
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function exportTransactions(
  rows: RecordItem[],
  data: Data,
  format: string,
) {
  const values = rows.map((r) => ({
    Date: r.date!.split("-").reverse().join("/"),
    Description: r.name,
    Category: r.category || "",
    Method: r.method || "",
    Account: data.accounts.find((a) => a.id === r.account_id)?.name || "",
    Amount_INR: r.amount || 0,
    Type: r.type || "",
    Notes: r.notes || "",
  }));
  if (format === "CSV") {
    const safe = (v: unknown) =>
      '"' +
      String(
        typeof v === "string" && /^[=+@\-\t\r]/.test(v) ? "'" + v : v,
      ).replaceAll('"', '""') +
      '"';
    downloadFile(
      "\uFEFF" +
        [
          Object.keys(
            values[0] || {
              Date: "",
              Description: "",
              Category: "",
              Method: "",
              Account: "",
              Amount_INR: 0,
              Type: "",
              Notes: "",
            },
          ),
          ...values.map(Object.values),
        ]
          .map((row) => row.map(safe).join(","))
          .join("\r\n"),
      "stackd-transactions.csv",
      "text/csv;charset=utf-8",
    );
  } else if (format === "Excel") {
    const { excelWorkbook } = await import("./export");
    const bytes = excelWorkbook(rows, data);
    downloadFile(
      bytes as BlobPart,
      "stackd-transactions.xlsx",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
  } else {
    await printReport();
  }
}
function Transactions({
  rows,
  data,
  onEdit,
  onDelete,
  notice,
  incomeOnly,
}: {
  rows: RecordItem[];
  data: Data;
  onEdit: (r: RecordItem) => void;
  onDelete: (ids: string[]) => void;
  notice: (s: string) => void;
  incomeOnly: boolean;
}) {
  const [search, setSearch] = useState(""),
    [cat, setCat] = useState("All categories"),
    [method, setMethod] = useState("All methods"),
    [kind, setKind] = useState("All types"),
    [sort, setSort] = useState("date-desc"),
    [page, setPage] = useState(1),
    [selected, setSelected] = useState<string[]>([]),
    [exporting, setExporting] = useState(false);
  const filtered = rows
    .filter(
      (r) =>
        (!search ||
          [r.name, r.notes, r.category]
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase())) &&
        (cat === "All categories" || r.category === cat) &&
        (method === "All methods" || r.method === method) &&
        (kind === "All types" || r.type === kind),
    )
    .sort((a, b) =>
      sort.startsWith("amount")
        ? ((a.amount || 0) - (b.amount || 0)) * (sort.endsWith("desc") ? -1 : 1)
        : (a.date || "").localeCompare(b.date || "") *
          (sort.endsWith("desc") ? -1 : 1),
    );
  const pages = Math.max(1, Math.ceil(filtered.length / 10)),
    current = Math.min(page, pages),
    shown = filtered.slice((current - 1) * 10, current * 10);
  useEffect(() => setPage(1), [search, cat, method, kind]);
  return (
    <section className="card transactions-page">
      <div className="table-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            aria-label="Search transactions"
            placeholder="Search your transactions…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="export-actions">
          <select
            aria-label="Export format"
            defaultValue=""
            disabled={exporting}
            onChange={async (e) => {
              const format = e.target.value;
              if (!format) return;
              e.target.value = "";
              setExporting(true);
              try {
                await exportTransactions(filtered, data, format);
                notice(
                  format === "PDF"
                    ? "Choose “Save as PDF” in the print dialog."
                    : "Export ready.",
                );
              } catch (e) {
                notice(errorMessage(e));
              } finally {
                setExporting(false);
              }
            }}
          >
            <option value="" disabled>
              {exporting ? "Preparing…" : "Export transactions"}
            </option>
            <option>CSV</option>
            <option>Excel</option>
            <option>PDF</option>
          </select>
        </div>
      </div>
      <div className="table-filters">
        <select
          aria-label="Filter category"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
        >
          <option>All categories</option>
          {[...new Set(rows.map((r) => r.category))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Filter payment method"
          value={method}
          onChange={(e) => setMethod(e.target.value)}
        >
          <option>All methods</option>
          {methods.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        {!incomeOnly && (
          <select
            aria-label="Filter transaction type"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <option>All types</option>
            {["expense", "income", "refund", "transfer"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        )}
        <select
          aria-label="Sort transactions"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="date-desc">Newest first</option>
          <option value="date-asc">Oldest first</option>
          <option value="amount-desc">Amount: high to low</option>
          <option value="amount-asc">Amount: low to high</option>
        </select>
        {selected.length > 0 && (
          <Button
            variant="danger-btn"
            onClick={() => {
              onDelete(selected);
              setSelected([]);
            }}
          >
            <Trash2 size={16} />
            Delete {selected.length}
          </Button>
        )}
      </div>
      <div className="print-heading">
        <h1>stackd · Transaction report</h1>
        <p>Currency: INR · Generated {dateLabel(today())}</p>
      </div>
      {filtered.length ? (
        <>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th className="no-print">
                    <input
                      type="checkbox"
                      aria-label="Select current page"
                      checked={
                        shown.length > 0 &&
                        shown.every((r) => selected.includes(r.id))
                      }
                      onChange={(e) =>
                        setSelected(
                          e.target.checked
                            ? [
                                ...new Set([
                                  ...selected,
                                  ...shown.map((r) => r.id),
                                ]),
                              ]
                            : selected.filter(
                                (id) => !shown.some((r) => r.id === id),
                              ),
                        )
                      }
                    />
                  </th>
                  <th>
                    <button
                      onClick={() =>
                        setSort(sort === "date-desc" ? "date-asc" : "date-desc")
                      }
                    >
                      Date <ChevronDown size={13} />
                    </button>
                  </th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Payment / account</th>
                  <th>Type</th>
                  <th className="align-right">
                    <button
                      onClick={() =>
                        setSort(
                          sort === "amount-desc" ? "amount-asc" : "amount-desc",
                        )
                      }
                    >
                      Amount <ChevronDown size={13} />
                    </button>
                  </th>
                  <th className="no-print">Actions</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td className="no-print">
                      <input
                        type="checkbox"
                        aria-label={`Select ${r.name}`}
                        checked={selected.includes(r.id)}
                        onChange={(e) =>
                          setSelected(
                            e.target.checked
                              ? [...selected, r.id]
                              : selected.filter((id) => id !== r.id),
                          )
                        }
                      />
                    </td>
                    <td className="nowrap">{dateLabel(r.date)}</td>
                    <td>
                      <strong>{r.name}</strong>
                      {r.notes && (
                        <small className="table-note">{r.notes}</small>
                      )}
                    </td>
                    <td>
                      <span className="category-label">{r.category}</span>
                    </td>
                    <td>
                      {r.method}
                      <small className="table-note">
                        {data.accounts.find((a) => a.id === r.account_id)?.name}
                      </small>
                    </td>
                    <td>
                      <span
                        className={
                          "pill " + (r.type === "expense" ? "neutral" : "")
                        }
                      >
                        {r.type}
                      </span>
                    </td>
                    <td
                      className={
                        "align-right nowrap " +
                        (r.type === "income" || r.type === "refund"
                          ? "positive"
                          : "")
                      }
                    >
                      {r.type === "income" || r.type === "refund"
                        ? "+"
                        : r.type === "expense"
                          ? "−"
                          : ""}
                      {money(r.amount || 0)}
                    </td>
                    <td className="no-print">
                      <div className="row-actions">
                        <button
                          className="icon-btn"
                          aria-label={`Edit ${r.name}`}
                          onClick={() => onEdit(r)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="icon-btn"
                          aria-label={`Delete ${r.name}`}
                          onClick={() => onDelete([r.id])}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pagination">
            <span>
              {filtered.length} transactions · page {current} of {pages}
            </span>
            <div>
              <Button
                disabled={current === 1}
                onClick={() => setPage(current - 1)}
              >
                Previous
              </Button>
              <Button
                disabled={current === pages}
                onClick={() => setPage(current + 1)}
              >
                Next
              </Button>
            </div>
          </div>
          <div className="print-only">
            <p>All filtered transactions</p>
            {filtered.map((r) => (
              <p key={r.id}>
                {r.date!.split("-").reverse().join("/")} · {r.name} ·{" "}
                {r.category} · {r.method} ·{" "}
                {data.accounts.find((a) => a.id === r.account_id)?.name} ·{" "}
                {r.type} · {money(r.amount || 0)}
              </p>
            ))}
          </div>
        </>
      ) : (
        <Empty
          title="No transactions found"
          text="Try another filter or add your first transaction."
        />
      )}
    </section>
  );
}

function Analytics({
  rows,
  data,
  range,
}: {
  rows: RecordItem[];
  data: Data;
  range: [string, string];
}) {
  const [category, setCategory] = useState("All categories"),
    [granularity, setGranularity] = useState("Daily");
  const filtered = rows.filter(
      (r) => category === "All categories" || r.category === category,
    ),
    s = totals(filtered);
  const duration = Math.max(
    1,
    Math.floor(
      (new Date(range[1]).getTime() - new Date(range[0]).getTime()) / 86400000,
    ) + 1,
  );
  const priorEnd = new Date(range[0] + "T12:00:00");
  priorEnd.setDate(priorEnd.getDate() - 1);
  const priorStart = new Date(priorEnd);
  priorStart.setDate(priorStart.getDate() - duration + 1);
  const p = totals(
    inRange(
      data.transactions,
      priorStart.toISOString().slice(0, 10),
      priorEnd.toISOString().slice(0, 10),
    ).filter((r) => category === "All categories" || r.category === category),
  );
  const growth = (a: number, b: number) =>
    b ? `${(((a - b) / Math.abs(b)) * 100).toFixed(1)}%` : "No prior activity";
  const top = [...filtered]
    .filter((r) => r.type === "expense")
    .sort((a, b) => b.amount! - a.amount!)[0];
  const cats = [...new Set(filtered.map((r) => r.category))]
    .map((c) => ({ name: c, value: spending(filtered, c) }))
    .sort((a, b) => b.value - a.value);
  const grouped = new Map<string, RecordItem[]>();
  filtered.forEach((r) => {
    const d = new Date(r.date! + "T12:00:00");
    if (granularity === "Weekly")
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const key =
      granularity === "Monthly"
        ? r.date!.slice(0, 7)
        : granularity === "Weekly"
          ? d.toISOString().slice(0, 10)
          : r.date!;
    grouped.set(key, [...(grouped.get(key) || []), r]);
  });
  const trend = [...grouped]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, r]) => ({ name, ...totals(r) }));
  const year = range[0].slice(0, 4);
  return (
    <>
      <div className="analytics-filter">
        <select
          aria-label="Analytics category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>All categories</option>
          {[
            ...new Set([
              ...categories,
              ...incomeCategories,
              ...data.categories.map((c) => c.name),
            ]),
          ].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <span className="muted">
          Compared with the preceding {duration}-day period
        </span>
      </div>
      <section className="summary-grid">
        <Metric
          label="Net savings"
          value={money(s.savings)}
          icon={<Wallet />}
          detail={`${s.rate.toFixed(1)}% savings rate`}
        />
        <Metric
          label="Average daily spending"
          value={money(s.expenses / duration)}
          icon={<ChartNoAxesCombined />}
          detail={`${duration} days in selected period`}
        />
        <Metric
          label="Expense growth"
          value={growth(s.expenses, p.expenses)}
          icon={<ArrowUp />}
          detail="vs previous equal-length period"
          accent="orange"
        />
        <Metric
          label="Income growth"
          value={growth(s.income, p.income)}
          icon={<ArrowDown />}
          detail="vs previous equal-length period"
        />
      </section>
      <div className="dashboard-grid">
        <section className="card cashflow-card">
          <CardHeading
            title="Income vs expenses"
            subtitle="Actual activity in your selected period"
          />
          <CashChart rows={filtered} start={range[0]} end={range[1]} bar />
        </section>
        <section className="card">
          <CardHeading title="Category breakdown" />
          <CategoryChart rows={filtered} />
        </section>
        <section className="card cashflow-card">
          <CardHeading
            title="Spending & cash flow"
            action={
              <select
                aria-label="Trend frequency"
                value={granularity}
                onChange={(e) => setGranularity(e.target.value)}
              >
                {["Daily", "Weekly", "Monthly"].map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            }
          />
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <CartesianGrid strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} minTickGap={35} />
                <YAxis
                  width={50}
                  tickFormatter={(v) => (v >= 1000 ? v / 1000 + "k" : v)}
                />
                <Tooltip formatter={(v) => money(Number(v))} />
                <Legend />
                <Area
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#30E48D"
                  fill="#C8F53C"
                />
                <Area
                  dataKey="savings"
                  name="Net cash flow"
                  stroke="#61A4F4"
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="card insight-card">
          <CardHeading title="The bigger picture" />
          <div>
            <small>Highest spending category</small>
            <h3>{cats[0]?.value > 0 ? cats[0].name : "No expenses yet"}</h3>
            <p>{money(cats[0]?.value || 0)}</p>
          </div>
          <div>
            <small>Largest purchase</small>
            <h3>{top?.name || "No expenses yet"}</h3>
            <p>{money(top?.amount || 0)}</p>
          </div>
          <div>
            <small>Lowest spending category</small>
            <h3>
              {cats.filter((c) => c.value > 0).at(-1)?.name ||
                "No expenses yet"}
            </h3>
            <p>{money(cats.filter((c) => c.value > 0).at(-1)?.value || 0)}</p>
            <small className="muted">
              Among categories with recorded spending.
            </small>
          </div>
          <div>
            <small>Cash flow check</small>
            <h3>
              {s.income === 0
                ? "Add income for more context"
                : s.savings >= 0
                  ? "Living within your means"
                  : "Expenses exceed income"}
            </h3>
            <p className="muted">Based only on recorded activity.</p>
          </div>
        </section>
        <section className="card full">
          <CardHeading
            title={`${year} at a glance`}
            subtitle="Full-year income and expenses · selected category"
          />
          <CashChart
            rows={inRange(
              data.transactions,
              year + "-01-01",
              year + "-12-31",
            ).filter(
              (r) => category === "All categories" || r.category === category,
            )}
            start={year + "-01-01"}
            end={year + "-12-31"}
            bar
          />
        </section>
      </div>
    </>
  );
}

function Assistant({
  data,
  rows,
  range,
}: {
  data: Data;
  rows: RecordItem[];
  range: [string, string];
}) {
  const [messages, setMessages] = useState<{ role: string; text: string }[]>(
      [],
    ),
    [question, setQuestion] = useState("");
  const answer = (q: string) => {
    const text = q.toLowerCase();
    let current = rows,
      label = `${dateLabel(range[0])} to ${dateLabel(range[1])}`;
    if (text.includes("this month")) {
      current = inRange(data.transactions, ...rangeFor("This month"));
      label = "this month";
    }
    const t = totals(current);
    const top = [
      ...new Set(
        current.filter((r) => r.type === "expense").map((r) => r.category),
      ),
    ]
      .map((c) => ({ name: c, value: spending(current, c) }))
      .sort((a, b) => b.value - a.value)[0];
    let response = "";
    const c = [...categories, ...data.categories.map((c) => c.name)].find(
      (c) =>
        text.includes(c.toLowerCase()) ||
        (c === "Food & Dining" && text.includes("food")),
    );
    if (text.includes("20%"))
      response = `A 20% reduction in your recorded shopping spend of ${money(spending(current, "Shopping"))} would leave ${money(spending(current, "Shopping") * 0.2)} more to save for ${label}. This is a scenario, not a prediction.`;
    else if (text.includes("recurring") || text.includes("subscription"))
      response = `Your active subscriptions: ${
        data.subscriptions
          .filter((s) => s.status === "Active")
          .map(
            (s) =>
              `${s.name} (${money(s.amount || 0)}, ${s.frequency?.toLowerCase()})`,
          )
          .join("; ") || "none recorded"
      }. You also have ${data.transactions.filter((t) => t.recurring).length} recurring transaction schedules.`;
    else if (text.includes("budget")) {
      const b = data.budgets.find((b) => b.category === "Overall");
      response = b
        ? `Your overall budget has ${money(budgetUsage(b, data.transactions).remaining)} remaining after ${money(budgetUsage(b, data.transactions).used)} in net spending. ${budgetUsage(b, data.transactions).remaining < 0 ? "You have exceeded your budget." : "You are within your budget."}`
        : "You haven’t set an overall budget yet. Add one in Budget planner to compare your spending.";
    } else if (text.includes("compar") || text.includes("last month")) {
      const now = totals(inRange(data.transactions, ...rangeFor("This month"))),
        prev = totals(inRange(data.transactions, ...rangeFor("Last month")));
      response = `You’ve spent ${money(now.expenses)} this month and ${money(prev.expenses)} last month. ${prev.expenses ? `That is ${Math.abs(((now.expenses - prev.expenses) / prev.expenses) * 100).toFixed(1)}% ${now.expenses > prev.expenses ? "more" : "less"}.` : "There is no prior-month spending to calculate a percentage."} This compares the recorded current month with the full previous month.`;
    } else if (text.includes("categoriz"))
      response =
        "Use Food & Dining for restaurants and cafés, Groceries for ingredients, Transportation for rides, and Subscriptions for recurring digital services. Choose the category that reflects the actual purchase; I won’t change records automatically.";
    else if (c)
      response = `Your net spending on ${c} is ${money(spending(current, c))} for ${label}. Refunds reduce this total.`;
    else if (text.includes("most") || text.includes("reduce"))
      response = top
        ? `Your highest spending category for ${label} is ${top.name} at ${money(top.value)}. Review those purchases for anything optional; reducing this category by 10% would leave ${money(top.value * 0.1)} more available.`
        : "There are no expense records in this period to analyze.";
    else if (text.includes("sav"))
      response = `You recorded ${money(t.income)} in income and ${money(t.expenses)} in net expenses for ${label}, leaving ${money(t.savings)} in net savings. Your savings rate is ${t.rate.toFixed(1)}%. Transfers are excluded.`;
    else if (/spend|spent|summar|activity|income/.test(text))
      response = `For ${label}, you recorded ${current.length} transactions: ${money(t.income)} income, ${money(t.expenses)} net expenses, and ${money(t.savings)} net savings. ${top ? `Your top expense category is ${top.name}.` : ""}`;
    else
      response =
        "I can summarize recorded income, spending, savings, budgets, categories, recurring payments and month-to-month comparisons. Try “How much did I spend this month?” I’m using rule-based insights, so I can’t answer general financial questions.";
    setMessages((m) => [
      ...m,
      { role: "user", text: q },
      { role: "assistant", text: response },
    ]);
    setQuestion("");
  };
  return (
    <section className="assistant-layout">
      <div className="card assistant-chat">
        <div className="assistant-intro">
          <span className="assistant-orb">
            <Sparkles size={33} />
          </span>
          <span className="soft-pill">
            YOUR MONEY, WITH A LITTLE PERSPECTIVE
          </span>
          <h2>Let’s make sense of your money.</h2>
          <p>
            Ask about your spending, find a little breathing room,
            <br />
            or check in on the progress you’re making.
          </p>
          <div className="suggestions">
            {[
              "How much did I spend this month?",
              "Where can I reduce my spending?",
              "Am I exceeding my budget?",
              "Reduce shopping expenses by 20%",
            ].map((q) => (
              <button key={q} onClick={() => answer(q)}>
                {q}
                <Plus size={14} />
              </button>
            ))}
          </div>
        </div>
        <div className="messages" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={"message " + m.role}>
              {m.role === "assistant" && <Sparkles size={18} />}
              <p>{m.text}</p>
            </div>
          ))}
        </div>
        <form
          className="chat-input"
          onSubmit={(e) => {
            e.preventDefault();
            if (question.trim()) answer(question.trim());
          }}
        >
          <input
            aria-label="Ask about your finances"
            value={question}
            maxLength={1000}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about your money…"
          />
          <button disabled={!question.trim()} aria-label="Send question">
            <Send size={20} />
          </button>
        </form>
        <p className="assistant-disclaimer">
          Rule-based insights · No AI API configured · Uses only this
          workspace’s records
        </p>
      </div>
      <aside className="card assistant-context">
        <Leaf size={27} />
        <h3>Grounded in your reality.</h3>
        <p>
          Your insights come from your recorded transactions, budgets and
          subscriptions.
        </p>
        <div>
          <span>Transactions in view</span>
          <strong>{rows.length}</strong>
        </div>
        <div>
          <span>Period</span>
          <strong>
            {dateLabel(range[0])} – {dateLabel(range[1])}
          </strong>
        </div>
        <p className="muted">
          These are spending summaries and what-if calculations, not
          personalized investment advice.
        </p>
      </aside>
    </section>
  );
}

function AuthFrame({
  title,
  onClose,
  children,
  presentation,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  presentation: "dialog" | "page";
}) {
  if (presentation === "dialog")
    return (
      <Modal title={title} onClose={onClose}>
        {children}
      </Modal>
    );
  return (
    <div className="st-auth-page">
      <header className="st-auth-top">
        <Brand onClick={onClose} />
        <button className="st-back" onClick={onClose}>
          Back to home
        </button>
      </header>
      <main className="st-auth-layout">
        <section className="st-auth-story">
          <span className="st-kicker">A LITTLE CLARITY. A LOT MORE YOU.</span>
          <h1>
            Your money.
            <br />
            Your plans.
            <br />
            <span>Your next chapter.</span>
          </h1>
          <p>
            From the little treats to the big dreams. Make room for the life you
            want to live.
          </p>
          <div className="st-auth-illustration">
            <span>A NOTE TO FUTURE YOU</span>
            <strong>You’ve got this.</strong>
            <p>One little check-in at a time.</p>
          </div>
          <div>
            <ShieldCheck size={16} />
            Your records stay in your own account.
          </div>
        </section>
        <section className="st-auth-form" aria-label={title}>
          <h2>{title}</h2>
          {children}
        </section>
      </main>
      <footer className="st-auth-footer">
        stackd · Your money, in balance.
      </footer>
    </div>
  );
}
function Auth({
  onClose,
  onSetup,
  notice,
  signedIn,
  initialMode = "login",
  presentation = "dialog",
  onSuccess,
  onModeChange,
}: {
  onClose: () => void;
  onSetup: () => void;
  notice: (s: string) => void;
  signedIn: boolean;
  initialMode?: "login" | "signup";
  presentation?: "dialog" | "page";
  onSuccess?: (mode: string) => void;
  onModeChange?: (mode: string) => void;
}) {
  const [mode, setMode] = useState(signedIn ? "change" : initialMode),
    [pending, setPending] = useState(false),
    [error, setError] = useState("");
  return (
    <AuthFrame
      title={
        mode === "signup"
          ? "Start your next chapter"
          : mode === "reset"
            ? "Reset your password"
            : mode === "change"
              ? "Set a new password"
              : "Welcome back"
      }
      onClose={onClose}
      presentation={presentation}
    >
      {!configured ? (
        <>
          <p>
            Connect Supabase to create a secure account and save your personal
            data.
          </p>
          <Button variant="primary" onClick={onSetup}>
            View setup instructions
          </Button>
        </>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setPending(true);
            setError("");
            const f = new FormData(e.currentTarget),
              email = String(f.get("email")),
              password = String(f.get("password"));
            try {
              if (mode === "signup") {
                const { error } = await supabase!.auth.signUp({
                  email,
                  password,
                  options: {
                    data: { name: String(f.get("name")) },
                    emailRedirectTo: authRedirect(),
                  },
                });
                if (error) throw error;
                notice(
                  "Check your email to confirm your account, then sign in.",
                );
                onSuccess ? onSuccess("signup") : onClose();
              } else if (mode === "reset") {
                const { error } = await supabase!.auth.resetPasswordForEmail(
                  email,
                  { redirectTo: authRedirect() },
                );
                if (error) throw error;
                notice(
                  "If this account exists, a password reset link is on its way.",
                );
                setMode("login");
                onSuccess ? onSuccess("reset") : onClose();
              } else if (mode === "change") {
                const { error } = await supabase!.auth.updateUser({ password });
                if (error) throw error;
                notice("Password updated.");
                onSuccess ? onSuccess("change") : onClose();
              } else {
                const { error } = await supabase!.auth.signInWithPassword({
                  email,
                  password,
                });
                if (error) throw error;
                onSuccess ? onSuccess("login") : onClose();
              }
            } catch (e) {
              setError(errorMessage(e));
            } finally {
              setPending(false);
            }
          }}
        >
          <p className="muted">Your personal finances. Your private space.</p>
          <div className="form-grid">
            {mode === "signup" && (
              <Field label="Your name" wide>
                <input
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={80}
                />
              </Field>
            )}
            {mode !== "change" && (
              <Field label="Email address" wide>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                />
              </Field>
            )}
            {mode !== "reset" && (
              <Field label="Password (at least 12 characters)" wide>
                <input
                  name="password"
                  type="password"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  minLength={12}
                  required
                />
              </Field>
            )}
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="modal-footer">
            <Button type="submit" variant="primary" disabled={pending}>
              {pending
                ? "Please wait…"
                : mode === "signup"
                  ? "Create account"
                  : mode === "reset"
                    ? "Send reset email"
                    : mode === "change"
                      ? "Update password"
                      : "Sign in"}
            </Button>
          </div>
          {mode !== "change" && (
            <div className="auth-links">
              <button
                type="button"
                onClick={() => {
                  const next = mode === "signup" ? "login" : "signup";
                  setMode(next);
                  setError("");
                  onModeChange?.(next);
                }}
              >
                {mode === "signup"
                  ? "Already have an account? Sign in"
                  : "New here? Create an account"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = mode === "reset" ? "login" : "reset";
                  setMode(next);
                  setError("");
                  onModeChange?.(next);
                }}
              >
                {mode === "reset" ? "Back to sign in" : "Forgot password?"}
              </button>
            </div>
          )}
        </form>
      )}
    </AuthFrame>
  );
}

function SettingsPage({
  data,
  demo,
  user,
  profile,
  setProfile,
  notifyEnabled,
  setNotifyEnabled,
  dark,
  setDark,
  notice,
  onSetup,
  onCategory,
  onDeleteCategory,
  onAccount,
  onRestore,
  onDeleteAccount,
  install,
  onInstall,
}: {
  data: Data;
  demo: boolean;
  user: any;
  profile: string;
  setProfile: (s: string) => void;
  notifyEnabled: boolean;
  setNotifyEnabled: (b: boolean) => void;
  dark: boolean;
  setDark: (b: boolean) => void;
  notice: (s: string) => void;
  onSetup: () => void;
  onCategory: () => void;
  onDeleteCategory: (id: string) => void;
  onAccount: () => void;
  onRestore: (d: Data) => Promise<void>;
  onDeleteAccount: () => void;
  install: any;
  onInstall: () => void;
}) {
  const [restoring, setRestoring] = useState(false),
    [backup, setBackup] = useState<Data | null>(null),
    [password, setPassword] = useState(""),
    [saving, setSaving] = useState(false);
  return (
    <div className="settings-grid">
      <section className="card">
        <CardHeading
          title="Your profile"
          subtitle="A space that feels like you"
        />
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSaving(true);
            try {
              if (!demo) {
                const { error } = await supabase!
                  .from("profiles")
                  .update({ name: profile, notifications: notifyEnabled })
                  .eq("id", user.id);
                if (error) throw error;
              }
              notice(
                demo ? "Profile updated for this demo." : "Profile saved.",
              );
            } catch (e) {
              notice(errorMessage(e));
            } finally {
              setSaving(false);
            }
          }}
        >
          <Field label="Display name">
            <input
              value={profile}
              onChange={(e) => setProfile(e.target.value)}
              maxLength={80}
              placeholder="Your name"
            />
          </Field>
          <Field label="Email">
            <input
              readOnly
              value={demo ? "Demo workspace" : user?.email || ""}
            />
          </Field>
          <label className="check-field">
            <input
              type="checkbox"
              checked={notifyEnabled}
              onChange={(e) => setNotifyEnabled(e.target.checked)}
            />
            Show bill and renewal reminders in the app
          </label>
          <Button variant="primary" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save profile"}
          </Button>
        </form>
      </section>
      <section className="card">
        <CardHeading
          title="Make it yours"
          subtitle="The little details that matter"
        />
        <div className="setting-row">
          <div>
            <strong>Currency</strong>
            <small>Indian Rupee · Indian number formatting</small>
          </div>
          <span className="pill">₹ INR</span>
        </div>
        <div className="setting-row">
          <div>
            <strong>Date format</strong>
            <small>Indian day-first dates</small>
          </div>
          <span>DD/MM/YYYY</span>
        </div>
        <div className="setting-row">
          <div>
            <strong>Appearance</strong>
            <small>
              {dark ? "A softer view after dark" : "Light and easy on the eyes"}
            </small>
          </div>
          <div className="sk-theme-choice" role="group" aria-label="App theme">
            <button aria-pressed={!dark} onClick={() => setDark(false)}>
              <Sun size={16} />
              Light
            </button>
            <button aria-pressed={dark} onClick={() => setDark(true)}>
              <Moon size={16} />
              After dark
            </button>
          </div>
        </div>
        <div className="setting-row">
          <div>
            <strong>Install stackd</strong>
            <small>
              {install
                ? "Ready for your home screen"
                : "Use your browser’s install or Add to Home Screen option."}
            </small>
          </div>
          {install && <Button onClick={onInstall}>Install</Button>}
        </div>
      </section>
      <section className="card">
        <CardHeading
          title="Categories & accounts"
          subtitle="Organize money your way"
        />
        <div className="category-chips">
          {categories.map((c) => (
            <span key={c}>{c}</span>
          ))}
          {data.categories.map((c) => (
            <span key={c.id}>
              {c.name}
              <button
                aria-label={"Delete category " + c.name}
                onClick={() => onDeleteCategory(c.id)}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
        <div className="button-row">
          <Button onClick={onCategory}>
            <Plus size={16} />
            Custom category
          </Button>
          <Button onClick={onAccount}>Manage accounts</Button>
        </div>
      </section>
      <section className="card">
        <CardHeading
          title="Your data, your control"
          subtitle="Back up and move your workspace"
        />
        <p className="muted">
          Backups contain financial records. Save them somewhere private.
          Receipt files stay in Supabase Storage and are not included.
        </p>
        <div className="button-row">
          <Button
            onClick={() =>
              downloadFile(
                JSON.stringify(
                  { version: 1, exported_at: new Date().toISOString(), data },
                  null,
                  2,
                ),
                `stackd-backup-${today()}.json`,
                "application/json",
              )
            }
          >
            <Download size={16} />
            Export backup
          </Button>
          <label className="btn">
            <Upload size={16} />
            Import / restore
            <input
              className="visually-hidden"
              type="file"
              accept="application/json,.json"
              disabled={restoring}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  if (file.size > 10 * 1024 * 1024)
                    throw new Error("Backup must be smaller than 10 MB.");
                  const parsed = JSON.parse(await file.text());
                  if (
                    parsed.version !== 1 ||
                    !parsed.data ||
                    tables.some((t) => !Array.isArray(parsed.data[t]))
                  )
                    throw new Error(
                      "Choose a valid stackd version 1 JSON backup.",
                    );
                  for (const t of tables) {
                    if (
                      parsed.data[t].some(
                        (r: any) =>
                          !r.id ||
                          typeof r.name !== "string" ||
                          ["amount", "saved", "target", "opening_balance"].some(
                            (k) =>
                              r[k] !== undefined &&
                              (!Number.isFinite(r[k]) ||
                                Math.abs(r[k]) > 9999999999),
                          ),
                      )
                    )
                      throw new Error("Backup contains invalid records.");
                  }
                  setBackup(parsed.data);
                } catch (e) {
                  notice(errorMessage(e));
                }
                e.target.value = "";
              }}
            />
          </label>
        </div>
        <p className="muted">
          Import accepts stackd JSON backups. CSV and Excel exports are
          available on the Transactions page.
        </p>
        {backup && (
          <div className="restore-confirm">
            <p>
              Replace the entire current workspace with{" "}
              {backup.transactions.length} transactions,{" "}
              {backup.accounts.length} accounts, and the other records in this
              backup?
            </p>
            <Button
              disabled={restoring}
              onClick={async () => {
                setRestoring(true);
                try {
                  await onRestore(backup);
                  setBackup(null);
                } catch (e) {
                  notice(errorMessage(e));
                } finally {
                  setRestoring(false);
                }
              }}
            >
              {restoring ? "Restoring…" : "Replace workspace"}
            </Button>
            <Button onClick={() => setBackup(null)}>Cancel</Button>
          </div>
        )}
      </section>
      <section className="card">
        <CardHeading
          title="Security & connection"
          subtitle="Private by design"
        />
        <p className="muted">
          {demo
            ? "You’re exploring sample data. Connect a workspace to save your own finances."
            : "Your session is held in memory. Closing or refreshing the page requires signing in again. Financial records are never cached offline."}
        </p>
        {demo ? (
          <Button variant="primary" onClick={onSetup}>
            Connect workspace
          </Button>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const { error } = await supabase!.auth.updateUser({ password });
              if (error) notice(error.message);
              else {
                setPassword("");
                notice("Password changed.");
              }
            }}
          >
            <Field label="New password (12+ characters)">
              <input
                required
                type="password"
                autoComplete="new-password"
                value={password}
                minLength={12}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
            <Button type="submit">Change password</Button>
          </form>
        )}
      </section>
      <section className="card danger-zone">
        <CardHeading
          title={demo ? "Reset demo workspace" : "Delete account"}
          subtitle="A permanent fresh start"
        />
        <p className="muted">
          {demo
            ? "Clear all sample data and try building your own workspace. Refreshing restores the sample records."
            : "Permanently delete your account and all associated financial data. This cannot be undone."}
        </p>
        <Button variant="danger-btn" onClick={onDeleteAccount}>
          {demo ? "Clear demo data" : "Delete my account"}
        </Button>
      </section>
    </div>
  );
}
