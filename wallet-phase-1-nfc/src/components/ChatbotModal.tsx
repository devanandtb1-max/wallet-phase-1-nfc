import { useState, useRef, useEffect } from 'react';
import { IconBot } from './Icons';

interface ChatbotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAction?: (actionType: string) => void;
}

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  actionType?: string;
  actionText?: string;
}

export function ChatbotModal({ isOpen, onClose, onAction }: ChatbotModalProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'bot',
      text: '👋 Hi! I am your Smart Wallet AI Assistant. How can I assist you today?',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  const handleSend = (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    const userMsg: Message = {
      id: String(Date.now()),
      sender: 'user',
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');

    setTimeout(() => {
      let botResponse: Message;
      const lower = query.toLowerCase();

      if (lower.includes('card') || lower.includes('nfc') || lower.includes('profile')) {
        botResponse = {
          id: String(Date.now() + 1),
          sender: 'bot',
          text: 'I can open your interactive NFC Digital Business Card profile!',
          actionType: 'open_nfc',
          actionText: 'View Digital NFC Card 🎴',
        };
      } else if (lower.includes('unlock') || lower.includes('auto')) {
        botResponse = {
          id: String(Date.now() + 1),
          sender: 'bot',
          text: 'Auto-Unlock feature detected. You can toggle auto-unlock proximity sensor:',
          actionType: 'toggle_unlock',
          actionText: 'Toggle Auto-Unlock 📡',
        };
      } else if (lower.includes('phone') || lower.includes('find') || lower.includes('ring')) {
        botResponse = {
          id: String(Date.now() + 1),
          sender: 'bot',
          text: 'Need to find your paired smartphone? I can ring it loudly!',
          actionType: 'find_phone',
          actionText: 'Ring Phone Now 🔊',
        };
      } else if (lower.includes('theft') || lower.includes('anti') || lower.includes('shield')) {
        botResponse = {
          id: String(Date.now() + 1),
          sender: 'bot',
          text: 'Anti-theft proximity guard is active. Toggle anti-theft security shield:',
          actionType: 'anti_theft',
          actionText: 'Toggle Anti-Theft Guard 🛡️',
        };
      } else {
        botResponse = {
          id: String(Date.now() + 1),
          sender: 'bot',
          text: `Got it! I am ready to process: "${query}". You can manage NFC cards, security settings, or locate your phone anytime.`,
        };
      }

      setMessages((prev) => [...prev, botResponse]);
    }, 600);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(11, 15, 25, 0.85)',
        backdropFilter: 'blur(12px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div className="chatbot-modal">
        {/* Header */}
        <div className="chatbot-header">
          <div className="chatbot-title">
            <div className="bot-avatar-icon">
              <IconBot />
            </div>
            <div>
              <h3>AI Assistant</h3>
              <span className="chatbot-status">● Online</span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              color: '#94a3b8',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold',
            }}
          >
            ✕
          </button>
        </div>

        {/* Message Log */}
        <div className="chatbot-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-bubble ${msg.sender}`}>
              <p style={{ margin: 0 }}>{msg.text}</p>
              {msg.actionType && (
                <button
                  type="button"
                  className="chat-action-btn"
                  onClick={() => {
                    if (onAction) onAction(msg.actionType!);
                    onClose();
                  }}
                >
                  {msg.actionText}
                </button>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="chatbot-quick-chips">
          <button type="button" onClick={() => handleSend('Open NFC Card')}>
            🎴 NFC Card
          </button>
          <button type="button" onClick={() => handleSend('Find my phone')}>
            🔊 Find Phone
          </button>
          <button type="button" onClick={() => handleSend('Toggle Auto Unlock')}>
            📡 Auto Unlock
          </button>
          <button type="button" onClick={() => handleSend('Anti-Theft shield')}>
            🛡️ Anti-Theft
          </button>
        </div>

        {/* Input Bar */}
        <form
          className="chatbot-input-row"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <input
            type="text"
            placeholder="Ask AI assistant..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button type="submit">Send</button>
        </form>
      </div>
    </div>
  );
}
