import React from "react";
import { Layout, Row, Col } from "antd";
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";
import "../../Styles/Footer.css";

const { Footer } = Layout;

const CustomFooter = () => {
  return (
    <Footer className="custom-footer">
      <Row gutter={[16, 16]} justify="center">
        <Col xs={24} md={8} className="footer-col">
          <h5>About Us</h5>
          <p>
            Find your perfect stay with ease. We offer a wide range of furnished homes and premium rentals to suit your needs.
          </p>
        </Col>
        <Col xs={24} md={8} className="footer-col">
          <h5>Follow Us</h5>
          <div className="social-icons">
            <a href="#" className="footer-link"><FaFacebook size={24} /></a>
            <a href="#" className="footer-link"><FaTwitter size={24} /></a>
            <a href="#" className="footer-link"><FaInstagram size={24} /></a>
            <a href="#" className="footer-link"><FaLinkedin size={24} /></a>
          </div>
        </Col>
        <Col xs={24} md={8} className="footer-col">
          <h5>Contact Us</h5>
          <p>Email: info@furnishedrentals.com</p>
          <p>Phone: +1 (555) 123-4567</p>
        </Col>
      </Row>
      <Row className="footer-bottom">
        <Col span={24} className="text-center">
          <p>© 2025 Furnished Home Rental. All Rights Reserved.</p>
        </Col>
      </Row>
    </Footer>
  );
};

export default CustomFooter;
