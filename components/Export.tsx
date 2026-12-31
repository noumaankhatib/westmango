const COUNTRIES = [
  { flag: "🇦🇪", name: "UAE" },
  { flag: "🇶🇦", name: "Qatar" },
  { flag: "🇸🇦", name: "Saudi Arabia" },
  { flag: "🇬🇧", name: "UK" },
  { flag: "🇺🇸", name: "USA" },
];

const PRODUCTS = ["Ratnagiri Alphonso mango", "Kesar mango", "Alphonso mango pulp", "Fruit jams", "Freeze-dried fruits", "Fruit juices", "Coconut products"];

export default function Export() {
  return (
    <section id="export" className="scroll-mt-28 bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#b84b28] sm:text-sm">Export</p>
          <h2 className="mt-3 text-balance font-serif text-[1.85rem] leading-tight text-[#173c32] sm:mt-4 sm:text-5xl">From the Konkan coast to markets abroad.</h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:mt-6 sm:text-lg">
            We export Ratnagiri Alphonso mango and Kesar mango, Alphonso mango pulp, and other fruit products including fruit jams, freeze-dried fruits, fruit juices, and coconut products.
          </p>
        </div>
        <ul className="mt-8 flex flex-wrap gap-2">
          {PRODUCTS.map((item) => (
            <li key={item} className="rounded-full border border-[#d7dfd3] bg-[#faf7f0] px-4 py-2 text-sm font-medium text-[#315246]">{item}</li>
          ))}
        </ul>
        <div className="mt-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#173c32]">Countries we export to</p>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {COUNTRIES.map((country) => (
              <li key={country.name} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-[#faf7f0] px-4 py-4">
                <span className="text-2xl" aria-hidden="true">{country.flag}</span>
                <span className="font-medium text-[#173c32]">{country.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
