import React, { useState } from "react";
import ChatbotButton from "./components/ChatbotButton";
import ChatbotContainer from "./components/ChatbotContainer";
import "./chatbotAPI/styles/chatbot.css";

const Chatbot = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Pass `open` state to button */}
      <ChatbotButton onClick={() => setOpen(true)} isOpen={open} />
      
      {/* Render chat modal */}
      {open && <ChatbotContainer onClose={() => setOpen(false)} />}
    </>
  );
};

export default Chatbot;
