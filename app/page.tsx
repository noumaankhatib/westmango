import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Export from "@/components/Export";
import Certifications from "@/components/Certifications";
import About from "@/components/About";
import FarmLocations from "@/components/FarmLocations";
import Brands from "@/components/Brands";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <FarmLocations />
        <Brands />
        <Export />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
