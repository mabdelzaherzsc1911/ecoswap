// src/pages/ChatBot.jsx
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import chatbotImg from "../assets/images/chatbot.png";
import card1Img from "../assets/images/chatbot 2.png";
import card2Img from "../assets/images/chatbot 3.png";
import card3Img from "../assets/images/chatbot 4.png";
import card4Img from "../assets/images/chatbot 5.png";
import attachImg from "../assets/images/chatbot 7.png";
import sendImg from "../assets/images/chatbot 8.png";
import userAvatar from "../assets/images/chatbot 6.png";

const BOT_REPLIES = {
  "explore categories": "Sure! 🛍️ We have: Electronics, Clothes, Books, Jewelry & Watches, Sports Equip, and Home & Furniture. Which category interests you?",
  "how to use ecoswap": "It's easy! 😊\n1. Browse products\n2. Find something you like\n3. Click 'Request Swap'\n4. Wait for the owner to accept\n5. Complete the swap!",
  "about ecoswap": "EcoSwap ♻️ is a platform that lets you swap items you no longer need with others. It's eco-friendly, free, and fun!",
  "is ecoswap free": "Yes, absolutely! ♻️ EcoSwap is completely free to use. We believe in sustainable sharing without hidden costs.",
};

function getBotReply(text) {
  const lower = (text || "").toLowerCase().trim();
  for (const key in BOT_REPLIES) {
    if (lower.includes(key)) return BOT_REPLIES[key];
  }
  return "I'm not sure about that 🤔 Try asking about: Explore Categories, How to use EcoSwap, or About EcoSwap.";
}

const HELP_CARDS = [
  { img: card1Img, label: "Explore Categories" },
  { img: card2Img, label: "How to use EcoSwap?" },
  { img: card3Img, label: "About EcoSwap" },
  { img: card4Img, label: "Is EcoSwap free?" },
];

