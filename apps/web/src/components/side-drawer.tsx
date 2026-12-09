'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MenuIcon, CloseIcon } from '@/components/shop/icons';
import { cx } from '@/components/ui';

/**
 * A menu that slides in from the left: a native modal <dialog>, so focus stays inside, Escape and a
 * click on the backdrop close it, and the page behind cannot be scrolled. It also closes when a link
 * inside it is followed. Used by the shop header and the admin top bar.
 */
export function SideDrawer({
  title,
  header,
  footer,
  children,
  buttonClassName,
  buttonLabel = 'Menu',
  showButtonLabel = false,
}: {
  /** Accessible name of the drawer, e.g. "Shop menu". */
  title: string;
  /** Shown at the top of the drawer next to the close button (a logo, a heading). */
  header?: ReactNode;
  /** Pinned to the bottom of the drawer. */
  footer?: ReactNode;
  children: ReactNode;
  buttonClassName?: string;
  buttonLabel?: string;
  showButtonLabel?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={showButtonLabel ? undefined : buttonLabel}
        className={cx(
          'inline-flex shrink-0 items-center gap-2 rounded-control text-ink-muted transition-colors hover:text-petrol',
          buttonClassName,
        )}
      >
        <MenuIcon className="size-6" />
        {showButtonLabel ? <span className="text-sm font-semibold">{buttonLabel}</span> : null}
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          // A click on the backdrop, or on a link (also one to the page already open).
          if (e.target === dialog.current) setOpen(false);
          else if (e.target instanceof Element && e.target.closest('a[href]')) setOpen(false);
        }}
        aria-label={title}
        className="drawer-left-in m-0 mr-auto h-dvh max-h-dvh w-[85vw] max-w-sm bg-surface p-0 text-ink shadow-raised backdrop:bg-petrol/45"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
            <div className="min-w-0">{header}</div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="shrink-0 rounded-full p-2 text-ink-muted transition-colors hover:bg-neutral-100 hover:text-ink"
            >
              <CloseIcon />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-4">{children}</div>
          {footer ? <div className="border-t border-line px-5 py-4">{footer}</div> : null}
        </div>
      </dialog>
    </>
  );
}
