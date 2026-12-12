import {
  createContext,
  useContext,
  useId,
  forwardRef,
  type AnchorHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { cx } from "./internal/cx";
import { useControllable } from "./internal/controllable";

/* ------------------------------------------------------------------ *
 * Sidebar — ported from the Glacia Admin Suite / Admin Core template
 * sidebar (paid/admin-suite/components/app-shell.tsx + the shell rules
 * in paid/admin-suite/app/globals.css), which is the reference look:
 *
 *   - a floating Liquid Glass panel, curved on ALL FOUR corners
 *     (28px radius), inset 14px from the window edge, sticky, full
 *     viewport height minus its margins;
 *   - a brand row at the top (32px mark tile + 16px/600 app name);
 *   - nav rows of icon (18px) + label, with an optional count badge
 *     pushed to the trailing edge, the active row a filled pill;
 *   - a user row pinned in the footer (avatar + name + role);
 *   - collapse to a 64px icon rail: labels, badges and the brand name
 *     hide, icons centre — driven by SidebarTrigger in the top bar.
 *
 * The template's amber/graphite palette is NOT baked in: every colour
 * below is a --gl-* token, so the panel follows the page theme (light,
 * dark, photo) and a template that overrides the tokens (as Admin
 * Suite does) recolours the sidebar with everything else.
 *
 * Icons are consumer-passed ReactNodes (the `icon` prop / children),
 * so apps pass Hugeicons exactly as the template does:
 *   import { HugeiconsIcon } from "@hugeicons/react";
 *   import DashboardSquare01Icon from "@hugeicons/core-free-icons/DashboardSquare01Icon";
 *   <SidebarMenuButton icon={<HugeiconsIcon icon={DashboardSquare01Icon} size={18} strokeWidth={1.5} />}>
 * Core itself carries no icon dependency; only the trigger's panel
 * glyph is drawn inline, in the same stroke-rounded style.
 * ------------------------------------------------------------------ */

interface SidebarContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  /** "expanded" | "collapsed" — mirrors the data-state on <Sidebar>. */
  state: "expanded" | "collapsed";
  /** id of the <Sidebar> element, for the trigger's aria-controls. */
  sidebarId: string;
}

const SidebarContext = createContext<SidebarContextValue | undefined>(undefined);

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}

/** Sub-components that only adapt to collapse degrade gracefully outside
 *  a provider (legacy standalone use): they render expanded. */
function useSidebarOptional(): SidebarContextValue | undefined {
  return useContext(SidebarContext);
}

export interface SidebarProviderProps {
  /** Controlled open state. Omit for uncontrolled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function SidebarProvider({
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  className,
  style,
  children,
}: SidebarProviderProps) {
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const sidebarId = useId();
  return (
    <SidebarContext.Provider
      value={{
        open,
        setOpen,
        toggle: () => setOpen(!open),
        state: open ? "expanded" : "collapsed",
        sidebarId,
      }}
    >
      <div className={cx("gl-sidebar-wrapper", className)} style={style}>
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  /**
   * "floating" (default, the Admin Suite look): sticky panel inset 14px
   * from the window edge, viewport height minus margins, 28px radius on
   * all four corners. "inset": same curved glass panel in normal flow
   * (fills its container's height) — for stages, sheets and split views.
   */
  variant?: "floating" | "inset";
  /** "icon" (default) collapses to the 64px icon rail; "none" never collapses. */
  collapsible?: "icon" | "none";
}

export const Sidebar = forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  { className, variant = "floating", collapsible = "icon", id, children, ...props },
  ref,
) {
  const { open, sidebarId } = useSidebar();
  const expanded = collapsible === "none" ? true : open;
  return (
    <aside
      ref={ref}
      id={id ?? sidebarId}
      data-slot="sidebar"
      data-state={expanded ? "expanded" : "collapsed"}
      data-variant={variant}
      data-collapsible={collapsible}
      className={cx("gl-glass gl-sidebar", className)}
      {...props}
    >
      {children}
    </aside>
  );
});

/** The content column beside the sidebar (the template's .main-col). */
export const SidebarInset = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(
  function SidebarInset({ className, style, ...props }, ref) {
    return (
      <main
        ref={ref}
        data-slot="sidebar-inset"
        className={cx("gl-sidebar-inset", className)}
        style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", ...style }}
        {...props}
      />
    );
  },
);

export const SidebarTrigger = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function SidebarTrigger({ className, onClick, children, ...props }, ref) {
  const { toggle, open, sidebarId } = useSidebar();
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) toggle();
  };
  return (
    <button
      ref={ref}
      type="button"
      onClick={handleClick}
      className={cx("gl-glass gl-button gl-sidebar-trigger", className)}
      aria-label="Toggle Sidebar"
      aria-expanded={open}
      aria-controls={sidebarId}
      data-slot="sidebar-trigger"
      data-size="sm"
      data-icon="only"
      {...props}
    >
      {children ?? (
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="16" rx="4" />
          <line x1="9.5" y1="4" x2="9.5" y2="20" />
        </svg>
      )}
    </button>
  );
});

