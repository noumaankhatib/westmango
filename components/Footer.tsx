import Image from "next/image";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="grad-charcoal text-white/80 relative overflow-hidden">
      <span className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />
      <div className="mx-auto max-w-7xl px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <a href="#top" className="inline-flex">
              <Image src="/brands/westmango-logo-white.png" alt="Westmango Agro Exports LLP" width={220} height={88} className="h-16 w-auto rounded-md object-contain" />
            </a>
            <p className="mt-5 text-white/70 max-w-md leading-relaxed">
              Wholesalers and retailers of Alphonso mango pulp, juices, jams, freeze-dried fruits and coconut products — rooted in Ratnagiri and Raigad.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-white text-[11px] font-semibold uppercase tracking-[0.22em]">Explore</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-white/80 sm:block sm:space-y-2.5">
              {[
                ["#top", "Home"],
                ["#about", "About us"],
                ["#farms", "Our farms"],
                ["#brands", "Our brands"],
                ["#export", "Export"],
                ["#certifications", "Certifications"],
                ["#contact", "Contact us"],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="inline-flex py-1 transition-colors hover:text-gold">{label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-white text-[11px] font-semibold uppercase tracking-[0.22em]">Get in Touch</p>
            <p className="mt-4 text-white font-medium">Westmango Agro Exports LLP</p>
            <p className="mt-2 text-white/75 leading-relaxed">
              Unit no. 1228, Dhopeshwar, Girmadevikond, Rajapur, Ratnagiri - 416702
            </p>
          </div>
        </div>

        <div className="mt-10 sm:mt-14 pt-6 sm:pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3 text-xs sm:text-sm text-white/55 text-center sm:text-left">
          <p>© {year} Westmango Agro Exports LLP</p>
          <p className="max-w-md text-[10px] leading-relaxed sm:text-xs">Aamrit Farms · Ratnagiri Gold · Raigad Gold · Tropical Eats · Westmango Agro Exports</p>
        </div>
      </div>
    </footer>
  );
}