export default function ChatBot() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showCards, setShowCards] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // حالة لمتابعة الكارت اللي الماوس واقف عليه حالياً لتطبيق الـ Hover
  const [hoveredCard, setHoveredCard] = useState(null);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = (text, fileName = null) => {
    const msg = text || inputVal.trim();
    if (!msg && !fileName) return;

    const newMsg = { text: msg, sender: "user", fileName: fileName };
    setMessages(prev => [...prev, newMsg]);
    setInputVal("");
    setShowCards(false);
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, { text: getBotReply(msg), sender: "bot" }]);
    }, 1000);
  };

  const handleAttachClick = () => fileInputRef.current?.click();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      sendMessage("", file.name);
      e.target.value = null;
    }
  };

  return (
    <div style={{ display: "flex", height: "88vh", background: "#F3F3F3", fontFamily: "Arial, sans-serif", position: "relative" }}>

      {/* --- SIDEBAR --- */}
      <div style={{
        height: "88vh", borderRight: "2px solid #e0e0e0", display: "flex", flexDirection: "column",
        transition: "0.3s", overflow: "hidden", zIndex: 1000,
        width: sidebarOpen ? "260px" : "70px",
        background: sidebarOpen ? "#fff" : "#E9E9E9",
        boxShadow: sidebarOpen ? "4px 0 20px rgba(0, 0, 0, 0.05)" : "none",
        alignItems: sidebarOpen ? "stretch" : "center",
        justifyContent: sidebarOpen ? "flex-start" : "flex-end",
        paddingBottom: sidebarOpen ? "0" : "30px"
      }}>
        {!sidebarOpen ? (
          <div onClick={() => setSidebarOpen(true)} style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#1a1a1a", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", overflow: "hidden" }}>
            <img src={userAvatar} alt="User Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ) : (
          <div style={{ width: "100%", padding: "25px 18px", display: "flex", flexDirection: "column" }}>
            <button onClick={() => setSidebarOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#aaa", marginLeft: "auto", marginBottom: "15px" }}>✕</button>
            <div style={{ width: "60px", height: "60px", borderRadius: "50%", background: "#1a1a1a", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px", overflow: "hidden" }}>
              <img src={userAvatar} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ textAlign: "center", fontSize: "15px", marginBottom: "20px", fontWeight: "bold" }}>Maria-john</div>
            <button onClick={() => navigate("/profile")} style={{ width: "100%", padding: "10px", background: "#4C8174", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "600", marginBottom: "20px", cursor: "pointer" }}>Profile</button>
            <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              {["Requests", "Add Items", "History", "Saved Items"].map((item) => (
                <button key={item} onClick={() => navigate(`/${item.toLowerCase().replace(" ","-")}`)} style={{ background: "none", border: "none", textAlign: "left", padding: "12px", fontSize: "15px", cursor: "pointer", borderRadius: "8px", color: "#333" }}>{item}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* --- MAIN CONTENT --- */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", paddingTop: "10px", position: "relative" }}>
        
        {showCards && messages.length === 0 ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <img src={chatbotImg} alt="bot" style={{ width: 80, marginBottom: 10, marginLeft: "90px" }} />
              <p style={{ fontSize: 18, color: "#333", margin: "5px 0" }}>Hi, There👋</p>
              <h1 style={{ fontSize: 24, fontWeight: "bold", margin: 0 }}>How We Can Help You?</h1>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20, width: "85%", maxWidth: 900 }}>
              {HELP_CARDS.map((card, index) => (
                <div 
                  key={card.label} 
                  onClick={() => sendMessage(card.label)}
                  onMouseEnter={() => setHoveredCard(index)}
                  onMouseLeave={() => setHoveredCard(null)}
                  style={{ 
                    background: "#fff", 
                    borderRadius: 12, 
                    padding: "20px", 
                    height: 135, 
                    display: "flex", 
                    flexDirection: "column", 
                    justifyContent: "space-between", 
                    boxShadow: "0 2px 10px rgba(0,0,0,0.05)", 
                    cursor: "pointer",
                    transition: "transform 0.2s",
                    transform: hoveredCard === index ? "translateY(-5px)" : "translateY(0)"
                  }}
                >
                  <img src={card.img} alt={card.label} style={{ width: 35, height: 35, alignSelf: "flex-end" }} />
                  <p style={{ margin: 0, fontSize: 19, color: "#333" }}>{card.label}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ width: "80%", maxWidth: 800, height: "75%", overflowY: "auto", display: "flex", flexDirection: "column", gap: 15, padding: "20px" }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ 
                padding: "12px 18px", borderRadius: 15, 
                background: msg.sender === "user" ? "#4C8174" : "#fff", 
                color: msg.sender === "user" ? "#fff" : "#333", 
                alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                boxShadow: "0 2px 5px rgba(0,0,0,0.1)", maxWidth: "70%",
              }}>
                {msg.fileName && (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(0,0,0,0.1)", padding: "8px 12px", borderRadius: "10px", marginBottom: msg.text ? "8px" : "0", fontSize: "14px" }}>
                    <span>📄</span> <span style={{ fontWeight: "500" }}>{msg.fileName}</span>
                  </div>
                )}
                {msg.text && <div style={{ wordBreak: "break-word" }}>{msg.text}</div>}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* --- INPUT SECTION --- */}
        <div style={{ position: "absolute", bottom: 40, width: "100%", height: "7%" , display: "flex", justifyContent: "center" }}>
          <div style={{ width: "70%", maxWidth: 730, background: "#fff", borderRadius: 10, padding: "10px 20px", display: "flex", alignItems: "center", boxShadow: "0 10px 15px rgba(0,0,0,0.08)" }}>
            <input type="file" ref={fileInputRef} style={{ display: "none" }} onChange={handleFileChange} />
            <input type="text" placeholder="Ask any thing" value={inputVal} onChange={(e) => setInputVal(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()} style={{ flex: 1, border: "none", outline: "none", fontSize: 16 }} />
            <div style={{ display: "flex", gap: 10 }}>
              <img src={attachImg} alt="attach" onClick={handleAttachClick} style={{ width: 22, cursor: "pointer" }} />
              <img src={sendImg} alt="send" onClick={() => sendMessage()} style={{ width: 22, cursor: "pointer" }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}