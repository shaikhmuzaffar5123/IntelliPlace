import { useEffect, useState, useRef } from "react";
import api, { getApiError } from "./api";
import { getUser } from "./auth";
import "./Chat.css";

const ChatInterface = () => {
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  const currentUser = getUser();
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeContact]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await api.get("/communications/messages");
      const msgs = response.data.reverse(); // Newest first from API, reverse for chronological order
      setMessages(msgs);
      
      // Extract unique contacts
      const contactMap = new Map();
      msgs.forEach(msg => {
        const isSender = msg.sender_id === currentUser.id;
        const contactId = isSender ? msg.recipient_id : msg.sender_id;
        const contactName = isSender ? msg.recipient_name : msg.sender_name;
        
        if (!contactMap.has(contactId)) {
          contactMap.set(contactId, { id: contactId, name: contactName });
        }
      });
      setContacts(Array.from(contactMap.values()));
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeContact) return;

    try {
      const payload = {
        recipient_id: activeContact.id,
        message: newMessage,
      };
      
      const response = await api.post("/communications/messages", payload);
      setMessages([...messages, response.data]);
      setNewMessage("");
    } catch (err) {
      alert("Failed to send message: " + getApiError(err));
    }
  };

  const activeMessages = messages.filter(
    msg => 
      (msg.sender_id === currentUser.id && msg.recipient_id === activeContact?.id) ||
      (msg.sender_id === activeContact?.id && msg.recipient_id === currentUser.id)
  );

  if (loading) return <div className="chat-loading">Loading messages...</div>;
  if (error) return <div className="chat-error">{error}</div>;

  return (
    <div className="chat-layout">
      {/* Sidebar for Contacts */}
      <div className={`chat-sidebar-custom ${activeContact ? 'hide-on-mobile' : ''}`}>
        <h3 className="chat-sidebar-title">Conversations</h3>
        {contacts.length === 0 ? (
          <p className="no-contacts">No messages yet.</p>
        ) : (
          <ul className="contact-list">
            {contacts.map(contact => (
              <li 
                key={contact.id} 
                className={`contact-item ${activeContact?.id === contact.id ? 'active' : ''}`}
                onClick={() => setActiveContact(contact)}
              >
                <div className="contact-avatar">{contact.name.charAt(0).toUpperCase()}</div>
                <span className="contact-name">{contact.name}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Main Chat Area */}
      <div className={`chat-main-area ${!activeContact ? 'hide-on-mobile' : ''}`}>
        {activeContact ? (
          <>
            <div className="chat-header">
              <button className="chat-back-btn hide-on-desktop" onClick={() => setActiveContact(null)}>
                &larr; Back
              </button>
              <div className="contact-avatar small">{activeContact.name.charAt(0).toUpperCase()}</div>
              <h4>{activeContact.name}</h4>
            </div>
            
            <div className="chat-messages">
              {activeMessages.length === 0 ? (
                <p className="no-messages-chat">Say hello to {activeContact.name}!</p>
              ) : (
                activeMessages.map(msg => {
                  const isMe = msg.sender_id === currentUser.id;
                  return (
                    <div key={msg.id} className={`chat-bubble-wrapper ${isMe ? 'me' : 'them'}`}>
                      <div className={`chat-bubble ${isMe ? 'me' : 'them'}`}>
                        {msg.message}
                      </div>
                      <span className="chat-timestamp">
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            <form className="chat-input-area" onSubmit={handleSendMessage}>
              <input 
                type="text" 
                placeholder="Type your message..." 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button type="submit" disabled={!newMessage.trim()}>Send</button>
            </form>
          </>
        ) : (
          <div className="chat-placeholder hide-on-mobile">
            <p>Select a conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatInterface;
