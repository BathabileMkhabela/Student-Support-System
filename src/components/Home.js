// src/pages/Home.js
import React, { useEffect } from 'react';
import HeroSection     from './home/HeroSection';
import FeaturesSection from './home/FeaturesSection';
import ContactSection  from './home/ContactSection';
import MapSection      from './home/MapSection';
import FooterSection   from './home/FooterSection';
import NavBar          from '../components/NavBar';
import ScrollEnhancer  from '../components/common/Scrollenhancer'; // ← new
import AOS from 'aos';
import 'aos/dist/aos.css';

function Home() {
  useEffect(() => {
    AOS.init({ duration: 3000 });
  }, []);

  return (
    <div>
      {/* Scroll progress bar + back-to-top + section dots */}
      <ScrollEnhancer />

      <NavBar />

      <div id="hero-section">
        <HeroSection />
      </div>

      <div id="features-section">
        <FeaturesSection />
      </div>

      <div id="contact-section">
        <ContactSection />
      </div>

      <div id="map-section">
        <MapSection />
      </div>

      <div id="footer-section">
        <FooterSection />
      </div>
    </div>
  );
}

export default Home;