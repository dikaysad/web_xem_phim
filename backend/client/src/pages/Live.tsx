import React, { useState } from "react";
import { 
  Users, MessageSquare, Heart, Share2, 
  Flag, Volume2, Settings, Maximize,
  Send, Smile, Flame
} from "lucide-react";
import { Navbar } from "../components/layout/Navbar";
import { motion, AnimatePresence } from "motion/react";

export const Live = () => {
  const [messages, setMessages] = useState([
    { user: "Cinemaniac", text: "That shot was incredible! 🔥", color: "text-blue-400" },
    { user: "MovieLover99", text: "Director of photography is a genius.", color: "text-green-400" },
    { user: "StudioHead", text: "Welcome everyone to the exclusive premiere!", color: "text-brand" },
    { user: "TechGeek", text: "Is this streaming in 4K?", color: "text-purple-400" },
  ]);
  const [input, setInput] = useState("");

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      setMessages([...messages, { user: "You", text: input, color: "text-white/60" }]);
      setInput("");
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <Navbar />

      <div className="pt-24 px-4 md:px-12 flex flex-col lg:flex-row gap-8 h-[calc(100vh-2rem)]">
        {/* Main Player Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="relative aspect-video bg-surface-soft rounded-3xl overflow-hidden shadow-2xl border border-white/5">
            {/* Mock Livestream Player */}
            <div className="absolute inset-0 group">
              <img 
                src="https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=2050" 
                className="w-full h-full object-cover"
                alt="Livestream"
              />
              <div className="absolute top-6 left-6 flex items-center gap-3">
                <div className="bg-brand px-3 py-1 rounded-md text-xs font-black uppercase tracking-widest animate-pulse shadow-[0_0_15px_rgba(229,9,20,0.5)]">
                  Live
                </div>
                <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-md text-xs font-bold flex items-center gap-2 border border-white/10">
                  <Users className="w-3.5 h-3.5" /> 12.4K
                </div>
              </div>

              {/* Player Controls Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <button className="p-2 hover:bg-white/10 rounded-full transition-all">
                      <Volume2 className="w-6 h-6" />
                    </button>
                    <span className="text-sm font-bold opacity-60">01:24:52</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <button className="p-2 hover:bg-white/10 rounded-full transition-all">
                      <Settings className="w-6 h-6" />
                    </button>
                    <button className="p-2 hover:bg-white/10 rounded-full transition-all">
                      <Maximize className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="py-8">
            <h1 className="text-3xl font-black mb-3">Live Premiere: Eternal Horizon (2026)</h1>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-brand font-black flex items-center justify-center text-xl">C</div>
                <div>
                  <h3 className="font-bold">CineStream Studios</h3>
                  <p className="text-white/40 text-sm">Official Account • Verified</p>
                </div>
                <button className="ml-4 bg-brand px-6 py-2 rounded-xl font-bold text-sm hover:scale-105 transition-all">Follow</button>
              </div>

              <div className="flex items-center gap-4">
                <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-6 py-3 rounded-2xl transition-all border border-white/5">
                  <Heart className="w-5 h-5" /> 2.1K
                </button>
                <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-6 py-3 rounded-2xl transition-all border border-white/5">
                  <Share2 className="w-5 h-5" /> Share
                </button>
                <button className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5">
                  <Flag className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="mt-8 p-6 bg-surface-soft rounded-3xl border border-white/5 text-white/80 leading-relaxed max-w-3xl">
              Join us for the exclusive global premiere of Eternal Horizon. Chat with the producers and get behind-the-scenes insights as we watch together.
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="w-full lg:w-[400px] flex flex-col bg-surface-soft rounded-3xl border border-white/5 overflow-hidden shadow-2xl h-full lg:h-auto max-h-[800px]">
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20">
            <h3 className="font-bold flex items-center gap-3">
              <MessageSquare className="w-5 h-5 text-brand" /> Live Chat
            </h3>
            <div className="flex items-center gap-2 text-xs font-bold text-white/40">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              ONLINE
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
            {messages.map((msg, i) => (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                key={i} 
                className="flex flex-col gap-1"
              >
                <span className={`text-xs font-black uppercase tracking-tighter ${msg.color}`}>{msg.user}</span>
                <p className="text-sm font-medium leading-relaxed bg-white/5 p-3 rounded-2xl rounded-tl-none">{msg.text}</p>
              </motion.div>
            ))}
          </div>

          <div className="p-6 border-t border-white/5 bg-black/40">
            <div className="flex items-center gap-4 mb-4">
              <button className="text-white/40 hover:text-brand transition-colors"><Smile className="w-5 h-5" /></button>
              <button className="text-white/40 hover:text-brand transition-colors"><Flame className="w-5 h-5" /></button>
              <span className="text-[10px] font-bold text-white/20 uppercase ml-auto">Slow mode active</span>
            </div>
            <form onSubmit={sendMessage} className="relative">
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Send a message..."
                className="w-full bg-white/5 border border-white/10 p-4 pr-12 rounded-2xl outline-none focus:border-brand focus:bg-white/10 transition-all text-sm font-medium"
              />
              <button className="absolute right-2 top-2 p-2 bg-brand rounded-xl hover:scale-105 active:scale-95 transition-all">
                <Send className="w-5 h-5 text-white" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
