import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Minimize2, Maximize2, MessageSquare } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { useTacticsStore } from '../store';
import { ScrollArea } from './ui/scroll-area';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'motion/react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export const ChatAssistant: React.FC = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    { role: 'assistant', content: "I'm your Tactical Elite Assistant. Looking for bowling strategies or field placement advice for the current delivery?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { matchState, fieldPositions } = useTacticsStore();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const fieldDescription = fieldPositions.map(p => `${p.name}: ${Math.round(p.x)}% x ${Math.round(p.y)}%`).join(', ');
      
      const systemInstruction = `You are an elite cricket tactical expert assistant. 
        Current Match Context: 
        - Batting: ${matchState?.teams.batting.name} (${matchState?.teams.batting.score}/${matchState?.teams.batting.wickets} in ${matchState?.teams.batting.overs} overs)
        - Striker: ${matchState?.striker?.name} (${matchState?.striker?.battingStyle})
        - Bowler: ${matchState?.bowler?.name} (${matchState?.bowler?.bowlingStyle})
        - Win Probability: Batting ${matchState?.winProbability?.batting}%, Bowling ${matchState?.winProbability?.bowling}%
        - Tactical Hint: ${matchState?.tacticalNuance}
        - Current Fielders: ${fieldDescription}
        
        Guidelines:
        1. Keep responses concise, professional, and highly tactical.
        2. Focus on bowling lengths, variations, and field adjustments.
        3. Use cricket terminology (e.g., 'corridor of uncertainty', 'reverse swing', 'fine leg').
        4. When suggesting field moves, be specific about which fielder should move where.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [...messages.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] })), { role: 'user', parts: [{ text: userMessage }] }],
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const assistantMessage = response.text || "I'm analyzing the telemetry. Please rephrase.";
      setMessages(prev => [...prev, { role: 'assistant', content: assistantMessage }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Tactical uplink lost. Check your connection or API configuration." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {!isMinimized && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="w-80 md:w-96 bg-[#0f1218] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col mb-4 h-[450px]"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/5 bg-black/40 flex justify-between items-center bg-gradient-to-r from-black/60 to-transparent">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#00ff9c] animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-[#8e9299]">Tactical Advisor v1.0</span>
              </div>
              <button 
                onClick={() => setIsMinimized(true)}
                className="p-1 hover:bg-white/5 rounded transition-colors text-white/40 hover:text-white"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4 bg-[#0a0c10]/50" ref={scrollRef}>
              <div className="space-y-4">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 rounded-xl text-xs leading-relaxed ${
                      m.role === 'user' 
                        ? 'bg-white/10 text-white rounded-tr-none' 
                        : 'bg-white/5 border border-white/5 text-[#8e9299] rounded-tl-none'
                    }`}>
                      <div className="flex items-center gap-2 mb-1 opacity-40">
                        {m.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                        <span className="text-[8px] font-black uppercase">{m.role}</span>
                      </div>
                      {m.content}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white/5 border border-white/5 p-3 rounded-xl rounded-tl-none animate-pulse flex items-center gap-2">
                      <Loader2 className="w-3 h-3 animate-spin text-[#00ff9c]" />
                      <span className="text-[10px] text-white/40 font-mono">Analyzing Telemetry...</span>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="p-4 border-t border-white/5 bg-black/40">
              <div className="relative flex items-center gap-2">
                <input 
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask for tactical advice..."
                  className="w-full bg-[#151921] border border-white/10 rounded-lg h-10 px-4 text-xs focus:outline-none focus:border-[#00ff9c]/50 transition-all text-white placeholder:text-white/20"
                />
                <Button 
                  size="icon" 
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="bg-[#00ff9c] hover:bg-[#00cc7d] text-black shrink-0 h-10 w-10"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Button 
        size="lg"
        onClick={() => setIsMinimized(!isMinimized)}
        className={`rounded-full h-14 w-14 shadow-2xl border-2 transition-all ${
          isMinimized 
            ? 'bg-black border-[#00ff9c] text-[#00ff9c] hover:scale-110' 
            : 'bg-[#00ff9c] border-black text-black hover:rotate-90'
        }`}
      >
        {isMinimized ? <MessageSquare className="w-6 h-6" /> : <Maximize2 className="w-6 h-6" />}
      </Button>
    </div>
  );
};
