import { MotionConfig } from "framer-motion";
import Navigation from "./components/Navigation";
import Hero from "./components/Hero";
import About from "./components/About";
import Services from "./components/Services";
import Projects from "./components/Projects";
import Explore from "./components/Explore";
import Process from "./components/Process";
import WhyUs from "./components/WhyUs";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Stage from "./components/engine/Stage";
import { MotionPreference } from "./components/MotionToggle";
import FaviconMotion from "./components/FaviconMotion";

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Stage />
      <MotionPreference />
      <FaviconMotion />
      <Navigation />
      <main id="main">
        <Hero />
        <About />
        <Services />
        <Projects />
        <Explore />
        <Process />
        <WhyUs />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  );
}
