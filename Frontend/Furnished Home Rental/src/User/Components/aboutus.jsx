import React from "react";
import { FaCheckCircle, FaHome } from "react-icons/fa";
import "../../Styles/AboutUs.css";

const features = [
  {
    icon: <FaCheckCircle color="#52c41a" size={28} />,
    title: "Verified Listings",
    desc: "All properties are thoroughly verified for your peace of mind.",
    cardColor: "#e6f7ff",
  },
  {
    icon: <FaCheckCircle color="#1890ff" size={28} />,
    title: "Real-time Availability",
    desc: "See up-to-date availability and book instantly.",
    cardColor: "#f0f5ff",
  },
  {
    icon: <FaCheckCircle color="#faad14" size={28} />,
    title: "Transparent Pricing",
    desc: "No hidden fees. What you see is what you pay.",
    cardColor: "#fffbe6",
  },
  {
    icon: <FaCheckCircle color="#722ed1" size={28} />,
    title: "Secure Booking & Payment",
    desc: "Your transactions are protected with industry-leading security.",
    cardColor: "#f9f0ff",
  }
];

const AboutUs = () => (
  <div className="about-us-container">
    <div className="about-us-card">
      <div className="about-header">
        <FaHome className="about-icon" />
        <h1 className="about-title">About Us</h1>
      </div>
      <p className="about-intro">
        Welcome to <b>Furnished Home Rental</b>, your trusted platform for finding and booking fully furnished rental homes with ease.
      </p>
      <div className="features-section">
        <h3 className="features-title">We aim to simplify your house-hunting experience by offering:</h3>
        <div className="features-grid">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="feature-card"
              style={{ background: feature.cardColor }}
            >
              <div className="feature-icon-wrapper">
                {feature.icon}
              </div>
              <div className="feature-title">
                {feature.title}
              </div>
              <div className="feature-desc">
                {feature.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="about-footer">
        Whether you're a traveler, a student, or a professional, we connect you with comfortable, ready-to-move-in homes across cities.
      </p>
      <p className="about-footer">
        Our mission is to make short-term and long-term renting as effortless as possible — with modern technology, user-friendly interfaces, and dedicated support.
      </p>
    </div>
  </div>
);

export default AboutUs;
