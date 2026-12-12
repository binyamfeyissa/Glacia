import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from "react";
import { cx } from "./internal/cx";

const STACK_RADIUS = "var(--gl-stack-radius)";

/* Round the outer cells of a row. The stylesheet tries this with
   `.gl-table-header > .gl-table-head:first-child`, which never matches
   (thead > tr > th), so the header band painted square corners — visibly
   so on the right. Applied here to the real first/last cells instead. */
function roundRowCells(row: ReactNode, edge: "top" | "bottom"): ReactNode {
  if (!isValidElement(row)) return row;
  const cells = Children.toArray((row.props as { children?: ReactNode }).children);
  if (!cells.length) return row;
  const rounded = cells.map((cell, index) => {
    if (!isValidElement(cell) || (index !== 0 && index !== cells.length - 1)) return cell;
    const style = (cell.props as { style?: CSSProperties }).style;
    const corner: CSSProperties =
      edge === "top"
        ? {
            ...(index === 0 ? { borderTopLeftRadius: STACK_RADIUS } : null),
            ...(index === cells.length - 1 ? { borderTopRightRadius: STACK_RADIUS } : null),
          }
        : {
            ...(index === 0 ? { borderBottomLeftRadius: STACK_RADIUS } : null),
            ...(index === cells.length - 1 ? { borderBottomRightRadius: STACK_RADIUS } : null),
          };
    return cloneElement(cell as ReactElement<{ style?: CSSProperties }>, {
      style: { ...corner, ...style },
    });
  });
  return cloneElement(row as ReactElement<{ children?: ReactNode }>, { children: rounded });
}

export const Table = forwardRef<HTMLTableElement, HTMLAttributes<HTMLTableElement>>(
  function Table({ className, style, ...props }, ref) {
    return (
      <div
        className="gl-table-wrapper"
        // clip-path, not just overflow + radius: Chromium does not clip a
        // descendant's backdrop-filter to an ancestor's rounded overflow,
        // which left a coloured square box behind the table's corners.
        style={{ clipPath: `inset(0 round ${STACK_RADIUS})`, width: "100%", maxWidth: "100%", minWidth: 0, overflowX: "auto" }}
      >
        <table
          ref={ref}
          className={cx("gl-glass gl-table", className)}
          // The glass element carries the curve itself, both sides, so its
          // backdrop, tint and rim are clipped by its own radius.
          style={{ borderRadius: STACK_RADIUS, width: "100%", ...style }}
          {...props}
        />
      </div>
    );
  },
);

export const TableHeader = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  function TableHeader({ className, children, ...props }, ref) {
    return (
      <thead ref={ref} className={cx("gl-table-header", className)} {...props}>
        {Children.map(children, (row) => roundRowCells(row, "top"))}
      </thead>
    );
  },
);

export const TableBody = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  function TableBody({ className, ...props }, ref) {
    return <tbody ref={ref} className={cx("gl-table-body", className)} {...props} />;
  },
);

export const TableFooter = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  function TableFooter({ className, children, ...props }, ref) {
    const rows = Children.toArray(children);
    return (
      <tfoot ref={ref} className={cx("gl-table-footer", className)} {...props}>
        {rows.map((row, index) =>
          index === rows.length - 1 ? roundRowCells(row, "bottom") : row,
        )}
      </tfoot>
    );
  },
);

export const TableRow = forwardRef<HTMLTableRowElement, HTMLAttributes<HTMLTableRowElement>>(
  function TableRow({ className, ...props }, ref) {
    return <tr ref={ref} className={cx("gl-table-row", className)} {...props} />;
  },
);

export const TableHead = forwardRef<HTMLTableCellElement, ThHTMLAttributes<HTMLTableCellElement>>(
  function TableHead({ className, ...props }, ref) {
    return <th ref={ref} className={cx("gl-table-head", className)} {...props} />;
  },
);

export const TableCell = forwardRef<HTMLTableCellElement, TdHTMLAttributes<HTMLTableCellElement>>(
  function TableCell({ className, ...props }, ref) {
    return <td ref={ref} className={cx("gl-table-cell", className)} {...props} />;
  },
);

export const TableCaption = forwardRef<HTMLTableCaptionElement, HTMLAttributes<HTMLTableCaptionElement>>(
  function TableCaption({ className, ...props }, ref) {
    return <caption ref={ref} className={cx("gl-table-caption", className)} {...props} />;
  },
);
