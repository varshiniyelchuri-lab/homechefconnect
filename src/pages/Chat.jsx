import { Send, Phone, Video, MoreVertical, ArrowLeft } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import * as db from '../db';
import './Chat.css';

export default function Chat() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [selectedContactId, setSelectedContactId] = useState('');
  const [selectedContactName, setSelectedContactName] = useState('');
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Scroll to bottom whenever messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selectedContactId]);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = db.subscribeToCollection(
      'messages',
      (msgs) => {
        msgs.sort((a, b) => a.timestamp - b.timestamp);
        setMessages(msgs);

        // Extract unique contacts from messages
        const contactsMap = {};
        msgs.forEach(msg => {
          const otherId = msg.senderId === user.uid ? msg.receiverId : msg.senderId;
          const otherName = msg.senderId === user.uid ? msg.receiverName : msg.senderName;
          
          if (!contactsMap[otherId]) {
            contactsMap[otherId] = {
              id: otherId,
              name: otherName,
              lastMessage: msg.text,
              time: new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              timestamp: msg.timestamp
            };
          } else {
            // Update to latest message
            if (msg.timestamp > contactsMap[otherId].timestamp) {
              contactsMap[otherId].lastMessage = msg.text;
              contactsMap[otherId].time = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              contactsMap[otherId].timestamp = msg.timestamp;
            }
          }
        });

        const contactsArray = Object.values(contactsMap).sort((a, b) => b.timestamp - a.timestamp);
        setContacts(contactsArray);
        
        // If no contact selected yet, but we have a url param, try to set it
        const urlCookId = searchParams.get('cookId');
        const urlCookName = searchParams.get('cookName');
        
        if (urlCookId) {
          setSelectedContactId(urlCookId);
          setSelectedContactName(urlCookName || 'Chef');
          
          // Add to contacts temporarily if not exists yet (no messages sent)
          if (!contactsArray.find(c => c.id === urlCookId)) {
            setContacts(prev => [
              { id: urlCookId, name: urlCookName || 'Chef', lastMessage: 'Start a conversation...', time: 'Now', timestamp: Date.now() },
              ...prev
            ]);
          }
        } else if (!selectedContactId && contactsArray.length > 0) {
          setSelectedContactId(contactsArray[0].id);
          setSelectedContactName(contactsArray[0].name);
        }
      },
      (msg) => msg.participants && msg.participants.includes(user.uid)
    );

    return () => unsubscribe();
  }, [user, searchParams, selectedContactId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !selectedContactId || !user) return;

    const msgText = input.trim();
    setInput('');

    try {
      await db.addMessage({
        participants: [user.uid, selectedContactId],
        senderId: user.uid,
        senderName: user.chefName || user.name || user.email,
        receiverId: selectedContactId,
        receiverName: selectedContactName,
        text: msgText,
      });
    } catch (err) {
      console.error('Error sending message:', err);
      alert('Failed to send message.');
    }
  };

  const handleSelectContact = (contact) => {
    setSelectedContactId(contact.id);
    setSelectedContactName(contact.name);
    // remove url params so it doesn't get stuck
    navigate('/chat', { replace: true });
  };

  const filteredMessages = messages.filter(
    msg => (msg.senderId === user?.uid && msg.receiverId === selectedContactId) || 
           (msg.receiverId === user?.uid && msg.senderId === selectedContactId)
  );

  return (
    <div className="chat-page" style={{ paddingTop: '80px' }}>
      <div className="chat-container">
        <div className="chat-sidebar">
          <div className="chat-sidebar-header">
            <h3>Messages</h3>
          </div>
          <div className="contact-list">
            {contacts.length === 0 && <p className="text-muted" style={{padding: '1rem', textAlign: 'center'}}>No conversations yet.</p>}
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className={`contact-item ${contact.id === selectedContactId ? 'active' : ''}`}
                onClick={() => handleSelectContact(contact)}
              >
                <div className="avatar-placeholder">{contact.name.charAt(0).toUpperCase()}</div>
                <div className="contact-info">
                  <h4>{contact.name}</h4>
                  <p>{contact.lastMessage}</p>
                </div>
                <span className="contact-time">{contact.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chat-main">
          {selectedContactId ? (
            <>
              <div className="chat-header">
                <div className="chat-header-user">
                  <button className="back-btn mobile-only" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
                  <div className="avatar-placeholder">{selectedContactName.charAt(0).toUpperCase()}</div>
                  <div className="chat-user-info">
                    <h4>{selectedContactName}</h4>
                    <span className="online-status">Online</span>
                  </div>
                </div>
                <div className="chat-header-actions">
                  <button className="icon-btn"><Phone size={20} /></button>
                  <button className="icon-btn"><Video size={20} /></button>
                  <button className="icon-btn"><MoreVertical size={20} /></button>
                </div>
              </div>

              <div className="chat-messages">
                <div className="chat-date-divider">Today</div>
                {filteredMessages.length === 0 && <div style={{textAlign: 'center', color: '#888', margin: '2rem 0'}}>Say hi to {selectedContactName}!</div>}
                {filteredMessages.map((msg) => (
                  <div key={msg.id} className={`chat-bubble-wrapper ${msg.senderId === user?.uid ? 'sent' : 'received'}`}>
                    <div className="chat-bubble">
                      <p>{msg.text}</p>
                      <span className="chat-time">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <form className="chat-input-area" onSubmit={handleSend}>
                <input
                  type="text"
                  className="chat-input"
                  placeholder="Type a message..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <button type="submit" className="send-btn" disabled={!input.trim()}>
                  <Send size={20} />
                </button>
              </form>
            </>
          ) : (
            <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#888'}}>
              Select a conversation to start chatting.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