export const SidebarHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function SidebarHeader({ className, ...props }, ref) {
    return (
      <div ref={ref} data-slot="sidebar-header" className={cx("gl-sidebar-header", className)} {...props} />
    );
  },
);

export const SidebarContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function SidebarContent({ className, ...props }, ref) {
    return (
      <div ref={ref} data-slot="sidebar-content" className={cx("gl-sidebar-content", className)} {...props} />
    );
  },
);

export const SidebarFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function SidebarFooter({ className, ...props }, ref) {
    return (
      <div ref={ref} data-slot="sidebar-footer" className={cx("gl-sidebar-footer", className)} {...props} />
    );
  },
);

/* ---- Brand row (template .brand / .brand-mark / .brand-name) ---- */

export interface SidebarBrandProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Mark tile content. Defaults to the first letter of `name`. */
  mark?: ReactNode;
  /** App name beside the mark. Hidden on the collapsed rail. */
  name?: ReactNode;
  /** Renders the row as a link (the template links the brand home). */
  href?: string;
  children?: ReactNode;
}

export const SidebarBrand = forwardRef<HTMLElement, SidebarBrandProps>(function SidebarBrand(
  { className, style, mark, name, href, children, ...props },
  ref,
) {
  const open = useSidebarOptional()?.open ?? true;
  const rowStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 12,
    minWidth: 0,
    color: "var(--gl-foreground)",
    textDecoration: "none",
    ...(open ? null : { justifyContent: "center" }),
    ...style,
  };
  const content = children ?? (
    <>
      <span
        data-slot="sidebar-brand-mark"
        className="gl-sidebar-brand-mark"
        aria-hidden="true"
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
          background: "color-mix(in srgb, var(--gl-selection) 70%, transparent)",
          boxShadow: "inset 0 0 0 1px var(--gl-separator)",
          color: "var(--gl-fill)",
          fontSize: 16,
          fontWeight: 600,
          lineHeight: 1,
        }}
      >
        {mark ?? (typeof name === "string" ? name.charAt(0) : null)}
      </span>
      {name != null && (
        <span
          data-slot="sidebar-brand-name"
          className="gl-sidebar-brand-name gl-sidebar-label"
          style={{
            fontSize: 16,
            fontWeight: 600,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            ...(open ? null : { display: "none" }),
          }}
        >
          {name}
        </span>
      )}
    </>
  );
  if (href) {
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        data-slot="sidebar-brand"
        className={cx("gl-sidebar-brand", className)}
        style={rowStyle}
        {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {content}
      </a>
    );
  }
  return (
    <div
      ref={ref as React.Ref<HTMLDivElement>}
      data-slot="sidebar-brand"
      className={cx("gl-sidebar-brand", className)}
      style={rowStyle}
      {...props}
    >
      {content}
    </div>
  );
});

/* ---- Sections (group label + menu) ---- */

export interface SidebarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Section heading above the menu. Hidden on the collapsed rail. */
  label?: ReactNode;
}

export const SidebarGroup = forwardRef<HTMLDivElement, SidebarGroupProps>(function SidebarGroup(
  { className, label, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-slot="sidebar-group"
      className={cx("gl-sidebar-group", className)}
      {...(typeof label === "string" ? { "aria-label": label } : null)}
      {...props}
    >
      {label != null && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
      {children}
    </div>
  );
});

export const SidebarGroupLabel = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function SidebarGroupLabel({ className, style, ...props }, ref) {
    const open = useSidebarOptional()?.open ?? true;
    return (
      <div
        ref={ref}
        data-slot="sidebar-group-label"
        className={cx("gl-sidebar-group-label gl-sidebar-label", className)}
        style={{
          padding: "14px 12px 6px",
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: "var(--gl-muted)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          ...(open ? null : { display: "none" }),
          ...style,
        }}
        {...props}
      />
    );
  },
);

export const SidebarSeparator = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function SidebarSeparator({ className, style, ...props }, ref) {
    return (
      <div
        ref={ref}
        role="separator"
        data-slot="sidebar-separator"
        className={cx("gl-sidebar-separator", className)}
        style={{
          height: 1,
          margin: "10px 12px",
          background: "var(--gl-separator)",
          flexShrink: 0,
          ...style,
        }}
        {...props}
      />
    );
  },
);

/* ---- Menu ---- */

export const SidebarMenu = forwardRef<HTMLUListElement, HTMLAttributes<HTMLUListElement>>(
  function SidebarMenu({ className, ...props }, ref) {
    return <ul ref={ref} data-slot="sidebar-menu" className={cx("gl-sidebar-menu", className)} {...props} />;
  },
);

export const SidebarMenuItem = forwardRef<HTMLLIElement, HTMLAttributes<HTMLLIElement>>(
  function SidebarMenuItem({ className, ...props }, ref) {
    return (
      <li ref={ref} data-slot="sidebar-menu-item" className={cx("gl-sidebar-menu-item", className)} {...props} />
    );
  },
);

