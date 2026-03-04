
// HeroSection.jsx
import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import "./HeroSection.css";

const quizImages = [
  "/images/bg2.png",
  "/images/bg3.png",
  "/images/bg5.png",
  "/images/bg6.png",
  "/images/bg7.png",
];

const FADE_MS = 1000;
const INTERVAL_MS = 5000;

export default function HeroSection() {
  const [current, setCurrent] = useState(0);
  const [next, setNext] = useState(1);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setNext((current + 1) % quizImages.length);
      setFading(true);

      const t = setTimeout(() => {
        setCurrent((c) => (c + 1) % quizImages.length);
        setFading(false);
      }, FADE_MS);

      return () => clearTimeout(t);
    }, INTERVAL_MS);

    return () => clearInterval(interval);
  }, [current]);

  return (
    <section className="hero-section">
      {/* Backgrounds */}
      <div
        className="hero-bg hero-bg-current"
        style={{ backgroundImage: `url(${quizImages[current]})` }}
      />
      <div
        className={`hero-bg hero-bg-next ${fading ? "is-fading" : ""}`}
        style={{ backgroundImage: `url(${quizImages[next]})` }}
      />

      <div className="overlay" />

      {/* Content */}
      <div className="container position-relative z-2">
        <div className="row justify-content-center">
          <div className="col-xl-9 text-center">
            <div className="hero-glass">

              <span className="hero-badge">
                🎓 AI-Powered Student Support • Faster Issue Resolution
              </span>

              <h1 className="hero-title">
                Smart <span className="accent">Student Help Desk</span>
              </h1>

              <p className="hero-subtitle">
                A modern support platform designed for universities to help
                students quickly report academic, technical, or administrative
                issues. Intelligent ticket classification, risk detection, and
                automated workflows ensure that urgent problems reach the right
                support teams for faster resolution.
              </p>

              <div className="hero-actions">
                <NavLink
                  to="/login"
                  className="btn btn-primary btn-lg hero-btn-primary"
                >
                  Get Started
                </NavLink>
              </div>

            </div>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="scroll-indicator">
          <span />
        </div>
      </div>
    </section>
  );
}
