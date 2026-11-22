import { useState, useRef, useEffect } from 'react';
import api from '../api'; // <-- api ইমপোর্ট করা আছে
import { Send, Bot, User, Trash2, Sparkles } from 'lucide-react';
import GlassCard from '../components/GlassCard';

const initialMessages = [
  {
    role: 'assistant',
    content: "Hello! I am your AI Supply Chain Assistant. I am connected to your live database. Ask me anything about your sales or inventory!",
  },
];

const suggestions = [
  'How many items have I sold?',
  'Give me a summary of my business.',
  'What is the current status of my data?',
];

export default function Chatbot() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const send = async (text) => {
    const content = (text || input).trim();
    if (!content || typing) return;

    // ১. ইউজারের মেসেজ স্ক্রিনে দেখানো
    setMessages((prev) => [...prev, { role: 'user', content }]);
    setInput('');
    setTyping(true);

    try {
      // ২. FastAPI ব্যাকএন্ডে রিকোয়েস্ট পাঠানো (api.post ব্যবহার করা হলো)
      const response = await api.post('/chat', {
        message: content
      });

      // ৩. AI-এর উত্তর স্ক্রিনে দেখানো
      setMessages((prev) => [...prev, { role: 'assistant', content: response.data.reply }]);
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: "Sorry, I couldn't reach the AI server. Please ensure the Python backend and Ollama are running." }
      ]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col" style={{ height: 'calc(100vh - 8rem)' }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text">AI Assistant</h1>
          <p className="text-sm text-white/60 mt-1 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Powered by Local Ollama · Llama 3
          </p>
        </div>
        <button
          onClick={() => setMessages(initialMessages)}
          className="glass-hover glass rounded-xl px-4 py-2 text-sm text-white flex items-center gap-2"
        >
          <Trash2 size={14} /> Clear Chat
        </button>
      </div>

      <GlassCard className="flex-1 flex flex-col overflow-hidden" padding="p-0">
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500/40 to-purple-500/40 border border-white/20 flex items-center justify-center flex-shrink-0">
                  <Bot size={16} className="text-white" />
                </div>
              )}

              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-white/20 border border-white/30 text-white rounded-br-sm'
                    : 'bg-white/10 border border-white/20 text-white/90 rounded-bl-sm'
                }`}
              >
                {msg.content}
              </div>

              {msg.role === 'user' && (
                <div className="w-9 h-9 rounded-full bg-white/20 border border-white/30 flex items-center justify-center flex-shrink-0">
                  <User size={16} className="text-white" />
                </div>
              )}
            </div>
          ))}

          {typing && (
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500/40 to-purple-500/40 border border-white/20 flex items-center justify-center">
                <Bot size={16} className="text-white" />
              </div>
              <div className="bg-white/10 border border-white/20 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1">
                <span className="w-1.5 h-1.5 bg-white/70 rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-white/70 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                <span className="w-1.5 h-1.5 bg-white/70 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        {messages.length === 1 && (
          <div className="px-5 pb-3 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="text-xs px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/80 hover:bg-white/20 transition-all flex items-center gap-1.5"
              >
                <Sparkles size={11} /> {s}
              </button>
            ))}
          </div>
        )}

        <div className="border-t border-white/10 p-4">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Ask about your inventory or sales data..."
              className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 text-sm focus:outline-none focus:ring-2 focus:ring-white/40"
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || typing}
              className="px-5 py-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white disabled:opacity-50 hover:shadow-lg hover:shadow-indigo-500/30 transition-all"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}