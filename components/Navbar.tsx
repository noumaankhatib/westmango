"use client";

import Image from "next/image";
import { useState } from "react";

const LINKS = [
  ["#top", "Home"],
  ["#about", "About us"],
  ["#farms", "Our farms"],
  ["#brands", "Our brands"],
  ["#export", "Export"],
  ["#certifications", "Certifications"],
  ["#contact", "Contact us"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:pt-5">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl border border-white/70 bg-white/95 px-3 py-2 shadow-lg backdrop-blur-md sm:px-6 sm:py-2.5">
        <a href="#top" aria-label="Westmango Agro Exports home" className="min-w-0 shrink">
          <Image src="/brands/westmango-logo-white.png" alt="Westmango Agro Exports LLP" width={168} height={67} priority className="h-10 w-auto max-w-[168px] rounded-md object-contain sm:h-12" />
        </a>
        <div className="hidden items-center gap-5 lg:flex">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} className="text-sm font-medium text-slate-700 transition-colors hover:text-orange-700">{label}</a>
          ))}
        </div>
        <a href="#contact" className="hidden rounded-full bg-[#c74e26] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#a83c1b] lg:inline-flex">Get in touch</a>
        <button type="button" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-800 lg:hidden">
          <span className="text-xl leading-none" aria-hidden="true">{open ? "×" : "☰"}</span>
        </button>
      </nav>
      {open && (
        <div className="mx-auto mt-2 max-w-7xl rounded-2xl border border-slate-100 bg-white p-2 shadow-xl lg:hidden">
          <div className="grid">
            {LINKS.map(([href, label]) => (
              <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-xl px-4 py-3.5 text-base font-medium text-slate-800 active:bg-orange-50">
                {label}
              </a>
            ))}
          </div>
          <a href="#contact" onClick={() => setOpen(false)} className="mt-1 flex items-center justify-center rounded-xl bg-[#c74e26] px-4 py-3.5 text-base font-semibold text-white">
            Get in touch
          </a>
        </div>
      )}
    </header>
  );
}
