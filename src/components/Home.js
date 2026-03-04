import React, { useEffect } from 'react';
import HeroSection from './home/HeroSection';
import FeaturesSection from './home/FeaturesSection';
import ContactSection from './home/ContactSection';
import MapSection from './home/MapSection';
import FooterSection from './home/FooterSection';
import AOS from 'aos';
import 'aos/dist/aos.css';
import NavBar from '../components/NavBar';



function Home() {

  useEffect(() => {
    AOS.init({ duration: 3000 });
  }, []);

  return (
    <div>
      <NavBar/>
      <HeroSection />
      <FeaturesSection />
      <ContactSection />
      <MapSection />
      <FooterSection />
    </div>
  );
}

export default Home;
