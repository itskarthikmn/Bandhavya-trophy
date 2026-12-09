import { useEffect, useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Loader2, X } from "lucide-react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export { cx };

type Variant = "primary" | "gold" | "secondary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-navy-900 text-white hover:bg-navy-800 disabled:bg-navy-700/60",
  gold: "bg-gold-500 text-navy-950 hover:bg-gold-400 disabled:bg-gold-400/60",
  secondary: "bg-white text-ink border border-line hover:bg-navy-50 disabled:text-subtle",
  ghost: "text-navy-800 hover:bg-navy-50",
  danger: "bg-white text-danger border border-danger/30 hover:bg-danger-bg",
};

export function Button({
  variant = "primary", size = "md", loading, className, children, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" | "lg"; loading?: boolean }) {
  const sizes = { sm: "h-8 px-3 text-sm gap-1.5", md: "h-10 px-4 text-sm gap-2", lg: "h-12 px-6 text-base gap-2" };
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={cx(
        "inline-flex items-center justify-center rounded-lg font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed",
        VARIANTS[variant], sizes[size], className,
      )}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function LinkButton({
  variant = "primary", className, children, ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant }) {
  return (
    <a
      {...rest}
      className={cx("inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors", VARIANTS[variant], className)}
    >
      {children}
    </a>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("shadow-card rounded-xl border border-line/80 bg-white", className)}>{children}</div>;
}

/** Full-width banner at the top of each inner page. */
export function PageHeader({ title, kn, description, actions, eyebrow, width = "max-w-6xl" }: { title: string; kn?: string; description?: ReactNode; actions?: ReactNode; eyebrow?: string; width?: string }) {
  return (
    <div className="bleed bg-stadium -mt-8 mb-8 border-b-4 border-gold-500 text-white">
      <div className={cx("mx-auto flex flex-col gap-4 px-4 py-9", width, "sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:py-12")}>
        <div>
          {eyebrow !== "" && <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">{eyebrow || "Official tournament website"}</p>}
          <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          {kn && <p className="font-kn mt-1 text-base font-semibold text-gold-400">{kn}</p>}
          {description && <p className="mt-3 max-w-2xl text-sm text-navy-100/90 sm:text-base">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function SectionTitle({ children, action, kn, light }: { children: ReactNode; action?: ReactNode; kn?: string; light?: boolean }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-3">
      <div>
        {kn && <p className={cx("font-kn text-sm font-semibold", light ? "text-gold-400" : "text-gold-700")}>{kn}</p>}
        <h2 className={cx("font-display flex items-center gap-3 text-2xl font-extrabold tracking-tight", light ? "text-white" : "text-navy-900")}>
          <span className="h-7 w-1.5 rounded-full bg-gold-500" aria-hidden />
          {children}
        </h2>
      </div>
      {action}
    </div>
  );
}

type Tone = "neutral" | "success" | "warn" | "danger" | "gold" | "navy";
const TONES: Record<Tone, string> = {
  neutral: "bg-navy-50 text-muted",
  success: "bg-success-bg text-success",
  warn: "bg-warn-bg text-warn",
  danger: "bg-danger-bg text-danger",
  gold: "bg-gold-100 text-gold-700",
  navy: "bg-navy-900 text-white",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", TONES[tone], className)}>{children}</span>;
}

export function Alert({ tone = "danger", title, children }: { tone?: "danger" | "warn" | "success" | "info"; title?: string; children: ReactNode }) {
  const styles = {
    danger: "border-danger/25 bg-danger-bg text-danger",
    warn: "border-warn/25 bg-warn-bg text-warn",
    success: "border-success/25 bg-success-bg text-success",
    info: "border-navy-100 bg-navy-50 text-navy-800",
  }[tone];
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cx("rounded-lg border px-4 py-3 text-sm", styles)}>
      {title && <p className="font-semibold">{title}</p>}
      <div className={title ? "mt-0.5" : ""}>{children}</div>
    </div>
  );
}

function FieldShell({ label, hint, error, id, children, required }: { label: string; hint?: ReactNode; error?: string; id: string; children: ReactNode; required?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      {children}
      {error ? <p className="mt-1 text-xs text-danger">{error}</p> : hint ? <p className="mt-1 text-xs text-subtle">{hint}</p> : null}
    </div>
  );
}

const inputCls = "block w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink placeholder:text-subtle/70 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-100 disabled:bg-navy-50";

export function Input({ label, hint, error, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode; error?: string }) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} error={error} id={id} required={rest.required}>
      <input id={id} {...rest} className={cx(inputCls, rest.className)} />
    </FieldShell>
  );
}

export function Select({ label, hint, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: ReactNode }) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} id={id} required={rest.required}>
      <select id={id} {...rest} className={cx(inputCls, "pr-8", rest.className)}>{children}</select>
    </FieldShell>
  );
}

export function Textarea({ label, hint, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: ReactNode }) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} id={id} required={rest.required}>
      <textarea id={id} rows={3} {...rest} className={cx(inputCls, rest.className)} />
    </FieldShell>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" className="mt-0.5 size-4 accent-navy-900" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        {hint && <span className="block text-xs text-subtle">{hint}</span>}
      </span>
    </label>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-subtle" role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden /> {label}
    </div>
  );
}

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center">
      {icon && <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-full bg-navy-50 text-navy-700">{icon}</div>}
      <p className="font-semibold text-ink">{title}</p>
      {children && <div className="mx-auto mt-1 max-w-md text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/50 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={cx("flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white shadow-xl sm:rounded-2xl", wide ? "sm:max-w-3xl" : "sm:max-w-lg")}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-base font-semibold text-navy-900">{title}</h2>
          <button onClick={onClose} className="rounded-md p-1 text-subtle hover:bg-navy-50 hover:text-ink" aria-label="Close"><X className="size-5" /></button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Stat({ label, value, kn, icon }: { label: string; value: ReactNode; kn?: string; icon?: ReactNode }) {
  return (
    <div className="shadow-card relative overflow-hidden rounded-xl border border-line/80 bg-white px-4 py-4">
      <span className="bg-gold-gradient absolute inset-x-0 top-0 h-1" aria-hidden />
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-subtle">{label}</p>
          {kn && <p className="font-kn text-[11px] text-subtle">{kn}</p>}
        </div>
        {icon && <span className="rounded-lg bg-navy-900 p-1.5 text-gold-400 [&>svg]:size-4" aria-hidden>{icon}</span>}
      </div>
      <p className="font-display mt-2 text-2xl font-extrabold text-navy-900 sm:text-3xl">{value}</p>
    </div>
  );
}
