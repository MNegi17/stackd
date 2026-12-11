import {
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
  type CSSProperties,
} from "react";
import { Check, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

/** Native range input supports mouse, touch and keyboard; release commits at 92%. */
export function SlideAction({
  label,
  onConfirm,
  disabled = false,
}: {
  label: string;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [value, setValue] = useState(0);
  const commit = () => {
    if (!disabled && value >= 92) onConfirm();
    setValue(0);
  };
  return (
    <div className={"sk-slide-action " + (disabled ? "is-busy" : "")}>
      <div className="sk-slide-fill" style={{ width: `${value}%` }} />
      <span aria-hidden="true">
        {disabled ? "Stacking…" : value >= 92 ? "Release to confirm" : label}
        <ChevronRight size={17} />
      </span>
      <input
        type="range"
        min="0"
        max="100"
        step="1"
        value={value}
        aria-label={label}
        aria-valuetext={
          value >= 92
            ? "Release to confirm"
            : `${value}% — drag to the end to confirm`
        }
        disabled={disabled}
        onChange={(e) => setValue(Number(e.target.value))}
        onPointerUp={commit}
        onPointerCancel={() => setValue(0)}
        onKeyUp={(e) => {
          if (
            value >= 92 &&
            ["ArrowRight", "ArrowUp", "End", "Enter", " "].includes(e.key)
          )
            commit();
        }}
        onBlur={() => setValue(0)}
      />
    </div>
  );
}

export function SwipeDeck({
  children,
  labels,
  label = "Swipeable cards",
}: {
  children: ReactNode[];
  labels: string[];
  label?: string;
}) {
  const [index, setIndex] = useState(0),
    start = useRef<{ x: number; y: number } | null>(null);
  const select = (n: number) =>
    setIndex(Math.max(0, Math.min(children.length - 1, n)));
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest("button,a,input,select")) return;
    start.current = { x: e.clientX, y: e.clientY };
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x,
      dy = e.clientY - start.current.y;
    start.current = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3)
      select(index + (dx < 0 ? 1 : -1));
  };
  return (
    <section className="sk-swipe-deck" aria-label={label}>
      <div
        className="sk-swipe-window"
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label={`${label}. Use left and right arrow keys or swipe.`}
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={() => {
          start.current = null;
        }}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "ArrowRight") {
            e.preventDefault();
            select(index + 1);
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            select(index - 1);
          }
        }}
      >
        <div
          className="sk-swipe-track"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {children.map((child, i) => (
            <div
              className="sk-swipe-card"
              key={i}
              aria-hidden={i !== index}
              inert={i !== index}
            >
              {child}
            </div>
          ))}
        </div>
      </div>
      <div className="sk-swipe-controls">
        <span aria-live="polite">
          {labels[index]} <small>· swipe to explore</small>
        </span>
        <div className="sk-swipe-dots">
          {labels.map((name, i) => (
            <button
              key={name}
              aria-label={`Show ${name}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => select(i)}
            />
          ))}
        </div>
        <button
          aria-label="Previous card"
          disabled={index === 0}
          onClick={() => select(index - 1)}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          aria-label="Next card"
          disabled={index === children.length - 1}
          onClick={() => select(index + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </section>
  );
}

const expenseLines: Record<string, string[]> = {
  "Food & Dining": [
    "Good food. Great memory. Expense stackd.",
    "Coffee secured. Receipt energy: immaculate.",
  ],
  Shopping: [
    "New thing, who dis? The numbers are stackd.",
    "Cart checked out. Clarity checked in.",
  ],
  Transportation: [
    "Places to be. Spends to stack.",
    "Ride logged. Keep moving.",
  ],
  "EMI / Loans": ["EMI logged. One less mystery this month."],
  Travel: ["For the plot. And now, in your records."],
  Entertainment: ["Fun was had. Numbers were stackd."],
  Other: [
    "Spent it. Logged it. That’s the stackd energy.",
    "Another little piece of your money story, stackd.",
    "Life happens. Now your numbers are caught up.",
  ],
};
export function expenseMessage(category = "Other", pick = Math.random()) {
  const choices = expenseLines[category] || expenseLines.Other;
  return choices[
    Math.min(choices.length - 1, Math.floor(Math.max(0, pick) * choices.length))
  ];
}
export function ExpenseCelebration({
  message,
  amount,
  demo,
  onClose,
}: {
  message: string;
  amount: string;
  demo: boolean;
  onClose: () => void;
}) {
  return (
    <div className="sk-celebration" role="status">
      <div className="sk-confetti" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <span className="sk-celebration-star">
        <Sparkles size={25} />
      </span>
      <div>
        <small>
          EXPENSE STACKD <Check size={13} />
        </small>
        <strong>{message}</strong>
        <p>
          {amount} recorded
          {demo ? " · temporary demo" : " · saved to your account"}
        </p>
      </div>
      <button aria-label="Dismiss expense confirmation" onClick={onClose}>
        ×
      </button>
    </div>
  );
}
