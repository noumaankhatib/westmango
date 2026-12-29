import Image from "next/image";

const BRANDS = [
  { name: "Aamrit Farms", use: "B2B products", image: "/brands/aamrit-farms.jpeg", alt: "Aamrit Farms logo", tone: "bg-white" },
  { name: "Ratnagiri Gold", use: "Alphonso mango wholesale", wordmark: ["RATNAGIRI", "GOLD"], tone: "bg-[#f7f1e3]" },
  { name: "Raigad Gold", use: "Alphonso mango wholesale", wordmark: ["RAIGAD", "GOLD"], tone: "bg-[#f7f1e3]" },
  { name: "Tropical Eats", use: "Direct to consumer", image: "/brands/tropical-eats.jpeg", alt: "Tropical Eats logo", tone: "bg-[#a4ddde]" },
  { name: "Westmango Agro Exports", use: "Exports", image: "/brands/westmango-logo.png", alt: "Westmango Agro Exports LLP logo", tone: "bg-[#47704c]" },
];

export default function Brands() {
  return (
    <section id="brands" className="scroll-mt-28 bg-white py-16 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#b84b28] sm:text-sm">Our brands</p>
          <h2 className="mt-4 font-serif text-3xl text-[#173c32] sm:text-5xl">One Konkan heritage, many ways to enjoy it.</h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">Each brand serves a distinct part of our work, from business supply and wholesale to retail and exports.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BRANDS.map((brand) => (
            <article key={brand.name} className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-[0_12px_36px_rgba(20,50,40,0.08)]">
              <div className={`flex h-52 items-center justify-center p-6 ${brand.tone}`}>
                {brand.image ? (
                  <Image src={brand.image} alt={brand.alt!} width={480} height={300} className="max-h-full max-w-full object-contain" />
                ) : (
                  <div className="relative text-center text-[#28513d]">
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-3xl text-[#c77d29]" aria-hidden="true">✦</span>
                    <p className="font-serif text-2xl font-bold tracking-[0.08em] sm:text-3xl sm:tracking-[0.12em]">{brand.wordmark![0]}</p>
                    <p className="mt-1 font-serif text-lg font-semibold tracking-[0.28em] text-[#bd7628] sm:text-xl sm:tracking-[0.42em]">{brand.wordmark![1]}</p>
                  </div>
                )}
              </div>
              <div className="flex flex-col items-start gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <h3 className="font-serif text-xl font-semibold text-[#173c32]">{brand.name}</h3>
                <span className="rounded-full bg-[#f5f3ed] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">{brand.use}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
