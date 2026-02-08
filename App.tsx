
import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Paperclip, 
  Image as ImageIcon, 
  Sparkles, 
  Loader2,
  Bot
} from 'lucide-react';
import { AppState, ChatThread, Message, User, Attachment } from './types';
import Sidebar from './components/Sidebar';
import AuthPage from './components/AuthPage';
import { 
  generateChatResponse, 
  generateImage
} from './geminiService';

const LogoIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={`${className} fill-current`} xmlns="http://www.w3.org/2000/svg">
    <path d="M40 10 H60 V30 H40 Z" />
    <path d="M70 40 H90 V60 H70 Z" />
    <path d="M40 70 H60 V90 H40 Z" />
    <path d="M10 40 H30 V60 H10 Z" />
    <path d="M35 35 L45 35 L45 45 L35 45 Z" transform="rotate(45 40 40)" />
    <path d="M55 35 L65 35 L65 45 L55 45 Z" transform="rotate(45 60 40)" />
    <path d="M55 55 L65 55 L65 65 L55 65 Z" transform="rotate(45 60 60)" />
    <path d="M35 55 L45 55 L45 65 L35 65 Z" transform="rotate(45 40 60)" />
    <rect x="42" y="42" width="16" height="16" rx="2" />
    <path d="M48 48 H52 V52 H48 Z" fill="black" />
  </svg>
);

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('auth');
  const [user, setUser] = useState<User | null>(null);
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [pendingImages, setPendingImages] = useState<Attachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find(t => t.id === activeThreadId);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages, isTyping]);

  const handleLogin = (u: User) => {
    setUser(u);
    setAppState('chat');
    createNewChat();
  };

  const createNewChat = () => {
    const newId = Date.now().toString();
    const newThread: ChatThread = {
      id: newId,
      title: 'New Conversation',
      messages: [],
      updatedAt: Date.now()
    };
    setThreads(prev => [newThread, ...prev]);
    setActiveThreadId(newId);
  };

  const handleSendMessage = async (mode: 'chat' | 'image' = 'chat') => {
    if ((!input.trim() && pendingImages.length === 0) || isTyping || !activeThreadId) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      attachments: pendingImages.length > 0 ? [...pendingImages] : undefined,
      timestamp: Date.now()
    };

    const currentInput = input;
    const currentImages = [...pendingImages];

    setThreads(prev => prev.map(t => {
      if (t.id === activeThreadId) {
        return {
          ...t,
          messages: [...t.messages, userMessage],
          title: t.messages.length === 0 ? currentInput.slice(0, 30) || 'New Conversation' : t.title,
          updatedAt: Date.now()
        };
      }
      return t;
    }));

    setInput('');
    setPendingImages([]);
    setIsTyping(true);

    try {
      let assistantResponse = '';
      let attachment: Attachment | undefined;

      // Check if it's an image generation request
      if (mode === 'image') {
        const url = await generateImage(currentInput);
        attachment = { type: 'image', url };
        assistantResponse = "I've generated a photorealistic image based on your request.";
      } else {
        const geminiImages = currentImages.map(img => ({
          data: img.base64!,
          mimeType: img.mimeType!
        }));
        const response = await generateChatResponse(currentInput, [], geminiImages);
        assistantResponse = response.text || "I apologize, but I couldn't generate a response.";
        
        // Safety check: if response contains JSON-like tool calls (hallucinations), clear it
        if (assistantResponse.includes('"action": "dalle') || assistantResponse.includes('dalle.text2im')) {
          assistantResponse = "I attempted to generate an image but it seems I hit a processing limit in chat mode. Please use the dedicated Image Generation button (photo icon) for high-quality visuals.";
        }
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantResponse,
        attachments: attachment ? [attachment] : undefined,
        timestamp: Date.now(),
        status: 'success'
      };

      setThreads(prev => prev.map(t => {
        if (t.id === activeThreadId) {
          return { ...t, messages: [...t.messages, assistantMessage], updatedAt: Date.now() };
        }
        return t;
      }));
    } catch (error: any) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Logiqo encountered an error: ${error.message || "Failed to process request."}`,
        timestamp: Date.now(),
        status: 'error'
      };
      setThreads(prev => prev.map(t => {
        if (t.id === activeThreadId) {
          return { ...t, messages: [...t.messages, errorMessage] };
        }
        return t;
      }));
    } finally {
      setIsTyping(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        setPendingImages(prev => [
          ...prev, 
          { 
            type: 'image', 
            url: event.target?.result as string, 
            base64,
            mimeType: file.type 
          }
        ]);
      };
      reader.readAsDataURL(file);
    }
  };

  if (appState === 'auth') {
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-[#0d0d0d] text-white overflow-hidden">
      <Sidebar 
        threads={threads}
        activeThreadId={activeThreadId}
        onNewChat={createNewChat}
        onSelectThread={setActiveThreadId}
        onDeleteThread={(id) => setThreads(prev => prev.filter(t => t.id !== id))}
        onLogout={() => setAppState('auth')}
      />

      <main className="flex-1 flex flex-col h-full relative">
        <header className="h-14 border-b border-[#2f2f2f] flex items-center justify-between px-6 bg-[#0d0d0d]/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            <LogoIcon className="w-8 h-8 text-white" />
            <span className="font-bold text-lg tracking-tight">Logiqo by odank</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-zinc-600 to-zinc-800 flex items-center justify-center text-xs font-bold border border-white/20">
              {user?.name?.[0].toUpperCase()}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto pt-4 pb-24 px-4 scroll-smooth">
          <div className="max-w-3xl mx-auto w-full space-y-8">
            {activeThread?.messages.length === 0 ? (
              <div className="h-[60vh] flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/10">
                  <LogoIcon className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl font-bold mb-4 tracking-tight">Experience Logiqo AI</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-xl">
                  {[
                    "Realistic photo of a person laughing",
                    "Hyper-realistic architectural design",
                    "Advanced logical problem solving",
                    "Technical creative writing"
                  ].map((s) => (
                    <button 
                      key={s}
                      onClick={() => setInput(s)}
                      className="text-left px-4 py-3 rounded-xl border border-[#2f2f2f] hover:bg-white/5 transition-all text-sm text-[#ccc]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeThread?.messages.map((msg) => (
                <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-[#2f2f2f] border border-[#3f3f3f] flex items-center justify-center shrink-0">
                      <Bot size={18} />
                    </div>
                  )}
                  <div className={`max-w-[85%] space-y-2 ${msg.role === 'user' ? 'text-right' : ''}`}>
                    <div className={`inline-block px-5 py-3 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-[#2f2f2f] text-white border border-[#3f3f3f]' 
                        : 'text-[#ececec] border border-[#222]'
                    }`}>
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                      
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="mt-4 grid grid-cols-1 gap-4">
                          {msg.attachments.map((att, i) => (
                            <div key={i} className="rounded-xl overflow-hidden border border-[#3f3f3f] shadow-2xl">
                              <img src={att.url} className="max-w-full h-auto" alt="Realistic Generation" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-zinc-700 to-zinc-900 border border-white/10 flex items-center justify-center shrink-0 text-xs font-bold">
                      {user?.name?.[0].toUpperCase()}
                    </div>
                  )}
                </div>
              ))
            )}
            {isTyping && (
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-[#2f2f2f] border border-[#3f3f3f] flex items-center justify-center">
                  <Loader2 className="animate-spin text-white/50" size={16} />
                </div>
                <div className="bg-white/5 px-5 py-3 rounded-2xl text-sm italic text-[#999]">
                  Logiqo is processing your request...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0d0d0d] via-[#0d0d0d] to-transparent">
          <div className="max-w-3xl mx-auto">
            {pendingImages.length > 0 && (
              <div className="flex gap-2 mb-3 px-2">
                {pendingImages.map((img, i) => (
                  <div key={i} className="relative group">
                    <img src={img.url} className="w-16 h-16 object-cover rounded-lg border border-[#3f3f3f]" />
                    <button 
                      onClick={() => setPendingImages(prev => prev.filter((_, idx) => idx !== i))}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] shadow-lg"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            <div className="relative group bg-[#212121] rounded-2xl border border-[#2f2f2f] focus-within:border-[#4f4f4f] transition-all shadow-xl">
              <div className="flex items-end p-2 gap-2">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-[#999] hover:text-white transition-colors"
                >
                  <Paperclip size={20} />
                </button>
                <input 
                  type="file" 
                  hidden 
                  ref={fileInputRef} 
                  onChange={handleFileUpload}
                  accept="image/*"
                />
                <textarea 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Chat with Logiqo..."
                  className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 px-2 max-h-48 overflow-y-auto resize-none min-h-[44px]"
                  rows={1}
                />
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => handleSendMessage('image')}
                    className="p-2 text-[#999] hover:text-white hover:bg-white/5 rounded-lg transition-all"
                    title="Generate Realistic Image"
                  >
                    <ImageIcon size={18} />
                  </button>
                  <button 
                    onClick={() => handleSendMessage()}
                    disabled={(!input.trim() && pendingImages.length === 0) || isTyping}
                    className="p-2 bg-white text-black rounded-lg hover:bg-[#ececec] transition-all disabled:opacity-30 disabled:hover:bg-white"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
              <div className="px-4 pb-2 flex justify-between items-center border-t border-[#2f2f2f]/30 pt-2">
                 <p className="text-[10px] text-[#666] flex items-center gap-1">
                   Powered by <span className="text-white font-medium">Logiqo AI</span>
                 </p>
                 <div className="flex gap-2">
                    <span className="text-[10px] text-[#ccc] bg-[#2a2a2a] rounded px-2 py-0.5 cursor-default">High Performance</span>
                    <span className="text-[10px] text-white border border-[#444] bg-[#333] rounded px-2 py-0.5 cursor-default font-medium">Non-AI Look</span>
                 </div>
              </div>
            </div>
            <p className="text-center text-[10px] text-[#555] mt-2">
              Logiqo by odank: Pure intelligence, no subscription required.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
