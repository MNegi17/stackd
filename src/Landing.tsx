import { useState } from "react";
import InstallApp from "./InstallApp";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Menu,
  Plus,
  ShoppingBag,
  Sparkles,
  Target,
  Utensils,
  Wallet,
  X,
  Zap,
  ShieldCheck,
  Receipt,
  ChartNoAxesCombined,
  Home,
  Settings,
  Send,
  LockKeyhole,
} from "lucide-react";
import { money } from "./model";
import { SlideAction, SwipeDeck } from "./Interactions";

export type PublicView = "landing" | "login" | "signup" | "app";
export function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button
      className="st-brand sk-brand"
      onClick={onClick}
      aria-label="stackd home"
    >
      <img
        className="sk-lockup-dark"
        src="/brand/stackd-lockup-on-dark.svg"
        alt="stackd"
      />
      <img
        className="sk-lockup-light"
        src="/brand/stackd-lockup-on-light.svg"
        alt=""
        aria-hidden="true"
      />
    </button>
  );
}
const mixes = {
  "The everyday": [
    { name: "Food & coffee", amount: 4200, color: "#C8F53C" },
    { name: "Shopping", amount: 2800, color: "#61A4F4" },
    { name: "EMIs", amount: 3500, color: "#30E48D" },
    { name: "Getting around", amount: 1500, color: "#b5b5b5" },
  ],
  "The big month": [
    { name: "Food & coffee", amount: 5600, color: "#C8F53C" },
    { name: "Shopping", amount: 7400, color: "#61A4F4" },
    { name: "EMIs", amount: 3500, color: "#30E48D" },
    { name: "Getting around", amount: 2100, color: "#b5b5b5" },
  ],
};
function PhonePreview() {
  return (
    <div
      className="sk-phone-scene"
      aria-label="Illustrative stackd screens with sample data"
    >
      <span className="sk-scene-star">✷</span>
      <span className="sk-scene-label">
        a whole vibe.
        <br />a clearer balance.
      </span>
      <div className="sk-phone sk-phone-left">
        <div className="sk-lime-budget">
          <div className="sk-phone-top">
            <span className="sk-circle black">‹</span>
            <span>My month</span>
            <span>•••</span>
          </div>
          <div className="sk-big-percent">
            68<span>%</span>
          </div>
          <div className="sk-budget-caption">
            Budget in check <Zap size={16} />
          </div>
          <div className="sk-striped-progress">
            <i />
          </div>
          <small>A little room for the next plan.</small>
        </div>
        <div className="sk-phone-history">
          <div>
            Expenses history <span>•••</span>
          </div>
          <strong>
            ₹420<small>.00</small>
          </strong>
          <p>
            <i className="blue" />
            Entertainment <span>Today</span>
          </p>
          <strong>
            ₹260<small>.00</small>
          </strong>
          <p>
            <i className="mint" />
            Groceries <span>Today</span>
          </p>
          <div className="sk-phone-tiles">
            <span>
              <ShoppingBag size={18} />
              <b>Shopping</b>
            </span>
            <span>
              <Wallet size={18} />
              <b>Income</b>
            </span>
          </div>
        </div>
      </div>
      <div className="sk-phone sk-phone-main">
        <div className="sk-phone-top">
          <span className="sk-circle black">‹</span>
          <span>
            This month <ChevronDown size={12} />
          </span>
        </div>
        <div className="sk-calendar">
          <div className="sk-weekdays">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
          <div className="sk-calendar-days">
            {Array.from({ length: 28 }, (_, i) => (
              <span
                key={i}
                className={
                  [1, 6, 8, 9, 16, 18, 19, 20, 27].includes(i) ? "marked" : ""
                }
              >
                {i + 1}
              </span>
            ))}
          </div>
        </div>
        <div className="sk-day-label">
          Your daily stack <span>↗</span>
        </div>
        <div className="sk-phone-budget-row">
          <span>
            Food & coffee <small>₹4,200 / ₹6,000</small>
          </span>
          <div>
            <i style={{ width: "70%" }} />
          </div>
        </div>
        <div className="sk-phone-budget-row">
          <span>
            Bills & EMIs <small>₹3,500 / ₹5,000</small>
          </span>
          <div>
            <i style={{ width: "70%" }} />
          </div>
        </div>
        <div className="sk-phone-confirm">
          <span className="sk-circle black">
            <Check size={16} />
          </span>
          Expense stackd. Nice.
          <Sparkles size={15} />
        </div>
        <div className="sk-phone-nav">
          <span>
            <Home size={17} />
          </span>
          <span>
            <ChartNoAxesCombined size={17} />
          </span>
          <span>
            <Wallet size={17} />
          </span>
          <span>
            <Settings size={17} />
          </span>
        </div>
      </div>
      <div className="sk-phone sk-phone-right">
        <div className="sk-phone-top">
          <span className="sk-circle">ϟ</span>
          <span>stackd insights</span>
        </div>
        <h3>
          Know the
          <br />
          whole story.
        </h3>
        <div className="sk-arc">
          <span>
            <small>Total expenses</small>
            <strong>₹12,000</strong>
          </span>
        </div>
        <div className="sk-mini-chat">“Where’s my money going?”</div>
        <div className="sk-mini-answer">
          <Zap size={15} />
          <p>Food & coffee is your top category in this example.</p>
        </div>
        <div className="sk-phone-input">
          Ask your money bestie
          <span>
            <Send size={15} />
          </span>
        </div>
      </div>
      <span className="sk-preview-label">ILLUSTRATIVE UI · SAMPLE NUMBERS</span>
    </div>
  );
}

