import { useEffect, useRef, useState } from "react";
import api, { getApiError } from "../api";
import Sidebar from "./Sidebar";
const SIDEBAR_WIDTH = "260px";
import "../Chat.css";

const Messages = () => {
  const [contacts, setContacts] = useState([]); // companies I applied to
  const [messages, setMessages] = useState([]); // all my messages
  const [selected, setSelected] = useState(null); // selected contact {id, name}
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  // Load contacts from my applications (companies I applied to)
  // Load all messages from backend
  useEffect(() => {
    const load = async () => {
      try {
        const [appsRes, msgsRes] = await Promise.all([
          api.get("/applications/mine"),
          api.get("/communications/messages"),
        ]);

        // Unique companies from my applications
        const seen = new Set();
        const companyContacts = [];
        appsRes.data.forEach((app) => {
          if (!seen.has(app.company_id)) {
            seen.add(app.company_id);
            companyContacts.push({
              id: app.company_id,
              name: app.company_name,
            });
          }
        });

        setContacts(companyContacts);
        setMessages(msgsRes.data);
      } catch (err) {
        console.error(getApiError(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Auto scroll to bottom when conversation changes
  useEffect(() => {
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  });
  // Messages for selected contact
  const thread = selected
    ? messages
        .filter(
          (m) => m.sender_id === selected.id || m.recipient_id === selected.id,
        )
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    : [];

  // Get my user ID from any message I sent
  const myId =
    messages.find((m) => contacts.some((c) => c.id === m.recipient_id))
      ?.sender_id || "";

  const sendMessage = async () => {
    if (!text.trim() || !selected || sending) return;
    setSending(true);
    try {
      await api.post("/communications/messages", {
        recipient_id: selected.id,
        subject: "",
        message: text.trim(),
      });
      setText("");
      // Refresh messages
      const { data } = await api.get("/communications/messages");
      setMessages(data);
    } catch (err) {
      console.error(getApiError(err));
    } finally {
      setSending(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Last message preview for contact
  const lastMsg = (contactId) => {
    const msgs = messages.filter(
      (m) => m.sender_id === contactId || m.recipient_id === contactId,
    );
    return msgs[msgs.length - 1];
  };

  return (
    <div className="dashboard-container messages-page">
      <Sidebar />
      {/* <main className="dashboard-content" style={{ padding: 0, overflow: "hidden", height: "100vh", display: "flex", flexDirection: "column"}}> 
        <div style={{ display: "flex",flex:1, fontFamily: "var(--font-sans)",overflow: "hidden" }}>  */}
      <div
        className={`messages-layout ${selected ? "conversation-selected" : ""}`}
        style={{
          position: "fixed",
          top: 0,
          bottom: 0,
          left: SIDEBAR_WIDTH,
          right: 0,
          display: "flex",
          fontFamily: "var(--font-sans)",
          zIndex: 10,
        }}
      >
        {/* ── Left Panel ── */}
        <div
          className="messages-contacts"
          style={{
            width: "300px",
            flexShrink: 0,
            background: "#111827",
            borderRight: "1px solid #1e2a3a",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Header */}
          <div
            style={{ padding: "18px 16px", borderBottom: "1px solid #1e2a3a" }}
          >
            <h2
              style={{
                color: "#fff",
                fontSize: "18px",
                fontWeight: 700,
                margin: 0,
              }}
            >
              Messages
            </h2>
            <p
              style={{ color: "#8899aa", fontSize: "12px", margin: "3px 0 0" }}
            >
              Companies you applied to
            </p>
          </div>

          {/* Contact List */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            {loading && (
              <p
                style={{
                  color: "#8899aa",
                  padding: "20px 16px",
                  fontSize: "13px",
                }}
              >
                Loading...
              </p>
            )}
            {!loading && contacts.length === 0 && (
              <div style={{ padding: "32px 16px", textAlign: "center" }}>
                <p style={{ fontSize: "28px", marginBottom: "8px" }}>📭</p>
                <p style={{ color: "#8899aa", fontSize: "13px" }}>
                  Koi company nahi mili.
                  <br />
                  Pehle kisi internship ke liye apply karo.
                </p>
              </div>
            )}
            {contacts.map((contact) => {
              const last = lastMsg(contact.id);
              const isActive = selected?.id === contact.id;
              return (
                <div
                  key={contact.id}
                  onClick={() => setSelected(contact)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "14px 16px",
                    cursor: "pointer",
                    background: isActive ? "#1e2a3a" : "transparent",
                    borderLeft: `3px solid ${isActive ? "#0dcaf0" : "transparent"}`,
                    borderBottom: "1px solid #1a2030",
                    transition: "all 0.15s",
                  }}
                >
                  {/* Avatar */}
                  <div
                    style={{
                      width: "42px",
                      height: "42px",
                      borderRadius: "50%",
                      flexShrink: 0,
                      background: isActive ? "#0dcaf0" : "#1e3a4a",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: isActive ? "#06213a" : "#0dcaf0",
                      fontWeight: 700,
                      fontSize: "16px",
                    }}
                  >
                    {contact.name?.charAt(0)?.toUpperCase()}
                  </div>
                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                      }}
                    >
                      <p
                        style={{
                          color: "#fff",
                          fontWeight: 600,
                          fontSize: "14px",
                          margin: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {contact.name}
                      </p>
                      {last && (
                        <span
                          style={{
                            color: "#8899aa",
                            fontSize: "10px",
                            flexShrink: 0,
                            marginLeft: "8px",
                          }}
                        >
                          {new Date(last.created_at).toLocaleTimeString(
                            "en-IN",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                              timeZone: "Asia/Kolkata",
                            },
                          )}
                        </span>
                      )}
                    </div>
                    <p
                      style={{
                        color: "#8899aa",
                        fontSize: "12px",
                        margin: "2px 0 0",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {last ? last.message : "Conversation start karein..."}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Right Panel ── */}
        {/* <div
          className="messages-chat"
        > */}
          {/* No contact selected */}
          {!selected && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: "#8899aa",
              }}
            >
              <p style={{ fontSize: "48px", marginBottom: "12px" }}>💬</p>
              <p
                style={{ fontSize: "16px", fontWeight: 600, color: "#e2e8f0" }}
              >
                Koi company select karein
              </p>
              <p style={{ fontSize: "13px", marginTop: "6px" }}>
                Left side se company click karo to start messaging
              </p>
            </div>
          )}

          {/* Chat Window */}
          {selected && (
            <>
              {/* Chat Header */}
              <div
                className="messages-chat-header"
                style={{
                  padding: "14px 20px",
                  background: "#111827",
                  borderBottom: "1px solid #1e2a3a",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <button
                  className="messages-back-btn"
                  onClick={() => setSelected(null)}
                >
                  ← Back
                </button>
                <div
                  style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "50%",
                    background: "#0dcaf0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#06213a",
                    fontWeight: 700,
                    fontSize: "15px",
                  }}
                >
                  {selected.name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <p
                    style={{
                      color: "#fff",
                      fontWeight: 600,
                      fontSize: "15px",
                      margin: 0,
                    }}
                  >
                    {selected.name}
                  </p>
                  <p
                    style={{
                      color: "#0dcaf0",
                      fontSize: "11px",
                      margin: "1px 0 0",
                    }}
                  >
                    Company
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div
                className="messages-list"
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "20px 24px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  background: "#0d1117",
                }}
              >
                {thread.length === 0 && (
                  <div style={{ textAlign: "center", marginTop: "40px" }}>
                    <p style={{ color: "#8899aa", fontSize: "13px" }}>
                      Koi message nahi abhi — pehla message bhejo! 👋
                    </p>
                  </div>
                )}
                {thread.map((msg, i) => {
                  const isMine = msg.sender_id !== selected.id;
                  return (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        justifyContent: isMine ? "flex-end" : "flex-start",
                      }}
                    >
                      <div
                        style={{
                          maxWidth: "65%",
                          padding: "10px 14px",
                          borderRadius: isMine
                            ? "16px 16px 4px 16px"
                            : "16px 16px 16px 4px",
                          background: isMine ? "#0dcaf0" : "#1e2a3a",
                          color: isMine ? "#06213a" : "#e2e8f0",
                          fontSize: "14px",
                          lineHeight: 1.5,
                          boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
                        }}
                      >
                        <p style={{ margin: 0 }}>{msg.message}</p>
                        <p
                          style={{
                            margin: "4px 0 0",
                            fontSize: "10px",
                            color: isMine ? "#06213a99" : "#8899aa",
                            textAlign: "right",
                          }}
                        >
                          {new Date(msg.created_at).toLocaleTimeString(
                            "en-IN",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                              timeZone: "Asia/Kolkata",
                            },
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Input Bar */}
              <div
                style={{
                  padding: "14px 20px",
                  background: "#111827",
                  borderTop: "1px solid #1e2a3a",
                  display: "flex",
                  alignItems: "flex-end",
                  gap: "10px",
                }}
              >
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Message likhein... (Enter = send)"
                  rows={1}
                  style={{
                    flex: 1,
                    padding: "12px 16px",
                    borderRadius: "24px",
                    border: "1px solid #2c3e50",
                    background: "#1e2a3a",
                    color: "#fff",
                    fontSize: "14px",
                    outline: "none",
                    resize: "none",
                    lineHeight: 1.5,
                    maxHeight: "120px",
                    overflowY: "auto",
                    boxSizing: "border-box",
                  }}
                />
                <button
                  onClick={sendMessage}
                  disabled={!text.trim() || sending}
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "50%",
                    border: "none",
                    background: !text.trim() ? "#1e2a3a" : "#0dcaf0",
                    color: !text.trim() ? "#8899aa" : "#06213a",
                    fontSize: "18px",
                    cursor: text.trim() ? "pointer" : "not-allowed",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.2s",
                    flexShrink: 0,
                  }}
                >
                  ➤
                </button>
              </div>
            </>
          )}
        </div>
      </div>
  );
};

export default Messages;
