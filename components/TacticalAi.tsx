import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { PRODUCTS } from '../constants';

const TacticalAi: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsLoading(true);

    try {
      // Create context from product list (simplified to names and prices to save tokens)
      const inventoryContext = PRODUCTS.slice(0, 20).map(p => `${p.name} ($${p.price})`).join(', ');

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userMsg,
        config: {
            systemInstruction: `You are "The Quartermaster", an AI logistics officer for O.G. Bullets Elite Armory. 
            You serve elite operators, mercenaries, and high-net-worth individuals.
            Your tone is professional, slightly mysterious, tactical, and concise. 
            You are helpful but maintain a "need to know" vibe.
            
            Key objectives:
            1. Recommend products based on the user's mission needs (stealth, power, flashiness).
            2. Explain payment via Crypto/CashApp as "secure protocols".
            3. If asked about inventory, use this data snippet: [${inventoryContext}].
            
            Do not break character. Do not say you are an AI assistant, say you are the Automated Armory Interface.
            Ending response with a short tactical phrase like "Over and out", "Stay frosty", or "End transmission" occasionally.`
        }
      });

      setMessages(prev => [...prev, { role: 'model', text: response.text || "Encryption Key Invalid. Retrying..." }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "Signal jammed. Uplink lost. Check local comms." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-4 w-[350px] md:w-[400px] h-[500px] bg-black/95 border border-[#D4AF37] shadow-[0_0_30px_rgba(212,175,55,0.2)] flex flex-col backdrop-blur-md relative overflow-hidden animate-fade-in-up">
          {/* Scanline Effect */}
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%]"></div>
          
          {/* Header */}
          <div className="bg-[#D4AF37]/10 p-3 border-b border-[#D4AF37]/30 flex justify-between items-center">
             <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[#D4AF37] font-black tracking-widest text-xs uppercase">SECURE UPLINK // V.3.0</span>
             </div>
             <button onClick={() => setIsOpen(false)} className="text-[#D4AF37] hover:text-white"><i className="fas fa-times"></i></button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs">
             <div className="text-green-500/50 text-[10px] text-center mb-4">--- ENCRYPTED CONNECTION ESTABLISHED ---</div>
             {messages.length === 0 && (
                 <div className="text-[#D4AF37] font-bold">
                    <span className="mr-2">QUARTERMASTER:</span>
                    Welcome, Operator. Identify your requirements. I have eyes on the armory.
                 </div>
             )}
             {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                   <div className={`max-w-[85%] p-2 border ${m.role === 'user' ? 'border-gray-700 bg-gray-900 text-gray-300 text-right' : 'border-[#D4AF37]/30 bg-[#D4AF37]/5 text-[#D4AF37]'}`}>
                      <span className="block text-[8px] opacity-50 font-black mb-1">{m.role === 'user' ? 'YOU' : 'QUARTERMASTER'}</span>
                      {m.text}
                   </div>
                </div>
             ))}
             {isLoading && <div className="text-green-500 text-[10px] animate-pulse">Decrypting response...</div>}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-[#D4AF37]/30 bg-black relative z-20">
             <div className="flex gap-2">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Enter transmission..."
                  className="flex-1 bg-transparent border border-gray-800 text-[#D4AF37] text-xs p-2 focus:outline-none focus:border-[#D4AF37] font-mono placeholder:text-gray-700"
                />
                <button onClick={handleSend} className="bg-[#D4AF37] text-black px-3 font-black text-xs hover:bg-white transition-colors">
                   SEND
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="group relative flex items-center justify-center w-16 h-16 bg-black border-2 border-[#D4AF37] rounded-full shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:shadow-[0_0_40px_rgba(212,175,55,0.6)] transition-all"
      >
        <div className="absolute inset-0 rounded-full border border-dashed border-[#D4AF37] animate-[spin_10s_linear_infinite] opacity-50"></div>
        {isOpen ? (
            <i className="fas fa-chevron-down text-[#D4AF37] text-xl"></i>
        ) : (
            <>
                <i className="fas fa-robot text-[#D4AF37] text-2xl group-hover:scale-110 transition-transform"></i>
                <div className="absolute top-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-black animate-pulse"></div>
            </>
        )}
      </button>
    </div>
  );
};

export default TacticalAi;