export default function Landing({
  onNavigate,
  signedIn = false,
}: {
  onNavigate: (view: PublicView) => void;
  signedIn?: boolean;
}) {
  const [menu, setMenu] = useState(false),
    [mix, setMix] = useState<keyof typeof mixes>("The everyday"),
    [cut, setCut] = useState(20);
  const entries = mixes[mix],
    total = entries.reduce((n, e) => n + e.amount, 0),
    ranked = [...entries].sort((a, b) => b.amount - a.amount);
  const start = () => onNavigate(signedIn ? "app" : "signup");
  return (
    <div className="sk-landing">
      <a className="sk-skip" href="#main-content">
        Skip to content
      </a>
      <header className="sk-nav">
        <Brand
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        />
        <nav
          className={menu ? "sk-nav-links open" : "sk-nav-links"}
          aria-label="Main navigation"
        >
          <a href="#the-stack" onClick={() => setMenu(false)}>
            The stack
          </a>
          <a href="#spend-check" onClick={() => setMenu(false)}>
            Your money story
          </a>
          <a href="#questions" onClick={() => setMenu(false)}>
            FAQs
          </a>
          <a href="#download-app" onClick={() => setMenu(false)}>
            Download the app
          </a>
        </nav>
        <div className="sk-nav-actions">
          <button
            className="sk-text-button"
            onClick={() => onNavigate(signedIn ? "app" : "login")}
          >
            {signedIn ? "My dashboard" : "Log in"}
          </button>
          <button className="sk-cta small" onClick={start}>
            {signedIn ? "Open stackd" : "Get started"}
            <Plus size={16} />
          </button>
          <button
            className="sk-menu"
            aria-label={menu ? "Close navigation" : "Open navigation"}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main className="sk-public-main" id="main-content">
        <section className="sk-hero">
          <div className="sk-hero-copy">
            <span className="sk-eyebrow">
              <i />
              YOUR MONEY. YOUR RULES. ALL IN ₹.
            </span>
            <h1>
              Stack more.
              <br />
              <span>Stress less.</span>
              <span className="sk-spark">✷</span>
            </h1>
            <p>Life’s for living. We’re here for the numbers.</p>
            <p className="sk-hero-description">
              Track your spends. Budget your way. All in ₹.
            </p>
            <div className="sk-hero-actions">
              <button className="sk-cta" onClick={start}>
                Start free
                <Plus size={19} />
              </button>
              <button
                className="sk-text-button"
                onClick={() => onNavigate("app")}
              >
                Try the demo <span>↗</span>
              </button>
            </div>
            <div className="sk-hero-tags">
              <span>
                <Check size={14} />
                Built for how India spends
              </span>
              <span>
                <Check size={14} />
                No bank login needed
              </span>
            </div>
          </div>
          <PhonePreview />
        </section>
        <section id="the-stack" className="sk-features sk-section">
          <div className="sk-section-title">
            <div>
              <span className="sk-eyebrow">YOUR EVERYDAY MONEY TOOLKIT</span>
              <h2>
                All the little things.
                <br />
                One big picture.
              </h2>
            </div>
            <p>
              Coffee, cabs, carts, EMIs.
              <br />
              There’s a place for all of it.
            </p>
          </div>
          <div className="sk-bento">
            <article className="sk-feature-card lime">
              <div className="sk-feature-top">
                <span className="sk-circle black">
                  <Wallet size={21} />
                </span>
                <span>TRACK + BUDGET</span>
              </div>
              <h3>
                Spend on your life.
                <br />
                Keep tabs on it.
              </h3>
              <p>Log it. Set a budget. See what’s left.</p>
              <div className="sk-sample-budget">
                <span>
                  Your food budget <strong>68%</strong>
                </span>
                <div className="sk-striped-progress">
                  <i />
                </div>
                <small>Illustrative budget · room for your next plan</small>
              </div>
            </article>
            <article className="sk-feature-card white">
              <div className="sk-feature-top">
                <span className="sk-circle grey">
                  <CreditCard size={21} />
                </span>
                <span>EMIs + SUBSCRIPTIONS</span>
              </div>
              <h3>
                The monthly stuff.
                <br />
                Minus the mystery.
              </h3>
              <p>Your bills and renewals, in one place.</p>
              <div className="sk-sample-payments">
                <div>
                  <span>ϟ</span>
                  <strong>
                    Phone EMI<small>Due on the 10th</small>
                  </strong>
                  <b>₹2,499</b>
                </div>
                <div>
                  <span>♫</span>
                  <strong>
                    Music plan<small>Monthly renewal</small>
                  </strong>
                  <b>₹119</b>
                </div>
              </div>
              <small className="sk-example-caption">
                Sample payments · cancellation is tracked manually
              </small>
            </article>
            <article className="sk-feature-card mint">
              <div className="sk-feature-top">
                <span className="sk-circle black">
                  <Target size={21} />
                </span>
                <span>GOALS THAT FEEL LIKE YOU</span>
              </div>
              <h3>
                Goa. A new phone.
                <br />A little peace of mind.
              </h3>
              <p>Pick a goal. Watch your stack grow.</p>
              <div className="sk-goal-sample">
                <span className="sk-trip-icon">✈</span>
                <div>
                  <span>GOA FUND</span>
                  <strong>
                    ₹12,000 <small>/ ₹20,000</small>
                  </strong>
                  <div>
                    <i />
                  </div>
                </div>
              </div>
              <small className="sk-example-caption">
                Illustrative goal · 60% stackd
              </small>
            </article>
            <article className="sk-feature-card charcoal">
              <div className="sk-feature-top">
                <span className="sk-circle lime">
                  <Zap size={21} />
                </span>
                <span>MEET YOUR MONEY BESTIE</span>
              </div>
              <h3>
                Less finance-speak.
                <br />
                More “oh, got it.”
              </h3>
              <p>Your spending questions, answered.</p>
              <div className="sk-ai-sample">
                <span>How much did I spend on food?</span>
                <p>
                  <Zap size={16} />
                  Your records have the answer.
                </p>
              </div>
              <small className="sk-example-caption">
                Currently rule-based insights · no external AI model connected
              </small>
            </article>
          </div>
        </section>
        <section id="spend-check" className="sk-analytics-section sk-section">
          <div>
            <span className="sk-eyebrow">
              YOUR MONEY STORY, IN PLAIN ENGLISH.
            </span>
            <h2>
              Big spend?
              <br />
              Little spend?
              <br />
              <span>Now you know.</span>
            </h2>
            <p>Your biggest spends. Your smallest spends. Zero guesswork.</p>
            <div className="sk-analytics-tags">
              <span>
                <ChartNoAxesCombined size={17} />
                Real transaction data
              </span>
              <span>
                <Receipt size={17} />
                Monthly breakdowns
              </span>
            </div>
            <div className="sk-demo-drag">
              <SlideAction
                label="Drag to try stackd"
                onConfirm={() => onNavigate("app")}
              />
              <button
                className="sk-text-button"
                onClick={() => onNavigate("app")}
              >
                Or open the demo
              </button>
            </div>
          </div>
          <div className="sk-live-example">
            <div className="sk-live-example-top">
              <h3>The spend check</h3>
              <span>INTERACTIVE EXAMPLE</span>
            </div>
            <div
              className="sk-example-tabs"
              role="group"
              aria-label="Example spending month"
            >
              {(Object.keys(mixes) as (keyof typeof mixes)[]).map((m) => (
                <button
                  key={m}
                  aria-pressed={m === mix}
                  onClick={() => setMix(m)}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="sk-example-total">
              <span>This month’s sample stack</span>
              <strong>{money(total)}</strong>
            </div>
            <div className="sk-example-bars">
              {entries.map((e) => (
                <div key={e.name}>
                  <div>
                    <span>{e.name}</span>
                    <strong>{money(e.amount)}</strong>
                  </div>
                  <div>
                    <i
                      style={{
                        width:
                          (e.amount /
                            Math.max(...entries.map((x) => x.amount))) *
                            100 +
                          "%",
                        background: e.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="sk-example-ranks">
              <div>
                <small>MOST SPENT</small>
                <strong>{ranked[0].name}</strong>
              </div>
              <div>
                <small>LEAST SPENT</small>
                <strong>{ranked.at(-1)!.name}</strong>
              </div>
            </div>
            <label htmlFor="shopping-cut">
              What if shopping was <strong>{cut}% less?</strong>
            </label>
            <input
              id="shopping-cut"
              aria-label="Shopping reduction"
              type="range"
              min="0"
              max="50"
              step="5"
              value={cut}
              onChange={(e) => setCut(Number(e.target.value))}
            />
            <div className="sk-example-saved" aria-live="polite">
              <span>Room for another goal</span>
              <strong>
                {money((entries[1].amount * cut) / 100)}
                <small>/ month</small>
              </strong>
            </div>
            <p>Sample numbers, not a forecast. Your choices stay yours.</p>
          </div>
        </section>
        <section className="sk-how sk-section">
          <div className="sk-section-title">
            <div>
              <span className="sk-eyebrow">TRACK IT. BUDGET IT. STACK IT.</span>
              <h2>
                New habit.
                <br />
                Same you.
              </h2>
            </div>
            <p>
              No full-life overhaul required.
              <br />
              Just a little check-in as you go.
            </p>
          </div>
          <SwipeDeck
            labels={[
              "Make it yours",
              "Stack your spends",
              "See the bigger picture",
            ]}
            label="How stackd works"
          >
            {[
              <div className="sk-how-slide lime" key="start">
                <span className="sk-how-icon">
                  <Plus size={34} />
                </span>
                <div>
                  <small>MAKE IT YOURS</small>
                  <h3>Set up your own little money world.</h3>
                  <p>Add an account. Pick a goal.</p>
                </div>
                <button className="sk-pill-button" onClick={start}>
                  Create account
                  <Plus size={16} />
                </button>
              </div>,
              <div className="sk-how-slide blue" key="log">
                <span className="sk-how-icon">
                  <Wallet size={34} />
                </span>
                <div>
                  <small>STACK YOUR SPENDS</small>
                  <h3>Every coffee. Every cab. Every “worth it.”</h3>
                  <p>Log a spend. Pick a category.</p>
                </div>
                <button
                  className="sk-pill-button"
                  onClick={() => onNavigate("app")}
                >
                  Try logging a spend
                  <Plus size={16} />
                </button>
              </div>,
              <div className="sk-how-slide mint" key="see">
                <span className="sk-how-icon">
                  <ChartNoAxesCombined size={34} />
                </span>
                <div>
                  <small>SEE THE BIGGER PICTURE</small>
                  <h3>Your next move, with a little more clarity.</h3>
                  <p>Check your patterns. Make your next move.</p>
                </div>
                <button
                  className="sk-pill-button"
                  onClick={() => onNavigate("app")}
                >
                  Explore your dashboard
                  <Plus size={16} />
                </button>
              </div>,
            ]}
          </SwipeDeck>
        </section>
        <section id="questions" className="sk-faq sk-section">
          <div>
            <span className="sk-eyebrow">LET’S CLEAR THAT UP.</span>
            <h2>
              Good questions.
              <br />
              Straight answers.
            </h2>
            <p>No tiny-print energy.</p>
          </div>
          <div>
            {[
              [
                "Does stackd connect to my bank?",
                "No. Accounts and transactions are entered manually. stackd never asks for your bank login, UPI PIN or full card details. You choose what to record.",
              ],
              [
                "Can I track EMIs, subscriptions and bills?",
                "Yes. Add EMIs as recurring bills, track subscriptions and view upcoming payments. Reminders appear in the app when you open it. Due recurring expenses are processed on sign-in or sync; there are no background push reminders. Marking a subscription cancelled here does not cancel it with the provider.",
              ],
              [
                "What can stackd AI actually do?",
                "The current assistant uses rule-based insights, not an external AI model. It summarizes your recorded spending, savings, categories and budgets, compares months and calculates simple what-if scenarios. It does not provide investment advice or guarantee whether you can afford a purchase.",
              ],
              [
                "Will you judge my little treats?",
                "No guilt trips here. stackd shows the numbers and your own budget limits. You decide what’s worth it.",
              ],
              [
                "Can I try it without signing up?",
                "Yes. The demo uses clearly labeled sample data. It is temporary and resets when you refresh. Your personal account starts empty and saves your own records to the database.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown size={18} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section id="privacy" className="sk-privacy sk-section">
          <span className="sk-circle lime">
            <ShieldCheck size={23} />
          </span>
          <div>
            <span className="sk-eyebrow">
              YOUR DATA. HERE’S THE ACTUAL DEAL.
            </span>
            <details>
              <summary>Privacy & security</summary>
              <p>
                Your account uses Supabase Authentication. Financial records are
                stored in PostgreSQL with user-specific access policies;
                receipts use private storage and short-lived access links.
                Sign-in persists on this device. Android sessions use encrypted storage. Records are not cached offline; Android exports use temporary app storage until the next launch.
                Only your theme preference is saved in browser storage. Backups
                and exports you download are unencrypted, so keep them somewhere
                private. You can export your records or delete your account in
                Settings.
              </p>
            </details>
          </div>
        </section>
        <InstallApp />
        <section className="sk-closing">
          <span className="sk-closing-star">✷</span>
          <span className="sk-eyebrow">
            YOUR FUTURE SELF IS ALREADY LOW-KEY PROUD.
          </span>
          <h2>
            Ready to
            <br />
            <span>stack?</span>
          </h2>
          <p>
            Every rupee has a story.
            <br />
            Start keeping yours.
          </p>
          <button className="sk-cta black" onClick={start}>
            Start free today
            <Plus size={20} />
          </button>
        </section>
      </main>
      <footer className="sk-footer">
        <Brand
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        />
        <span>Stack more. Stress less.</span>
        <div>
          <button onClick={() => onNavigate("login")}>Log in</button>
          <button onClick={() => onNavigate("signup")}>Sign up</button>
          <a href="#privacy">Privacy & security</a>
        </div>
        <small>Made for ₹ life.</small>
      </footer>
    </div>
  );
}
