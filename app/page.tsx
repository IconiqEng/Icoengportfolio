import { MotionConfig } from "framer-motion";
import Navigation from "./components/Navigation";
import Hero from "./components/Hero";
import Approach from "./components/Approach";
import Services from "./components/Services";
import Work from "./components/Work";
import WhyUs from "./components/WhyUs";
import Workflow from "./components/Workflow";
import Trust from "./components/Trust";
import Studio from "./components/Studio";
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
        <Approach />
        <Services />
        <Work />
        <WhyUs />
        <Workflow />
        <Trust />
        <Studio />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  );
}
