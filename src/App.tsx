import React, { useState, useEffect, useRef } from "react";
import { 
  Bot, 
  User, 
  Send, 
  Trash2, 
  Download, 
  Volume2, 
  VolumeX, 
  Mic, 
  MicOff, 
  Sun, 
  Moon, 
  Search, 
  Sparkles, 
  RefreshCw, 
  BookOpen, 
  Code, 
  Layers, 
  HelpCircle, 
  Database, 
  CheckCircle,
  GraduationCap,
  ExternalLink,
  Cpu,
  ChevronDown,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Definitions
interface FAQItem {
  category: string;
  question: string;
  answer: string;
}

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  category?: string;
  matchedQuestion?: string;
  confidence?: number;
  engineUsed?: "local" | "gemini";
}

export default function App() {
  // Application State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [selectedFaq, setSelectedFaq] = useState<FAQItem | null>(null);
  const [engine, setEngine] = useState<"local" | "gemini">("local");
  const [isGeminiSupported, setIsGeminiSupported] = useState(false);
  const [activeVoiceMessageId, setActiveVoiceMessageId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [speechPitch, setSpeechPitch] = useState<number>(1.0);
  const [speechRate, setSpeechRate] = useState<number>(1.0);

  // References for Web API and UI
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Load configuration, FAQs, and Chat History
  useEffect(() => {
    // Determine system/stored theme preference
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      setTheme("dark");
    }

    // Load static FAQs from backend
    fetch("/api/faqs")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setFaqs(data);
        }
      })
      .catch((err) => console.error("Error loading FAQs:", err));

    // Check if Gemini engine is supported on the backend (secret key set)
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.geminiConfigured) {
          setIsGeminiSupported(true);
        }
      })
      .catch((err) => console.error("Error loading Config:", err));

    // Load Chat History from LocalStorage
    const savedHistory = localStorage.getItem("chat_history");
    if (savedHistory) {
      try {
        setMessages(JSON.parse(savedHistory));
      } catch (e) {
        initializeDefaultMessage();
      }
    } else {
      initializeDefaultMessage();
    }
  }, []);

  // Save chat history to local storage on update
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("chat_history", JSON.stringify(messages));
    } else {
      localStorage.removeItem("chat_history");
    }
  }, [messages]);

  // Handle CSS Theme updates
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // Scroll to bottom whenever messages are added/updated
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const initializeDefaultMessage = () => {
    const defaultMsg: ChatMessage = {
      id: "welcome-msg",
      sender: "bot",
      text: "Hello! I am your interactive AI FAQ Assistant. Ask me anything about Artificial Intelligence, Machine Learning, Python, Data Science, College Admissions, or general University processes! I use Natural Language Processing to find the best match.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      category: "System"
    };
    setMessages([defaultMsg]);
  };

  // Web Speech API: Speech-to-Text (STT) Setup
  const toggleRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please try Google Chrome.");
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";

    rec.onstart = () => {
      setIsRecording(true);
    };

    rec.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        setInputMessage(transcript);
      }
    };

    rec.onerror = (err: any) => {
      console.error("Speech Recognition Error:", err);
      setIsRecording(false);
    };

    rec.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = rec;
    rec.start();
  };

  // Web Speech API: Text-to-Speech (TTS) Reader
  const speakText = (messageId: string, text: string) => {
    if (!window.speechSynthesis) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }

    // If currently speaking this message, toggle stop
    if (activeVoiceMessageId === messageId) {
      window.speechSynthesis.cancel();
      setActiveVoiceMessageId(null);
      return;
    }

    window.speechSynthesis.cancel(); // Cancel any existing speech
    
    // Clean text from emojis, special punctuation for better pronunciation
    const cleanText = text.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.pitch = speechPitch;
    utterance.rate = speechRate;

    utterance.onend = () => {
      setActiveVoiceMessageId(null);
    };

    utterance.onerror = () => {
      setActiveVoiceMessageId(null);
    };

    setActiveVoiceMessageId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  // Send Message Logic
  const handleSendMessage = async (textToSend?: string) => {
    const queryText = (textToSend || inputMessage).trim();
    if (!queryText) return;

    if (!textToSend) {
      setInputMessage("");
    }

    // Stop current speaking
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setActiveVoiceMessageId(null);
    }

    // 1. Append User Message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      // 2. Fetch answer from backend Express server
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: queryText, engine: engine }),
      });

      const data = await response.json();

      // Artificial small delay for typing indicators
      setTimeout(() => {
        if (response.ok && data) {
          const botMsg: ChatMessage = {
            id: `bot-${Date.now()}`,
            sender: "bot",
            text: data.answer,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            category: data.category,
            matchedQuestion: data.matched_question,
            confidence: data.similarity_score,
            engineUsed: engine
          };
          setMessages((prev) => [...prev, botMsg]);
        } else {
          // Fallback Error Bubble
          const errorMsg: ChatMessage = {
            id: `err-${Date.now()}`,
            sender: "bot",
            text: data.error || "Oops! I ran into an error connecting to my core NLP processor. Please try again.",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            category: "System Error"
          };
          setMessages((prev) => [...prev, errorMsg]);
        }
        setIsTyping(false);
      }, 750);

    } catch (err) {
      console.error("Network error fetching chatbot response:", err);
      setTimeout(() => {
        const errorMsg: ChatMessage = {
          id: `err-${Date.now()}`,
          sender: "bot",
          text: "My neural relays seem offline. Could you check your local server or retry in a bit?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          category: "Network Error"
        };
        setMessages((prev) => [...prev, errorMsg]);
        setIsTyping(false);
      }, 750);
    }
  };

  // Toggle Theme
  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
  };

  // Clear Chat history
  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to clear your current conversation history?")) {
      window.speechSynthesis?.cancel();
      setActiveVoiceMessageId(null);
      setMessages([]);
      localStorage.removeItem("chat_history");
      initializeDefaultMessage();
    }
  };

  // Download Chat History as TXT
  const handleDownloadChat = () => {
    if (messages.length === 0) return;
    
    let textContent = "==================================================\n";
    textContent += "   AI FAQ CHATBOT - CONVERSATION LOGS\n";
    textContent += `   Exported on: ${new Date().toLocaleString()}\n`;
    textContent += "==================================================\n\n";

    messages.forEach((msg) => {
      const senderName = msg.sender === "user" ? "USER" : "BOT";
      textContent += `[${msg.timestamp}] ${senderName}:\n`;
      textContent += `${msg.text}\n`;
      if (msg.sender === "bot" && msg.category && msg.category !== "System") {
        textContent += `Category: ${msg.category}\n`;
        if (msg.confidence !== undefined) {
          textContent += `Cosine Similarity Confidence: ${(msg.confidence * 100).toFixed(1)}%\n`;
        }
        if (msg.engineUsed) {
          textContent += `Engine: ${msg.engineUsed.toUpperCase()}\n`;
        }
      }
      textContent += "--------------------------------------------------\n\n";
    });

    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `faq-chatbot-session-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Quick Action: Pre-fill FAQ or send immediately
  const handleFaqClick = (faq: FAQItem) => {
    setSelectedFaq(faq);
    setInputMessage(faq.question);
  };

  // Filter and Search FAQs in the Sidebar
  const categories = ["All", "Artificial Intelligence", "Machine Learning", "Python", "Data Science", "College Admission", "University FAQs"];
  
  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory = selectedCategory === "All" || faq.category === selectedCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className={`min-h-screen font-sans transition-all duration-500 overflow-hidden relative flex flex-col glass-bg ${
      theme === "dark" 
        ? "text-slate-100" 
        : "text-slate-800"
    }`}>
      
      {/* Dynamic Backdrops */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className={`absolute w-[45vw] h-[45vw] rounded-full blur-[120px] top-[-10%] left-[-10%] transition-colors duration-1000 animate-pulse-glow-1 ${
          theme === "dark" ? "bg-indigo-950/20" : "bg-indigo-200/20"
        }`} />
        <div className={`absolute w-[45vw] h-[45vw] rounded-full blur-[120px] bottom-[-10%] right-[-10%] transition-colors duration-1000 animate-pulse-glow-2 ${
          theme === "dark" ? "bg-blue-950/20" : "bg-blue-200/20"
        }`} />
      </div>

      {/* Main Full-Height Container */}
      <div className="w-full max-w-7xl mx-auto p-3 md:p-6 flex flex-col h-screen z-10 relative">
        
        {/* Modern Nav Header */}
        <header className="flex items-center justify-between mb-4 p-4 h-20 px-4 md:px-8 glass-panel shadow-xl transition-all duration-500">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 font-bold">
                AI
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full animate-pulse" />
            </div>
            <div>
              <h1 className="font-display font-bold text-base md:text-lg leading-tight">
                FAQ Concierge
              </h1>
              <p className="text-[10px] md:text-xs text-slate-400">
                NLP Powered Assistant
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Engine Selector */}
            <div className="hidden md:flex items-center gap-1.5 p-1 rounded-xl border border-white/10 bg-white/5 text-xs font-medium font-mono">
              <button 
                onClick={() => setEngine("local")}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  engine === "local" 
                    ? "bg-blue-600 text-white shadow-md" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Local NLP
              </button>
              <button 
                onClick={() => {
                  if (isGeminiSupported) {
                    setEngine("gemini");
                  } else {
                    alert("Gemini AI API Key not configured. Please add GEMINI_API_KEY in the Secrets menu to unlock the Gemini Hybrid model.");
                  }
                }}
                className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                  engine === "gemini" 
                    ? "bg-blue-600 text-white shadow-md" 
                    : "text-slate-400 hover:text-slate-200 opacity-60"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Gemini AI
              </button>
            </div>

            {/* Dark Mode Toggle */}
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 transition-all cursor-pointer"
              title={theme === "light" ? "Switch to Dark Theme" : "Switch to Light Theme"}
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Clear Chat */}
            <button 
              onClick={handleClearChat}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-rose-950/20 hover:text-rose-400 hover:border-rose-900/30 transition-all cursor-pointer"
              title="Clear Conversation"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            {/* Download logs */}
            <button 
              onClick={handleDownloadChat}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 transition-all cursor-pointer"
              title="Download Chat Logs"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Central Workspace: Two-Column Bento Layout */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 items-stretch">
          
          {/* Column 1: FAQ Explorer Accordion/Search Sidebar (4 cols) */}
          <section className="lg:col-span-4 flex flex-col glass-panel shadow-xl overflow-hidden transition-all duration-500">
            
            {/* Search Section */}
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="w-4 h-4 text-blue-400" />
                <h2 className="text-xs font-bold uppercase tracking-widest text-blue-400">
                  Knowledge Base
                </h2>
                <span className="ml-auto text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white/5 text-slate-400">
                  {faqs.length} FAQs
                </span>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search FAQ keywords..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all input-glass placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Scrollable category pills */}
            <div className="px-4 py-2 flex gap-1.5 overflow-x-auto whitespace-nowrap border-b border-white/10">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-full text-[10px] font-medium transition-all ${
                    selectedCategory === cat
                      ? "bg-blue-600/20 text-blue-400 border border-blue-500/30 font-bold"
                      : "bg-white/5 text-slate-400 border border-white/5 hover:text-slate-200"
                  }`}
                >
                  {cat === "Artificial Intelligence" ? "AI" : cat === "Machine Learning" ? "ML" : cat}
                </button>
              ))}
            </div>

            {/* Accordion FAQ list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {filteredFaqs.length > 0 ? (
                filteredFaqs.map((faq, index) => {
                  const isCurrent = selectedFaq?.question === faq.question;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.2) }}
                      onClick={() => handleFaqClick(faq)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all sidebar-item ${
                        isCurrent
                          ? "bg-white/10 border-blue-500/50 shadow-md shadow-blue-500/5"
                          : "border-white/5 bg-white/3"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="text-[9px] font-semibold font-mono px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400">
                          {faq.category}
                        </span>
                        <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${isCurrent ? "rotate-180 text-blue-400" : ""}`} />
                      </div>
                      <h3 className="font-semibold text-xs md:text-sm text-slate-200 group-hover:text-blue-400 line-clamp-2 transition-colors">
                        {faq.question}
                      </h3>
                      {isCurrent && (
                        <p className="mt-2 text-xs leading-relaxed border-t border-white/5 pt-2 text-slate-400">
                          {faq.answer}
                        </p>
                      )}
                    </motion.div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-slate-500">
                  <HelpCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No matching FAQs found.</p>
                </div>
              )}
            </div>

            {/* Sidebar Footer Info box */}
            <div className="p-4 border-t border-white/10 text-[10px] flex items-start gap-2 bg-white/3 text-slate-400">
              <Info className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-slate-200">How to use:</span>
                Search or browse the FAQs. Click any card to expand its answer, or to pre-populate the conversational input instantly.
              </div>
            </div>

          </section>

          {/* Column 2: Conversational Chat Interface (8 cols) */}
          <section className="lg:col-span-8 flex flex-col glass-panel shadow-xl overflow-hidden transition-all duration-500">
            
            {/* Chat Area Header (Mobile Engine Selector display) */}
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between md:hidden bg-white/3">
              <span className="text-xs font-semibold text-slate-400 font-mono">Engine:</span>
              <div className="flex gap-1.5 p-0.5 rounded-lg border border-white/10 bg-white/5">
                <button 
                  onClick={() => setEngine("local")}
                  className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono ${
                    engine === "local" ? "bg-blue-600 text-white" : "text-slate-400"
                  }`}
                >
                  NLP
                </button>
                <button 
                  onClick={() => {
                    if (isGeminiSupported) {
                      setEngine("gemini");
                    } else {
                      alert("Gemini AI API Key not configured. Please add GEMINI_API_KEY in the Secrets menu.");
                    }
                  }}
                  className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono ${
                    engine === "gemini" ? "bg-blue-600 text-white" : "text-slate-400"
                  }`}
                >
                  Gemini
                </button>
              </div>
            </div>

            {/* Chat Messages Feed */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`flex items-start gap-4 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}
                  >
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow font-bold text-[10px] ${
                      msg.sender === "user" 
                        ? "bg-slate-700 text-white" 
                        : "bg-blue-600 text-white"
                    }`}>
                      {msg.sender === "user" ? "JD" : "AI"}
                    </div>

                    {/* Chat Bubble Container */}
                    <div className={`max-w-[80%] flex flex-col ${msg.sender === "user" ? "items-end" : ""}`}>
                      
                      {/* Optional matched category display & similarity badge */}
                      {msg.sender === "bot" && msg.category && msg.category !== "System" && (
                        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                          <span className="text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded bg-white/5 text-slate-400">
                            Topic: {msg.category}
                          </span>
                          
                          {/* Confidence metrics */}
                          {msg.confidence !== undefined && msg.category !== "Unmatched" && (
                            <span className="confidence-badge">
                              Match: {msg.confidence.toFixed(3)} (Cosine)
                            </span>
                          )}
                        </div>
                      )}

                      {/* Bubble Text */}
                      <div className={`p-4 rounded-2xl shadow-xl text-sm leading-relaxed break-words relative ${
                        msg.sender === "user"
                          ? "user-bubble text-white"
                          : "bot-bubble text-slate-200"
                      }`}>
                        
                        {/* Body Text */}
                        <p>{msg.text}</p>

                        {/* Speech controls inside Bot messages */}
                        {msg.sender === "bot" && (
                           <div className="flex justify-end mt-2 pt-2 border-t border-white/5 gap-2">
                            <button
                              onClick={() => speakText(msg.id, msg.text)}
                              className={`p-1.5 rounded-lg transition-colors hover:bg-white/10 ${
                                activeVoiceMessageId === msg.id 
                                  ? "text-rose-400 animate-pulse bg-rose-500/10" 
                                  : "text-slate-400 hover:text-slate-200"
                              }`}
                              title={activeVoiceMessageId === msg.id ? "Stop Speaking" : "Listen to Response"}
                            >
                              {activeVoiceMessageId === msg.id ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Timestamp & metadata */}
                      <span className="text-[10px] text-slate-500 font-mono mt-2 block uppercase font-medium">
                        {msg.timestamp}
                        {msg.sender === "bot" && msg.engineUsed && (
                          <span className="text-blue-400/80 uppercase font-bold ml-1">({msg.engineUsed})</span>
                        )}
                      </span>

                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Typing Animation */}
              {isTyping && (
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex-shrink-0 text-[10px] flex items-center justify-center font-bold text-white opacity-50">
                    AI
                  </div>
                  <div className="bot-bubble py-3 px-4 rounded-2xl">
                    <div className="flex items-center">
                      <span className="typing-dot animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="typing-dot animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="typing-dot animate-bounce" style={{ animationDelay: "300ms" }} />
                      <span className="text-xs text-slate-400 ml-2">Concierge is thinking...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Speech Settings Sub-panel (Only when expanded) */}
            <div className="px-6 py-3 border-t border-white/10 text-xs flex flex-wrap gap-4 items-center justify-between bg-white/3">
              <div className="flex items-center gap-4">
                <span className="text-slate-400 font-mono font-medium">Speech Settings:</span>
                <label className="flex items-center gap-1 text-slate-300">
                  Speed:
                  <input 
                    type="range" 
                    min="0.5" 
                    max="1.8" 
                    step="0.1" 
                    value={speechRate}
                    onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                    className="w-16 accent-blue-500 h-1 cursor-pointer" 
                  />
                  <span className="font-bold text-[10px] w-5 font-mono">{speechRate}x</span>
                </label>
                <label className="flex items-center gap-1 text-slate-300">
                  Pitch:
                  <input 
                    type="range" 
                    min="0.5" 
                    max="1.5" 
                    step="0.1" 
                    value={speechPitch}
                    onChange={(e) => setSpeechPitch(parseFloat(e.target.value))}
                    className="w-16 accent-blue-500 h-1 cursor-pointer" 
                  />
                  <span className="font-bold text-[10px] w-5 font-mono">{speechPitch}</span>
                </label>
              </div>
              <div className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 font-bold">
                <CheckCircle className="w-3 h-3" /> TF-IDF Models Loaded Offline
              </div>
            </div>

            {/* Chat Input Area */}
            <div className="p-6 border-t border-white/10 bg-white/3">
              <div className="flex gap-4 items-center">
                
                {/* Voice Input Button */}
                <button
                  onClick={toggleRecording}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    isRecording 
                      ? "bg-rose-600/20 border-rose-500/50 text-rose-400 animate-pulse" 
                      : "bg-white/5 border-white/10 text-slate-400 hover:text-slate-200"
                  }`}
                  title={isRecording ? "Stop voice listening" : "Ask with Voice Input"}
                >
                  {isRecording ? <MicOff className="w-5 h-5 animate-bounce" /> : <Mic className="w-5 h-5" />}
                </button>

                {/* Input text box */}
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder={isRecording ? "Speak now..." : "Ask about admissions or Python..."}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSendMessage();
                    }}
                    className="w-full h-14 rounded-2xl px-6 input-glass focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-500 text-sm text-slate-100"
                  />
                </div>

                {/* Send Button */}
                <button
                  onClick={() => handleSendMessage()}
                  className="h-14 w-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/40 hover:scale-105 transition-all cursor-pointer active:scale-95"
                  title="Send Question"
                >
                  <Send className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Fast-suggest queries */}
              <div className="flex flex-wrap gap-1.5 mt-3 overflow-x-auto">
                <span className="text-[10px] text-slate-500 uppercase font-mono py-1">Try:</span>
                <button 
                  onClick={() => handleSendMessage("What is Artificial Intelligence?")}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-medium border border-white/5 bg-white/3 text-slate-400 hover:bg-white/10 hover:text-slate-200 transition-all"
                >
                  "What is Artificial Intelligence?"
                </button>
                <button 
                  onClick={() => handleSendMessage("How is Underfitting solved?")}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-medium border border-white/5 bg-white/3 text-slate-400 hover:bg-white/10 hover:text-slate-200 transition-all"
                >
                  "How is Underfitting solved?"
                </button>
                <button 
                  onClick={() => handleSendMessage("Why is Python preferred for AI and ML?")}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-medium border border-white/5 bg-white/3 text-slate-400 hover:bg-white/10 hover:text-slate-200 transition-all"
                >
                  "Why is Python preferred?"
                </button>
              </div>
            </div>

          </section>

        </div>

        {/* Footer with legal information and technical logs */}
        <footer className="mt-4 px-4 flex justify-between items-center text-[10px] uppercase tracking-widest text-slate-600">
          <p>Cosine Similarity Engine v2.0</p>
          <div className="flex gap-4 text-[10px] font-medium text-slate-500">
            <span className="hover:text-blue-400 cursor-pointer transition-colors">DOCUMENTATION</span>
            <span className="hover:text-blue-400 cursor-pointer transition-colors">API STATUS</span>
            <span className="text-blue-500">BETA ACCESS</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
