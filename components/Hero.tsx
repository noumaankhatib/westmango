import Image from "next/image";

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-[#183b31]">
      <Image src="/img/unsplash/1591073113125-e46713c829ed.jpg" alt="Sunlight filtering through a mango orchard" fill priority sizes="100vw" className="object-cover object-[center_30%]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#102b24] via-[#102b24]/75 to-[#102b24]/30 sm:bg-gradient-to-r sm:from-[#102b24]/90 sm:via-[#102b24]/55 sm:to-[#102b24]/15" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-8 pt-28 sm:px-8 sm:pb-10 lg:px-10 lg:pb-14">
        <p className="mb-4 inline-flex max-w-full items-center rounded-full border border-white/30 bg-white/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-orange-100 backdrop-blur-sm sm:mb-5 sm:px-4 sm:text-sm sm:tracking-[0.18em]">
          Westmango Agro Exports LLP
        </p>
        <h1 className="max-w-4xl text-balance font-serif font-medium leading-[1.05] tracking-tight text-white text-[clamp(2.05rem,4.4vw,5.25rem)]">
          From Konkan soil,
          <span className="mt-1 block text-[#ffc45e] sm:mt-2">to tables everywhere.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:mt-6 sm:text-lg lg:text-xl">
          Rooted in Ratnagiri and Raigad, we bring Alphonso mangoes and fruit products from our farms to customers and partners across India and the world.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:mt-8 sm:flex sm:flex-wrap">
          <a href="#farms" className="rounded-full bg-[#c74e26] px-6 py-3.5 text-center text-sm font-semibold text-white shadow-lg transition hover:bg-[#a83c1b] sm:text-base">Explore our farms</a>
          <a href="#brands" className="rounded-full border border-white/70 bg-white/10 px-6 py-3.5 text-center text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-base">Meet our brands</a>
        </div>
        <div className="mt-6 grid max-w-2xl grid-cols-3 gap-3 border-t border-white/25 pt-4 text-white sm:mt-8 sm:gap-5 sm:pt-5">
          <div className="min-w-0"><p className="font-serif text-xl leading-none sm:text-3xl lg:text-4xl">1985</p><p className="mt-1 text-[10px] uppercase leading-tight text-white/70 sm:text-xs">Established</p></div>
          <div className="min-w-0"><p className="font-serif text-xl leading-none sm:text-3xl lg:text-4xl">600+</p><p className="mt-1 text-[10px] uppercase leading-tight text-white/70 sm:text-xs">Farm acres</p></div>
          <div className="min-w-0"><p className="font-serif text-xl leading-none sm:text-3xl lg:text-4xl">22,000+</p><p className="mt-1 text-[10px] uppercase leading-tight text-white/70 sm:text-xs">Mango trees</p></div>
        </div>
      </div>
    </section>
  );
}
