const CERTIFICATIONS = [
  { title: "IEC", detail: "AADFW7235N" },
  { title: "APEDA", detail: "Membership no. 208198" },
  { title: "GI", detail: "AU/72903/GI/139/2173" },
  { title: "FSSAI", detail: "Registration number to be allotted" },
];

export default function Certifications() {
  return (
    <section id="certifications" className="scroll-mt-28 bg-[#faf7f0] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#b84b28] sm:text-sm">Certifications</p>
          <h2 className="mt-3 text-balance font-serif text-[1.85rem] leading-tight text-[#173c32] sm:mt-4 sm:text-5xl">Registered for trade, export, and food safety.</h2>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CERTIFICATIONS.map((item) => (
            <li key={item.title} className="rounded-3xl border border-[#e4ddd0] bg-white p-6 shadow-[0_12px_36px_rgba(20,50,40,0.06)]">
              <p className="font-serif text-2xl text-[#173c32]">{item.title}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
