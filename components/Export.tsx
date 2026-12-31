import Image from "next/image";

const PRODUCTS = [
  { name: "Alphonso & Kesar Mangoes", image: "/img/export/kesar-mangoes.jpg", alt: "Ripe Alphonso and Kesar mangoes" },
  { name: "Alphonso Mango Pulp", image: "/img/export/alphonso-mango-pulp.jpg", alt: "Jar and bowl of Alphonso mango pulp" },
  { name: "Fruit Jams", image: "/img/export/fruit-jams.jpg", alt: "Jars of golden fruit jam with mango pieces" },
  { name: "Freeze-Dried Fruits", image: "/img/export/freeze-dried-fruits.jpg", alt: "Bowl of freeze-dried mango slices" },
  { name: "Fruit Juices", image: "/img/export/fruit-juices.jpg", alt: "Glass and bottle of mango juice" },
  { name: "Coconut Products", image: "/img/export/coconut-products.jpg", alt: "Coconut, coconut milk and coconut oil" },
];

const COUNTRIES = [
  { flag: "🇦🇪", name: "UAE" },
  { flag: "🇶🇦", name: "Qatar" },
  { flag: "🇸🇦", name: "Saudi Arabia" },
  { flag: "🇬🇧", name: "United Kingdom" },
  { flag: "🇺🇸", name: "United States" },
];

export default function Export() {
  return (
    <section id="export" className="scroll-mt-28 bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-[1.5rem] shadow-xl sm:rounded-[2rem]">
          <Image src="/img/export/export-hero-sunrise.webp" alt="Alphonso mangoes in a Westmango wooden crate with an airplane, cargo ship, world globe and Konkan coastline" fill priority sizes="(max-width: 1280px) 100vw, 1200px" className="object-cover object-center" />
          <div className="absolute inset-0 sm:hidden" style={{ background: "linear-gradient(to bottom, rgba(10,32,26,0.55) 0%, rgba(10,32,26,0.88) 26%, rgba(10,32,26,0.95) 100%)" }} />
          <div className="absolute inset-0 hidden sm:block" style={{ background: "linear-gradient(to right, rgba(10,32,26,1) 0%, rgba(10,32,26,1) 24%, rgba(10,32,26,0.82) 40%, rgba(10,32,26,0.45) 56%, rgba(10,32,26,0) 74%)" }} />
          <div className="relative flex min-h-[420px] items-center px-6 py-12 sm:min-h-[480px] sm:px-12 sm:py-16 lg:min-h-[540px] lg:px-16">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#f6bf45] sm:text-sm">Export</p>
              <h2 className="mt-3 text-balance font-serif text-[1.85rem] leading-tight text-white sm:mt-4 sm:text-5xl lg:text-6xl">From the Konkan coast to the world.</h2>
              <p className="mt-5 text-base leading-relaxed text-white/85 sm:mt-6 sm:text-lg">
                Rooted in the fertile lands of Konkan, Tropical Eats brings the goodness of Indian fruits to markets across the globe. From the celebrated Ratnagiri Alphonso and Kesar mangoes to carefully prepared fruit products, we share the flavours of our farms with customers worldwide.
              </p>
            </div>
          </div>
        </div>

        {/* What We Export */}
        <div className="mt-14 sm:mt-20">
          <h3 className="font-serif text-2xl text-[#173c32] sm:text-3xl">What We Export</h3>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:mt-8 sm:gap-5 lg:grid-cols-3">
            {PRODUCTS.map((item) => (
              <li key={item.name} className="overflow-hidden rounded-3xl border border-[#e4ddd0] bg-[#faf7f0] shadow-[0_12px_36px_rgba(20,50,40,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(20,50,40,0.12)]">
                <div className="relative aspect-[4/3] bg-[#f3e6cf]">
                  <Image src={item.image} alt={item.alt} fill sizes="(max-width: 1024px) 50vw, 33vw" className="object-cover" />
                </div>
                <p className="px-4 py-4 font-serif text-base leading-snug text-[#173c32] sm:px-5 sm:py-5 sm:text-lg">{item.name}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Our Global Reach */}
        <div className="mt-14 rounded-[1.5rem] border border-[#e4ddd0] bg-[#faf7f0] px-5 py-10 text-center sm:mt-20 sm:rounded-[2rem] sm:px-10 sm:py-14">
          <h3 className="font-serif text-2xl text-[#173c32] sm:text-3xl">Our Global Reach</h3>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-slate-600">Our products travel from India to customers across:</p>
          <ul className="mx-auto mt-7 flex max-w-4xl flex-wrap justify-center gap-3 sm:gap-4">
            {COUNTRIES.map((country) => (
              <li key={country.name} className="flex items-center gap-2.5 rounded-full border border-[#e4ddd0] bg-white px-4 py-2.5 shadow-[0_4px_14px_rgba(20,50,40,0.05)] sm:px-5 sm:py-3">
                <span className="text-xl sm:text-2xl" aria-hidden="true">{country.flag}</span>
                <span className="text-sm font-medium text-[#173c32] sm:text-base">{country.name}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Closing line */}
        <p className="mt-12 text-center text-balance font-serif text-xl leading-snug text-[#173c32] sm:mt-16 sm:text-3xl">
          A taste of the Konkan, enjoyed around the world.
        </p>
      </div>
    </section>
  );
}
