// MapSection.js (using your coordinates)
import React from 'react';
import './MapSection.css';

function MapSection() {
  return (
    <section className="map-section py-5" data-aos="fade-up">
      <div className="container">
        <h2 className="h4 fw-bold text-center mb-4 text-accent">Visit Our Campus</h2>
        <div className="ratio ratio-16x9 shadow rounded overflow-hidden map-frame">
          <iframe
            title="TUT Polokwane Campus"
            src={`https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d14409.47904389997!2d29.361790!3d-23.839190!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1ec6c83df7f5142b%3A0x5ec0a0d9e2842f14!2sTshwane%20University%20of%20Technology%20-%20Polokwane%20Campus!5e0!3m2!1sen!2sza!4v1680896938264!5m2!1sen!2sza`}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </div>
    </section>
  );
}

export default MapSection;
