import Image from "next/image";

export default function About() {
  return (
    <section id="about" className="relative scroll-mt-28 overflow-hidden bg-[#faf7f0] py-12 sm:py-16">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 sm:gap-12 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#b84b28] sm:text-sm">About us</p>
          <h2 className="mt-3 max-w-xl text-balance font-serif text-[1.85rem] leading-tight text-[#173c32] sm:mt-4 sm:text-5xl lg:text-6xl">A Konkan-rooted partner for fruit products.</h2>
          <p className="mt-5 text-base leading-relaxed text-slate-700 sm:mt-7 sm:text-lg">
            Westmango Agro Exports LLP brings together the fruit-growing heritage of Ratnagiri and Raigad with the care and consistency our customers expect.
          </p>
          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
            We are wholesalers and retailers of Alphonso mango and Alphonso mango pulp, alongside juices, jams, freeze-dried fruits and coconut products. We work with business partners and retail customers to supply products shaped by the flavour and bounty of the Konkan.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {["Alphonso mango", "Alphonso mango pulp", "Juices & jams", "Freeze-dried fruits", "Coconut products"].map((item) => (
              <span key={item} className="rounded-full border border-[#d7dfd3] bg-white px-4 py-2 text-sm font-medium text-[#315246]">{item}</span>
            ))}
          </div>
        </div>
        <div className="relative min-h-[280px] overflow-hidden rounded-[1.5rem] bg-[#d6e5db] shadow-xl sm:min-h-[520px] sm:rounded-[2rem]">
          <Image src="/img/farms/alphonso-mangoes-mediterranean-sunset.webp" alt="Alphonso mangoes ripening on trees in a terraced orchard above the sea at sunset" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#173c32]/65 via-transparent to-transparent" />
          <p className="absolute bottom-5 left-5 right-5 max-w-sm font-serif text-xl leading-snug text-white sm:bottom-8 sm:left-8 sm:text-3xl">Grown with care. Shared with the world.</p>
        </div>
      </div>
    </section>
  );
}