/** Trailing count (template .side-badge). Also usable standalone in children. */
export const SidebarMenuBadge = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  function SidebarMenuBadge({ className, style, ...props }, ref) {
    const open = useSidebarOptional()?.open ?? true;
    return (
      <span
        ref={ref}
        data-slot="sidebar-menu-badge"
        className={cx("gl-sidebar-menu-badge gl-sidebar-label", className)}
        style={{
          marginLeft: "auto",
          fontSize: 12,
          fontWeight: 400,
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
          color: "var(--gl-muted)",
          ...(open ? null : { display: "none" }),
          ...style,
        }}
        {...props}
      />
    );
  },
);

export interface SidebarMenuButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isActive?: boolean;
  /** Leading 18px icon (Hugeicons in apps, as in the template). */
  icon?: ReactNode;
  /** Trailing count badge, e.g. badge="6". Hidden on the collapsed rail. */
  badge?: ReactNode;
  /** Tooltip on the collapsed rail. Defaults to a string label. */
  tooltip?: string;
}

export const SidebarMenuButton = forwardRef<HTMLButtonElement, SidebarMenuButtonProps>(
  function SidebarMenuButton(
    { className, style, isActive, icon, badge, tooltip, title, children, ...props },
    ref,
  ) {
    const open = useSidebarOptional()?.open ?? true;
    const structured = icon != null || badge != null;
    return (
      <button
        ref={ref}
        type="button"
        data-slot="sidebar-menu-button"
        className={cx("gl-sidebar-menu-button", className)}
        data-active={isActive ? "" : undefined}
        aria-current={isActive ? "page" : undefined}
        title={title ?? (!open ? (tooltip ?? (typeof children === "string" ? children : undefined)) : undefined)}
        style={{
          ...(open ? null : { justifyContent: "center" }),
          ...style,
        }}
        {...props}
      >
        {structured ? (
          <>
            {icon != null && (
              <span
                data-slot="sidebar-menu-icon"
                className="gl-sidebar-menu-icon"
                aria-hidden="true"
                style={{
                  display: "inline-flex",
                  flexShrink: 0,
                  color: "currentColor",
                  opacity: isActive ? 1 : 0.75,
                }}
              >
                {icon}
              </span>
            )}
            <span
              data-slot="sidebar-menu-label"
              className="gl-sidebar-menu-label gl-sidebar-label"
              style={{
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                ...(open ? null : { display: "none" }),
              }}
            >
              {children}
            </span>
            {badge != null && <SidebarMenuBadge>{badge}</SidebarMenuBadge>}
          </>
        ) : (
          children
        )}
      </button>
    );
  },
);

/* ---- Footer user row (template .side-user) ---- */

export interface SidebarUserProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Avatar node — pass Glacia <Avatar> as the template does. */
  avatar?: ReactNode;
  name?: ReactNode;
  /** Secondary line, e.g. "Workspace owner". */
  description?: ReactNode;
  /** Renders the row as a button (account menu trigger). */
  onClick?: ButtonHTMLAttributes<HTMLButtonElement>["onClick"];
  children?: ReactNode;
}

export const SidebarUser = forwardRef<HTMLElement, SidebarUserProps>(function SidebarUser(
  { className, style, avatar, name, description, onClick, children, ...props },
  ref,
) {
  const open = useSidebarOptional()?.open ?? true;
  const rowStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    minWidth: 0,
    padding: "4px 0",
    border: 0,
    background: "transparent",
    color: "var(--gl-foreground)",
    font: "inherit",
    textAlign: "left",
    ...(open ? null : { justifyContent: "center" }),
    ...(onClick ? { cursor: "pointer" } : null),
    ...style,
  };
  const content = children ?? (
    <>
      {avatar}
      {(name != null || description != null) && (
        <span
          data-slot="sidebar-user-text"
          className="gl-sidebar-user-text gl-sidebar-label"
          style={{
            display: open ? "flex" : "none",
            flexDirection: "column",
            lineHeight: 1.35,
            minWidth: 0,
          }}
        >
          {name != null && (
            <strong
              style={{
                fontSize: 13,
                fontWeight: 500,
                color: "var(--gl-foreground)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {name}
            </strong>
          )}
          {description != null && (
            <small
              style={{
                fontSize: 12,
                color: "var(--gl-muted)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {description}
            </small>
          )}
        </span>
      )}
    </>
  );
  if (onClick) {
    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        onClick={onClick}
        data-slot="sidebar-user"
        className={cx("gl-sidebar-user", className)}
        style={rowStyle}
        {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {content}
      </button>
    );
  }
  return (
    <div
      ref={ref as React.Ref<HTMLDivElement>}
      data-slot="sidebar-user"
      className={cx("gl-sidebar-user", className)}
      style={rowStyle}
      {...props}
    >
      {content}
    </div>
  );
});
