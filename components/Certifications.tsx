import Image from "next/image";

const CERTIFICATIONS = [
  { title: "IEC", detail: "AADFW7235N", logo: "/img/certifications/iec.png", width: 600, height: 599, alt: "Indian Import Export Code seal" },
  { title: "APEDA", detail: "Membership no. 208198", logo: "/img/certifications/apeda.webp", width: 700, height: 536, alt: "APEDA logo" },
  { title: "GI", detail: "AU/72903/GI/139/2173", logo: "/img/certifications/gi-logo.svg", width: 179, height: 283, alt: "Geographical Indication logo", unoptimized: true },
  { title: "FSSAI", logo: "/img/certifications/fssai.png", width: 500, height: 246, alt: "FSSAI logo" },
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
            <li key={item.title} className="flex flex-col rounded-3xl border border-[#e4ddd0] bg-white p-5 shadow-[0_12px_36px_rgba(20,50,40,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(20,50,40,0.12)]">
              <div className="flex h-32 items-center justify-center rounded-2xl bg-[#faf7f0] px-6 sm:h-36">
                <Image
                  src={item.logo}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  unoptimized={item.unoptimized}
                  className="h-full w-auto max-w-full object-contain"
                />
              </div>
              <div className="mt-5 px-1">
                <p className="font-serif text-2xl text-[#173c32]">{item.title}</p>
                {item.detail ? <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.detail}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
