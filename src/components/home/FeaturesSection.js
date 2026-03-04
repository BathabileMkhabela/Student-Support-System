
// FeaturesSection.jsx
import React from "react";
import "./FeaturesSection.css";

const FEATURES = [
  {
    icon: "bi-ticket-perforated",
    title: "Smart Ticket Management",
    text: "Students can quickly submit support tickets for academic, technical, or administrative issues and track their status in real time.",
  },
  {
    icon: "bi-cpu",
    title: "AI-Powered Classification",
    text: "The system automatically analyzes ticket descriptions, detects affected systems, and classifies issues using intelligent processing.",
  },
  {
    icon: "bi-exclamation-triangle",
    title: "Risk & Priority Detection",
    text: "Issues are automatically prioritized based on urgency and impact, ensuring critical problems are resolved as quickly as possible.",
  },
  {
    icon: "bi-people",
    title: "Collaborative Support Workflow",
    text: "Support staff, lecturers, and administrators can review, respond, escalate, and resolve tickets through a structured workflow.",
  },
  {
    icon: "bi-graph-up",
    title: "Analytics & Monitoring",
    text: "Administrators can monitor ticket trends, SLA compliance, and system performance through real-time dashboards and analytics.",
  },
];

export default function FeaturesSection() {
  return (
    <section className="features-section py-5" data-aos="fade-up">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="fw-bold text-accent mb-2">
            Why Use Smart Student Support Desk?
          </h2>
          <p className="text-lightgray">
            A modern AI-assisted support platform designed to help universities
            manage student issues efficiently and resolve them faster.
          </p>
        </div>

        <div className="row g-4 justify-content-center">
          {FEATURES.map((f, i) => (
            <div className="col-sm-6 col-lg-4" key={i}>
              <div className="feature-card h-100">
                <div className="feature-icon">
                  <i className={`bi ${f.icon}`} />
                </div>
                <h5 className="feature-title">{f.title}</h5>
                <p className="feature-text">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

