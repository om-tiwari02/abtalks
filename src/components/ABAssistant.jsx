import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Loader2 } from 'lucide-react';
import { chatWithAB } from '../services/api';

export default function ABAssistant({ studentProfile, challengeDays }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hi, I'm AB! I can help you with your daily tasks, GitHub commits, LinkedIn posts, or ABTalks rules. What do you need help with today?"
  }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    // Build context
    // We try to find the current active task context based on 'today' or the first incomplete task.
    const todayTask = challengeDays?.find(d => d.status === 'today') || challengeDays?.find(d => d.status === 'future');
    
    const context = {
      taskTitle: todayTask?.task || 'Unknown Task',
      taskDescription: todayTask?.description || 'No description available',
      track: studentProfile?.track || 'Unknown Track',
    };

    const res = await chatWithAB(newMessages, context);

    if (res.error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Sorry, I'm having trouble connecting right now. Please try again later."
      }]);
    } else {
      const reply = res.data?.choices?.[0]?.message?.content || 'Sorry, I got an empty response.';
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: reply
      }]);
    }

    setIsLoading(false);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="flame-btn"
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '56px',
          height: '56px',
          padding: 0,
          borderRadius: '50%',
          zIndex: 999,
          display: isOpen ? 'none' : 'flex'
        }}
        aria-label="Open AB Assistant"
      >
        <MessageSquare size={24} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            style={{
              position: 'fixed',
              bottom: '24px',
              right: '24px',
              width: 'clamp(300px, 90vw, 380px)',
              height: 'clamp(400px, 70vh, 600px)',
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-active)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div style={{
              padding: '16px',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'rgba(255, 255, 255, 0.02)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--accent-flame-gradient)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#0A0A0B',
                  fontWeight: 'bold'
                }}>
                  AB
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', margin: 0 }}>AB Assistant</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Challenge Guide</span>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Chat Area */}
            <div style={{
              flex: 1,
              padding: '16px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              {messages.map((msg, i) => (
                <div key={i} style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  background: msg.role === 'user' ? 'var(--accent-flame-gradient)' : 'rgba(255,255,255,0.06)',
                  color: msg.role === 'user' ? '#0A0A0B' : 'var(--text-primary)',
                  padding: '10px 14px',
                  borderRadius: '14px',
                  borderBottomRightRadius: msg.role === 'user' ? '4px' : '14px',
                  borderBottomLeftRadius: msg.role === 'assistant' ? '4px' : '14px',
                  fontSize: '0.9rem',
                  lineHeight: '1.4'
                }}>
                  {msg.content}
                </div>
              ))}
              {isLoading && (
                <div style={{ alignSelf: 'flex-start', padding: '10px' }}>
                  <Loader2 size={18} className="spin" color="var(--text-secondary)" />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} style={{
              padding: '12px',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              gap: '8px',
              background: 'var(--bg-surface)'
            }}>
              <input 
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask about your task..."
                style={{
                  flex: 1,
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-pill)',
                  padding: '10px 16px',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  fontSize: '0.9rem'
                }}
                disabled={isLoading}
              />
              <button 
                type="submit"
                disabled={!input.trim() || isLoading}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: input.trim() && !isLoading ? 'var(--accent-flame-gradient)' : 'rgba(255,255,255,0.1)',
                  border: 'none',
                  color: input.trim() && !isLoading ? '#0A0A0B' : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: input.trim() && !isLoading ? 'pointer' : 'default',
                  transition: 'all 0.2s'
                }}
              >
                <Send size={18} style={{ marginLeft: '-2px' }} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
