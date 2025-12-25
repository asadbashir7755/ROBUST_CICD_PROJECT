import React from "react";
import assistantavatorimage from "../../assets/chatavator.png";

const ChatbotButton = ({ onClick, isOpen }) => (
  <div className={`chatbot-wrapper ${isOpen ? "chat-open" : ""}`}>
    <span className="chatbot-label">Let's explore together</span>

    <button className="chatbot-avatar-btn" onClick={onClick}>
      <div className="avatar-glow"></div>
      <img src={assistantavatorimage} alt="AI" />
    </button>
  </div>
);

export default ChatbotButton;
