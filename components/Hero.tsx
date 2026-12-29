import Image from "next/image";

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] items-end overflow-hidden bg-[#183b31] pt-24">
      <Image src="/img/unsplash/1591073113125-e46713c829ed.jpg" alt="Sunlight filtering through a mango orchard" fill priority sizes="100vw" className="object-cover object-[center_30%]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#102b24] via-[#102b24]/80 to-[#102b24]/35 sm:bg-gradient-to-r sm:from-[#102b24]/90 sm:via-[#102b24]/55 sm:to-[#102b24]/10" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-10 pt-28 sm:px-8 sm:pb-32 sm:pt-20 lg:px-10">
        <p className="mb-5 inline-flex max-w-full items-center rounded-full border border-white/30 bg-white/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-orange-100 backdrop-blur-sm sm:px-4 sm:text-sm sm:tracking-[0.2em]">
          Westmango Agro Exports LLP
        </p>
        <h1 className="max-w-4xl text-balance font-serif text-[2.15rem] font-medium leading-[1.08] tracking-tight text-white min-[380px]:text-[2.4rem] sm:text-6xl lg:text-8xl">
          From Konkan soil,
          <span className="mt-2 block text-[#ffc45e]">to tables everywhere.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-xl">
          Rooted in Ratnagiri and Raigad, we bring Alphonso mangoes and fruit products from our farms to customers and partners across India and the world.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
          <a href="#farms" className="rounded-full bg-[#c74e26] px-6 py-3.5 text-center text-sm font-semibold text-white shadow-lg transition hover:bg-[#a83c1b] sm:text-base">Explore our farms</a>
          <a href="#brands" className="rounded-full border border-white/70 bg-white/10 px-6 py-3.5 text-center text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-base">Meet our brands</a>
        </div>
        <div className="mt-8 grid max-w-2xl grid-cols-3 gap-2 border-t border-white/25 pt-5 text-white sm:mt-12 sm:gap-5 sm:pt-6">
          <div className="min-w-0"><p className="font-serif text-xl leading-none sm:text-4xl">1985</p><p className="mt-1 text-[10px] uppercase leading-tight text-white/70 sm:text-xs">Established</p></div>
          <div className="min-w-0"><p className="font-serif text-xl leading-none sm:text-4xl">600+</p><p className="mt-1 text-[10px] uppercase leading-tight text-white/70 sm:text-xs">Farm acres</p></div>
          <div className="min-w-0"><p className="font-serif text-xl leading-none sm:text-4xl">22,000+</p><p className="mt-1 text-[10px] uppercase leading-tight text-white/70 sm:text-xs">Mango trees</p></div>
        </div>
      </div>
    </section>
  );
}
