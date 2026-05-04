"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  external?: boolean;
};

interface AdminShellProps {
  navItems: NavItem[];
  settingsItems: NavItem[];
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
  signOutAction: ReactNode;
  children: ReactNode;
}

export function AdminShell({
  navItems,
  settingsItems,
  user,
  signOutAction,
  children,
}: AdminShellProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  const renderNavLink = (item: NavItem) => {
    const active = !item.external && isActive(item.href);
    const className = `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium ${
      active
        ? "text-white bg-white/10"
        : "text-cream-100/70 hover:text-white hover:bg-white/10"
    }`;

    if (item.external) {
      return (
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {item.icon}
          {item.label}
        </a>
      );
    }
    return (
      <Link href={item.href} className={className}>
        {item.icon}
        {item.label}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-cream-50 to-white">
      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-charcoal border-b border-charcoal-700 flex items-center justify-between px-4">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          className="p-2 -ml-2 text-cream-100 hover:text-white"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <Link href="/admin" className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-gold-300 to-saffron flex items-center justify-center shadow-glow">
            <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
          </span>
          <span className="font-serif font-semibold text-white text-base">Aamrit</span>
        </Link>
        <div className="w-9" />
      </header>

      {/* Mobile backdrop */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-charcoal/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 bottom-0 z-50 w-[260px] bg-charcoal border-r border-charcoal-700 flex flex-col transform transition-transform duration-200 ease-out lg:translate-x-0 lg:w-[240px] ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-14 flex items-center justify-between px-4 border-b border-charcoal-700">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-300 to-saffron flex items-center justify-center shadow-glow">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
            </span>
            <span className="font-serif font-semibold text-white text-lg">Aamrit</span>
          </Link>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="lg:hidden p-2 -mr-2 text-cream-100 hover:text-white"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 py-4 overflow-y-auto">
          <ul className="space-y-1 px-2">
            {navItems.map((item) => (
              <li key={item.href}>{renderNavLink(item)}</li>
            ))}
          </ul>

          {settingsItems.length > 0 && (
            <div className="mt-6 pt-6 border-t border-charcoal-700 px-2">
              <p className="px-3 mb-2 text-xs font-medium text-cream-100/40 uppercase tracking-wider">
                Settings
              </p>
              <ul className="space-y-1">
                {settingsItems.map((item) => (
                  <li key={item.href}>{renderNavLink(item)}</li>
                ))}
              </ul>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-charcoal-700">
          <div className="flex items-center gap-3">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={user.name || "Admin"}
                className="w-9 h-9 rounded-full ring-2 ring-gold/30"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-300 to-saffron flex items-center justify-center text-white text-sm font-medium shadow-glow">
                {user.name?.[0]?.toUpperCase() || "A"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {user.name || "Admin"}
              </p>
              <p className="text-xs text-cream-100/50 truncate">{user.email}</p>
            </div>
          </div>
          <div className="mt-3">{signOutAction}</div>
        </div>
      </aside>

      <main className="lg:ml-[240px] min-h-screen">{children}</main>
    </div>
  );
}
