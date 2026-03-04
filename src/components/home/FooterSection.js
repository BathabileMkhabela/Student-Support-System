// FooterSection.js
import React from 'react';

function FooterSection() {
  return (
    <section>
      <div style={{ background: 'linear-gradient(to bottom, #e3f2fd, #bbdefb)' }}>
        <footer className="bg-light py-4 text-center text-muted">
          &copy; {new Date().getFullYear()} Smart Student Help Desk – Software Engineers (Pty) Ltd. All rights reserved.
        </footer>
      </div>
    </section>
  );
}

export default FooterSection;
