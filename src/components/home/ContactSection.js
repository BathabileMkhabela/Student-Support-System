// ContactSection.js
import React, { useRef, useState } from "react";
import emailjs from "emailjs-com";
import "./ContactSection.css";

function ContactSection() {
  const formRef = useRef(null);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    if (!formRef.current) return;

    setSending(true);
    emailjs
      .sendForm(
        process.env.REACT_APP_EMAILJS_SERVICE_ID,
        process.env.REACT_APP_EMAILJS_TEMPLATE_ID,
        formRef.current,
        process.env.REACT_APP_EMAILJS_PUBLIC_KEY
      )
      .then(
        () => {
          setSent(true);
          setSending(false);
          formRef.current.reset();
        },
        (err) => {
          console.error("EmailJS failed:", err);
          setSending(false);
          alert("Failed to send message. Please try again.");
        }
      );
  };

  return (
    <section className="contact-section py-5" data-aos="fade-up">
      <div className="container">

        {/* Header */}
        <div className="text-center mb-5">
          <h2 className="fw-bold text-accent mb-2">Contact Our Team</h2>
          <p className="text-lightgray">
            Questions, feedback, or partnerships — we’d love to hear from you.
          </p>
        </div>

        {/* Info row */}
        <div className="row justify-content-center mb-4">
          <div className="col-md-8 col-lg-6">
            <div className="contact-info">
              <div>
                <i className="bi bi-envelope-fill"></i>
                <span>support@sshd.com</span>
              </div>
              <div>
                <i className="bi bi-geo-alt-fill"></i>
                <span>Polokwane, Limpopo, South Africa</span>
              </div>
              <div>
                <i className="bi bi-github"></i>
                <a
                  href="https://github.com/LIKESTEM"
                  target="_blank"
                  rel="noreferrer"
                >
                  github.com/SmartStudentHelpDesk
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="row justify-content-center">
          <div className="col-12 col-lg-8">
            <div className="contact-card">
              <div className="card-body">
                {!sent ? (
                  <form ref={formRef} onSubmit={onSubmit} className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Name</label>
                      <input
                        name="user_name"
                        className="form-control form-control-dark"
                        placeholder="Your name"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Email</label>
                      <input
                        name="user_email"
                        type="email"
                        className="form-control form-control-dark"
                        placeholder="you@example.com"
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label">Message</label>
                      <textarea
                        name="message"
                        className="form-control form-control-dark"
                        rows="5"
                        placeholder="How can we help?"
                        required
                      />
                    </div>

                    <div className="col-12 d-flex flex-wrap gap-3 mt-2">
                      <button
                        className="btn btn-accent px-4"
                        disabled={sending}
                      >
                        {sending ? "Sending…" : "Send Message"}
                      </button>

                      <a
                        className="btn btn-outline-accent"
                        href="https://wa.me/27638165250"
                        target="_blank"
                        rel="noreferrer"
                      >
                        WhatsApp
                      </a>

                      <a
                        className="btn btn-outline-accent"
                        href="https://www.linkedin.com/in/thabiso-tapala-005835230/"
                        target="_blank"
                        rel="noreferrer"
                      >
                        LinkedIn
                      </a>
                    </div>
                  </form>
                ) : (
                  <div className="contact-success">
                    <i className="bi bi-check-circle-fill"></i>
                    <h5>Message sent</h5>
                    <p>We’ll get back to you shortly.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

export default ContactSection;
