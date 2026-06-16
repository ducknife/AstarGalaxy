import React, { useState, useRef, useEffect } from 'react';
import { Menu, Search, Edit, Star, ChevronRight, MessageSquare, Settings, Plus, Mic, Sparkles, Image, Music, Video, PenTool, BookOpen, User, Rocket, Bot, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { chatbotApi } from '../../../api';
import { useAuth } from '../../../contexts/useAuth';

const formatPrice = (price) =>
  typeof price === 'number' ? price.toLocaleString('vi-VN') + '₫' : price;

/** Hàng card sản phẩm gợi ý kèm câu trả lời của bot. */
function ProductSuggestions({ products }) {
  if (!products || products.length === 0) return null;
  return (
    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
      {products.map((p) => (
        <Link
          key={p.id}
          to={`/product/${p.slug || p.id}`}
          className="group flex gap-3 items-center bg-[#131314] border border-white/10 hover:border-aurora-cyan rounded-xl p-3 transition-all duration-300 hover:-translate-y-0.5"
        >
          <div className="w-14 h-14 rounded-lg overflow-hidden bg-black/50 shrink-0 flex items-center justify-center">
            {p.imageUrl ? (
              <img src={p.imageUrl} alt={p.name} loading="lazy" className="w-full h-full object-cover" />
            ) : (
              <Rocket size={22} className="text-white/20" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[0.9rem] font-semibold text-white truncate group-hover:text-aurora-cyan transition-colors">
              {p.name}
            </div>
            <div className="text-[0.95rem] font-semibold bg-[linear-gradient(135deg,#00e5ff,#00bfa5)] text-transparent bg-clip-text">
              {formatPrice(p.price)}
            </div>
          </div>
          <ChevronRight size={18} className="text-white/40 group-hover:text-aurora-cyan transition-colors shrink-0" />
        </Link>
      ))}
    </div>
  );
}

export default function Chatbot() {
  const { user } = useAuth();
  const userId = user?.username;
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // ASR: nhận giọng nói -> text (Web Speech API, hỗ trợ tốt trên Chrome/Edge)
  const toggleMic = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert('Trình duyệt của bạn không hỗ trợ nhận giọng nói. Hãy dùng Chrome hoặc Edge.');
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const rec = new SR();
    rec.lang = 'vi-VN';
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      let txt = '';
      for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript;
      setInput(txt);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadSessions = async () => {
    try {
      const res = await chatbotApi.getSessions(userId);
      setSessions(Array.isArray(res.data) ? res.data : []);
    } catch (_) { /* ignore */ }
  };

  // Đổi user (đăng nhập/đăng xuất/đổi tài khoản) -> xoá hội thoại cũ rồi nạp lại danh sách phiên
  useEffect(() => {
    setMessages([]);
    setSessionId(null);
    setSessions([]);
    loadSessions();
    /* eslint-disable-next-line */
  }, [userId]);

  const startNewChat = () => {
    setMessages([]);
    setSessionId(null);
  };

  const openSession = async (id) => {
    setSessionId(id);
    try {
      const res = await chatbotApi.getHistory(id);
      const history = (Array.isArray(res.data) ? res.data : []).map((m) => ({
        id: m.id,
        sender: m.role === 'user' ? 'user' : 'bot',
        text: m.content,
      }));
      setMessages(history);
    } catch (_) {
      setMessages([]);
    }
  };

  const handleSend = async (textArg) => {
    const text = (typeof textArg === 'string' ? textArg : input).trim();
    if (!text || sending) return;

    const userMsg = { id: Date.now(), sender: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await chatbotApi.sendMessage({ sessionId, message: text, userId });
      const data = res.data || {};
      const isNew = !sessionId;
      if (data.sessionId) setSessionId(data.sessionId);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: 'bot', text: data.reply || '...', products: data.products || [] },
      ]);
      if (isNew) loadSessions();
    } catch (_) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: 'bot', text: 'Sorry, something went wrong. Please try again.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="h-[calc(100vh-72px)] mt-[72px] w-full flex bg-transparent text-white overflow-hidden relative z-10">
      {/* Sidebar */}
      <div className={`hidden md:flex flex-col bg-[#1b1b1b] shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] overflow-hidden ${isSidebarOpen ? 'w-[300px]' : 'w-[68px]'}`}>
        
        <div className="h-16 flex items-center shrink-0 px-3">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="w-[44px] h-[44px] flex items-center justify-center hover:bg-white/10 rounded-full transition-colors text-white/90 shrink-0">
            <Menu size={20} />
          </button>
        </div>

        <div className="px-3 shrink-0 mt-2">
          <button onClick={startNewChat} className="h-[44px] rounded-full bg-white/5 hover:bg-white/10 flex items-center text-[0.9rem] text-white/90 transition-all duration-300 overflow-hidden" style={{ width: isSidebarOpen ? '100%' : '44px' }}>
            <div className="w-[44px] h-[44px] flex items-center justify-center shrink-0">
              <Edit size={18} />
            </div>
            <span className="whitespace-nowrap font-medium pr-4">New Chat</span>
          </button>
        </div>

        <div className={`flex-1 overflow-y-auto px-3 pt-6 transition-opacity duration-200 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 invisible'}`}>
          <div className="px-3 py-2 text-[0.8rem] font-medium text-white/90">
            Recent Chats
          </div>
          <div className="space-y-1 mt-1">
            {sessions.length === 0 ? (
              <div className="px-3 py-2 text-[0.8rem] text-white/40">No chats yet</div>
            ) : (
              sessions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => openSession(s.id)}
                  className={`w-full text-left px-3 py-2.5 text-[0.85rem] rounded-full truncate transition-colors ${
                    sessionId === s.id ? 'bg-white/10 text-white' : 'text-white/90 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {s.title || 'New chat'}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="p-3 mt-auto shrink-0">
          <button className="h-[44px] w-full rounded-full hover:bg-white/5 flex items-center text-[0.85rem] text-white/90 transition-colors overflow-hidden" style={{ width: isSidebarOpen ? '100%' : '44px' }}>
            <div className="w-[44px] h-[44px] flex items-center justify-center shrink-0">
              <Settings size={18} />
            </div>
            <span className="whitespace-nowrap font-medium pr-4">Settings & Help</span>
          </button>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col relative h-full">
        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center px-4 max-w-4xl mx-auto pb-32">
              <div className="text-center w-full mb-12">
                <h1 className="text-[3.5rem] font-medium bg-gradient-to-r from-[#00e5ff] to-[#b3ffff] text-transparent bg-clip-text mb-2 tracking-tight">Hello Commander!</h1>
                <h2 className="text-[3.5rem] font-medium text-white tracking-tight leading-tight">What should we explore today?</h2>
              </div>

              <div className="flex flex-wrap justify-center gap-3 w-full max-w-3xl mx-auto">
                <button onClick={() => handleSend('Gợi ý cho tôi vài sản phẩm nổi bật đáng mua nhất ở cửa hàng')} disabled={sending} className="px-5 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm text-white/90 transition-colors disabled:opacity-50">
                  For You
                </button>
                <button onClick={() => handleSend('Tư vấn cho tôi các mẫu tàu vũ trụ (spaceship) đang có')} disabled={sending} className="px-5 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm text-white/90 flex items-center gap-2 transition-colors disabled:opacity-50">
                  <Rocket size={16} className="text-[#00e5ff]" /> Explore Spaceships
                </button>
                <button onClick={() => handleSend('Tư vấn cho tôi robot và drone phù hợp')} disabled={sending} className="px-5 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm text-white/90 flex items-center gap-2 transition-colors disabled:opacity-50">
                  <Bot size={16} className="text-pink-400" /> View Robots & Drones
                </button>
                <button onClick={() => handleSend('Cửa hàng có những sản phẩm công nghệ AI nào nổi bật?')} disabled={sending} className="px-5 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm text-white/90 flex items-center gap-2 transition-colors disabled:opacity-50">
                  <Sparkles size={16} className="text-green-400" /> AI Features
                </button>
                <button onClick={() => handleSend('Gợi ý cho tôi linh kiện, phụ kiện để nâng cấp')} disabled={sending} className="px-5 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm text-white/90 transition-colors disabled:opacity-50">
                  Upgrade Components
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto py-8 px-4 space-y-8 pb-32">
              {messages.map(msg => (
                <div key={msg.id} className="flex gap-4 animate-[fadeInUp_0.4s_ease-out_backwards]">
                  {msg.sender === 'bot' ? (
                    <div className="w-8 h-8 rounded-full bg-[linear-gradient(135deg,#00e5ff,#00bfa5)] shrink-0 flex items-center justify-center text-black">
                      <Sparkles size={16} />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-white/10 shrink-0 flex items-center justify-center text-white/90">
                      <User size={16} />
                    </div>
                  )}
                  <div className={`flex-1 text-[1rem] leading-relaxed pt-1 ${msg.sender === 'user' ? 'text-white/90' : 'text-white/90'}`}>
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                    {msg.sender === 'bot' && <ProductSuggestions products={msg.products} />}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent pt-10 pointer-events-none">
          <div className="max-w-4xl mx-auto pointer-events-auto">
            <div className="bg-[#1b1b1b] backdrop-blur-xl rounded-3xl min-h-[60px] flex items-end p-2 focus-within:border-[#00e5ff]/50 transition-all duration-300 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={listening ? 'Đang nghe...' : 'Ask Astar AI'}
                className="flex-1 bg-[#1b1b1b] border-none outline-none text-white px-4 py-3 max-h-[200px] min-h-[44px] resize-none overflow-y-auto placeholder:text-[#00e5ff] text-[1rem]"
                rows={1}
              />

              <div className="flex gap-2 shrink-0 pb-1 pr-1">
                <button
                  onClick={toggleMic}
                  title={listening ? 'Dừng ghi âm' : 'Nói để nhập (ASR)'}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                    listening
                      ? 'bg-red-500/20 text-red-400 animate-pulse'
                      : 'text-white/90 hover:bg-white/10'
                  }`}
                >
                  <Mic size={20} />
                </button>
                {input.trim() && (
                  <button
                    onClick={() => handleSend()}
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-white/10 text-white hover:bg-white/20 transition-colors"
                  >
                    <Send size={18} />
                  </button>
                )}
              </div>
            </div>
            <div className="text-center mt-3 text-[0.75rem] text-white/90">
              Astar AI may provide inaccurate information, so please double-check its responses.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
