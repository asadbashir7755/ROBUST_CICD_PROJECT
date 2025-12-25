import React, { useState } from 'react';
import { submitContactForm } from './API/Contactus';
import { FaEnvelope, FaPhoneAlt, FaMapMarkerAlt, FaUser, FaCommentDots, FaRegPaperPlane } from "react-icons/fa";
import "../../Styles/Contactus.css"

const Contactus = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    message: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const response = await submitContactForm(formData);
    if (response.success) {
      setShowSuccess(true);
      setFormData({
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        message: ''
      });
    } else {
      // Show error as before (optional: you can use a toast or inline error)
      alert('Submission failed. Please try again.');
    }
    setSubmitting(false);
  };

  return (
    <div className="contact-us-page">
      <div className="contact-card">
        {/* Left: Contact Info */}
        <div className="contact-info-section">
          <h2 className="contact-title">
            <FaEnvelope />
            Contact Us
          </h2>
          <p className="contact-description">
            We'd love to hear from you! Whether you have a question, feedback, or need help, our team is here for you.
          </p>

          <div className="contact-details-list">
            <div className="contact-detail-item">
              <div className="contact-icon-wrapper">
                <FaEnvelope />
              </div>
              <span className="contact-detail-text">
                <b>Email:</b> <a href="mailto:asadbashir2229526@gmail.com">asadbashir2229526@gmail.com</a>
              </span>
            </div>

            <div className="contact-detail-item">
              <div className="contact-icon-wrapper">
                <FaPhoneAlt />
              </div>
              <span className="contact-detail-text">
                <b>Phone:</b> 03400569133
              </span>
            </div>

            <div className="contact-detail-item">
              <div className="contact-icon-wrapper">
                <FaMapMarkerAlt />
              </div>
              <span className="contact-detail-text">
                <b>Location:</b> Muzaffarabad, AJK, Pakistan
              </span>
            </div>
          </div>

          <div className="office-hours-card">
            <FaRegPaperPlane className="office-hours-icon" />
            <div className="office-hours-text">
              Office Hours:
              <span>Monday - Saturday, 9:00 AM – 6:00 PM</span>
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="contact-form-section">
          {showSuccess ? (
            <div className="success-message-container">
              <FaRegPaperPlane className="success-icon" />
              <div className="success-title">Thank you for reaching out!</div>
              <div className="success-text">We have received your message and will get back to you soon.</div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ width: "100%" }}>
              <div className="contact-form-row">
                <div className="contact-form-group">
                  <label className="contact-form-label">
                    <FaUser />First Name
                  </label>
                  <input
                    type="text"
                    className="contact-form-input"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                    placeholder="First Name"
                  />
                </div>
                <div className="contact-form-group">
                  <label className="contact-form-label">
                    <FaUser />Last Name
                  </label>
                  <input
                    type="text"
                    className="contact-form-input"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                    placeholder="Last Name"
                  />
                </div>
              </div>

              <div className="contact-form-row">
                <div className="contact-form-group">
                  <label className="contact-form-label">
                    <FaPhoneAlt />Phone Number
                  </label>
                  <input
                    type="tel"
                    className="contact-form-input"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="Phone Number"
                  />
                </div>
                <div className="contact-form-group">
                  <label className="contact-form-label">
                    <FaEnvelope />Email
                  </label>
                  <input
                    type="email"
                    className="contact-form-input"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="you@email.com"
                  />
                </div>
              </div>

              <div className="contact-form-group" style={{ marginBottom: 20 }}>
                <label className="contact-form-label">
                  <FaCommentDots />Message
                </label>
                <textarea
                  className="contact-form-textarea"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  placeholder="How can we help you?"
                  rows={4}
                />
              </div>

              <button
                type="submit"
                className="btn-send-message"
                disabled={submitting}
              >
                <FaRegPaperPlane />
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Contactus;
