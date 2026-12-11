import {
  Children,
  isValidElement,
  useId,
  useRef,
  useState,
  useEffect,
  type SelectHTMLAttributes,
  type ReactElement,
} from "react";
import { Check, ChevronDown } from "lucide-react";
export default function ThemedSelect({
  label,
  children,
  defaultValue,
  name,
  disabled,
  required,
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const choices = Children.toArray(children)
    .filter(isValidElement)
    .map((child) => {
      const p = (
        child as ReactElement<{
          value?: string;
          children: string;
          disabled?: boolean;
        }>
      ).props;
      return {
        value: String(p.value ?? p.children),
        label: p.children,
        disabled: p.disabled,
      };
    });
  const [value, setValue] = useState(
    String(defaultValue ?? choices[0]?.value ?? ""),
  );
  const [open, setOpen] = useState(false),
    [active, setActive] = useState(0);
  const id = useId(),
    root = useRef<HTMLDivElement>(null),
    button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  const choose = (i: number) => {
    if (!choices[i] || choices[i].disabled) return;
    setValue(choices[i].value);
    button.current?.removeAttribute("aria-invalid");
    button.current?.classList.remove("sk-field-shake");
    setOpen(false);
    button.current?.focus();
  };
  return (
    <div className="sk-select" ref={root}>
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        ref={button}
        role="combobox"
        aria-label={label}
        aria-required={required}
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        disabled={disabled}
        onClick={() => {
          setActive(
            Math.max(
              0,
              choices.findIndex((c) => c.value === value),
            ),
          );
          setOpen(!open);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node))
            setOpen(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
          } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
            setActive((n) =>
              Math.max(
                0,
                Math.min(
                  choices.length - 1,
                  n + (e.key === "ArrowDown" ? 1 : -1),
                ),
              ),
            );
          } else if (e.key === "Home" || e.key === "End") {
            e.preventDefault();
            setActive(e.key === "Home" ? 0 : choices.length - 1);
          } else if ((e.key === "Enter" || e.key === " ") && open) {
            e.preventDefault();
            choose(active);
          } else if (e.key.length === 1 && e.key !== " ") {
            const i = choices.findIndex((c) =>
              String(c.label).toLowerCase().startsWith(e.key.toLowerCase()),
            );
            if (i >= 0) {
              setActive(i);
              setOpen(true);
            }
          }
        }}
      >
        <span>{choices.find((c) => c.value === value)?.label || "Select"}</span>
        <ChevronDown size={17} />
      </button>
      {open && (
        <div
          id={id}
          role="listbox"
          aria-label={label}
          className="sk-select-menu"
        >
          {choices.map((c, i) => (
            <div
              key={c.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={c.value === value}
              aria-disabled={c.disabled}
              className={i === active ? "is-active" : ""}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
              onPointerMove={() => setActive(i)}
            >
              {c.label}
              {c.value === value && <Check size={16} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
