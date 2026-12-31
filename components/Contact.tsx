"use client";

import { FormEvent, useState } from "react";

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    event.currentTarget.reset();
  }

  return (
    <section id="contact" className="scroll-mt-28 bg-[#faf7f0] py-12 sm:py-16">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:gap-12 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#b84b28] sm:text-sm">Contact us</p>
          <h2 className="mt-3 text-balance font-serif text-[1.85rem] leading-tight text-[#173c32] sm:mt-4 sm:text-5xl">Write to Westmango Agro Exports.</h2>
          <p className="mt-6 text-lg leading-relaxed text-slate-600">
            For wholesale, retail, and export enquiries, send a note and our team will get back to you.
          </p>
          <address className="mt-6 not-italic rounded-2xl border border-[#e4ddd0] bg-white p-5 sm:mt-8">
            <p className="font-serif text-xl text-[#173c32] sm:text-2xl">Westmango Agro Exports LLP</p>
            <p className="mt-2 max-w-md text-base leading-relaxed text-slate-600">
              Unit no. 1228, Dhopeshwar, Girmadevikond, Rajapur, Ratnagiri - 416702
            </p>
          </address>
        </div>

        <form onSubmit={onSubmit} className="rounded-[1.5rem] border border-slate-100 bg-white p-5 shadow-[0_12px_36px_rgba(20,50,40,0.08)] sm:rounded-[2rem] sm:p-8">
          {submitted ? (
            <div className="flex min-h-[320px] flex-col justify-center">
              <p className="font-serif text-3xl text-[#173c32]">Thank you.</p>
              <p className="mt-3 text-slate-600">Your message is ready. We will be in touch shortly.</p>
              <button type="button" onClick={() => setSubmitted(false)} className="mt-6 w-fit rounded-full bg-[#c74e26] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a83c1b]">
                Send another message
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                Name
                <input required name="name" autoComplete="name" className="min-h-12 w-full rounded-xl border border-slate-200 px-4 py-3 text-base font-normal outline-none ring-[#c74e26] focus:ring-2" />
              </label>
              <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                Email
                <input required type="email" name="email" autoComplete="email" className="min-h-12 w-full rounded-xl border border-slate-200 px-4 py-3 text-base font-normal outline-none ring-[#c74e26] focus:ring-2" />
              </label>
              <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                Phone
                <input required type="tel" name="phone" autoComplete="tel" className="min-h-12 w-full rounded-xl border border-slate-200 px-4 py-3 text-base font-normal outline-none ring-[#c74e26] focus:ring-2" />
              </label>
              <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                Message
                <textarea required name="message" rows={5} className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-base font-normal outline-none ring-[#c74e26] focus:ring-2" />
              </label>
              <button type="submit" className="mt-2 min-h-12 rounded-full bg-[#c74e26] px-6 py-3.5 text-base font-semibold text-white hover:bg-[#a83c1b]">
                Send message
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
