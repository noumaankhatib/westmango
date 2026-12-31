import Image from "next/image";

const BRANDS = [
  { name: "Aamrit Farms", use: "B2B products", image: "/brands/aamrit-farms.jpeg", alt: "Aamrit Farms logo", tone: "bg-[#f7f7f7]", pill: "bg-orange-50 text-[#c2410c] ring-orange-200" },
  { name: "Ratnagiri Gold", use: "Alphonso mango wholesale", wordmark: ["RATNAGIRI", "GOLD"], tone: "bg-[#f3c15b]", ink: "text-[#1c2430]", gold: "text-[#7a3412]", mark: "text-[#7a3412]", icon: "✦", pill: "bg-[#fff6df] text-[#8a4b12] ring-[#f0d48a]" },
  { name: "Raigad Gold", use: "Alphonso mango wholesale", wordmark: ["RAIGAD", "GOLD"], tone: "bg-[#16382f]", ink: "text-[#f6f1e6]", gold: "text-[#e2b15a]", mark: "text-[#e2b15a]", icon: "❧", pill: "bg-[#e7f2ec] text-[#16382f] ring-[#b7d4c4]" },
  { name: "Tropical Eats", use: "Direct to consumer", image: "/brands/tropical-eats.jpeg", alt: "Tropical Eats logo", tone: "bg-[#a0dada]", pill: "bg-[#e5f7f7] text-[#0f6f72] ring-[#b7e4e4]" },
  { name: "Westmango Agro Exports", use: "Exports", image: "/brands/westmango-logo-white.png", alt: "Westmango Agro Exports LLP logo", tone: "bg-white", pill: "bg-[#eef0f8] text-[#1e2a5a] ring-[#cfd5ea]" },
];

export default function Brands() {
  return (
    <section id="brands" className="scroll-mt-28 bg-white pt-6 pb-12 sm:pt-8 sm:pb-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#b84b28] sm:text-sm">Our brands</p>
          <h2 className="mt-3 text-balance font-serif text-[1.85rem] leading-tight text-[#173c32] sm:mt-4 sm:text-5xl">One Konkan heritage, many ways to enjoy it.</h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">Each brand serves a distinct part of our work, from business supply and wholesale to retail and exports.</p>
        </div>
        <div className="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {BRANDS.map((brand) => (
            <article key={brand.name} className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-[0_12px_36px_rgba(20,50,40,0.08)]">
              <div className={`flex h-44 items-center justify-center p-5 sm:h-52 sm:p-6 ${brand.tone}`}>
                {brand.image ? (
                  <Image src={brand.image} alt={brand.alt!} width={480} height={300} className="max-h-full max-w-full object-contain" />
                ) : (
                  <div className={`relative text-center ${brand.ink}`}>
                    <span className={`absolute -top-8 left-1/2 -translate-x-1/2 text-3xl ${brand.mark}`} aria-hidden="true">{brand.icon}</span>
                    <p className="font-serif text-2xl font-bold tracking-[0.08em] sm:text-3xl sm:tracking-[0.12em]">{brand.wordmark![0]}</p>
                    <p className={`mt-1 font-serif text-lg font-semibold tracking-[0.22em] sm:text-xl sm:tracking-[0.42em] ${brand.gold}`}>{brand.wordmark![1]}</p>
                  </div>
                )}
              </div>
              <div className="flex flex-col items-start gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <h3 className="font-serif text-xl font-semibold text-[#173c32]">{brand.name}</h3>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ring-1 ${brand.pill}`}>
                  <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                  {brand.use}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
