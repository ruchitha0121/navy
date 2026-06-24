/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { Bot, User, Send, Mic, MicOff, ShieldCheck, CornerDownLeft, Sparkles, Loader2 } from 'lucide-react';

export default function AIAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "Welcome back Captain. I am SeaGuard Marine AI Co-Pilot, synchronized to standard GMDSS safety protocols, SOLAS, and COLREG frameworks. How can I assist your voyage or ship operations today?",
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(-10) // Send recent message context
        })
      });

      if (!res.ok) {
        throw new Error('Chat API returned error state.');
      }

      const data = await res.json();
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: data.text,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: 'Sorry Officer, I lost telemetry connection. Please check that the server is online and try again.',
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const startVoiceSimulation = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    setIsListening(true);

    const voicePhrases = [
      'Show me heavy storm evasive navigation procedures',
      'Provide emergency checklist for main engine blackout',
      'What are the arrival reporting guidelines for the Port of Singapore?',
      'Check lifeboat equipment compliance under SOLAS regulations'
    ];

    const randomPhrase = voicePhrases[Math.floor(Math.random() * voicePhrases.length)];
    
    // Simulate typing the voice command
    let currentText = '';
    let charIndex = 0;
    
    const typingInterval = setInterval(() => {
      if (charIndex < randomPhrase.length) {
        currentText += randomPhrase[charIndex];
        setInput(currentText);
        charIndex++;
      } else {
        clearInterval(typingInterval);
        setTimeout(() => {
          setIsListening(false);
          handleSend(randomPhrase);
        }, 1000);
      }
    }, 45);
  };

  const quickPrompts = [
    { label: 'Storm Evasion Course', query: 'What is the standard procedure to evade a severe cyclone rotating ahead of our course?' },
    { label: 'SOLAS Lifesaving Check', query: 'What are the daily, weekly, and monthly lifeboat inspection rules under SOLAS Chapter III?' },
    { label: 'Singapore Rules', query: 'What are the main entry and customs regulations when arriving at the Port of Singapore?' },
    { label: 'COLREG Rule 18', query: 'Explain COLREG Rule 18 regarding responsibilities between different classes of vessels (Power-driven vs sailing/fishing).' }
  ];

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl h-[550px] flex flex-col backdrop-blur-md overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-cyan-950 rounded-xl border border-cyan-500/30">
            <Bot className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2">
              SeaGuard Marine AI Co-Pilot
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Expert Marine Safety Guidance</span>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-emerald-950/40 border border-emerald-500/20 px-3 py-1 rounded-full text-[9px] font-mono text-emerald-400">
          <ShieldCheck className="w-3 h-3" />
          <span>SECURE SHIP-TO-CLOUD</span>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-none bg-slate-950/20">
        {messages.map(msg => {
          const isAI = msg.sender === 'ai';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-[85%] ${isAI ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
            >
              <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                isAI ? 'bg-cyan-950 border-cyan-500/30 text-cyan-400' : 'bg-slate-800 border-slate-700 text-slate-200'
              }`}>
                {isAI ? <Bot className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
              </div>
              <div className={`p-3 rounded-xl font-sans text-xs leading-relaxed ${
                isAI ? 'bg-slate-900/80 border border-slate-800 text-slate-300' : 'bg-cyan-950/40 border border-cyan-800/40 text-cyan-200'
              }`}>
                <p className="whitespace-pre-line">{msg.text}</p>
                <span className="text-[8px] font-mono text-slate-500 block mt-1 text-right">{msg.timestamp}</span>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3 mr-auto max-w-[80%]">
            <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0">
              <Bot className="w-4.5 h-4.5" />
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
              <span className="text-xs text-slate-400 font-mono animate-pulse">Formulating marine response...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick Prompts Tag Area */}
      <div className="px-4 py-2 border-t border-slate-800/60 bg-slate-950/40 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-2">
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            disabled={loading}
            onClick={() => handleSend(p.query)}
            className="px-2.5 py-1.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/30 text-slate-300 hover:text-cyan-400 rounded-lg text-[10px] font-mono cursor-pointer transition-all duration-300"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Input area */}
      <div className="p-3 border-t border-slate-800 bg-slate-900/50 flex items-center gap-2">
        <button
          onClick={startVoiceSimulation}
          className={`p-3 rounded-xl border cursor-pointer transition-all duration-300 ${
            isListening
              ? 'bg-red-950/40 text-red-400 border-red-500/50 animate-pulse'
              : 'bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 border-slate-800'
          }`}
          title="Simulate Voice Command"
        >
          {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
        </button>

        <div className="flex-1 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
            placeholder={isListening ? "Listening..." : "Query weather, COLREG safety codes, emergency protocols..."}
            disabled={loading || isListening}
            className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl pl-4 pr-10 py-3 text-xs focus:border-cyan-500/50 focus:outline-none disabled:opacity-50"
          />
          <div className="absolute right-3 top-3.5 flex items-center gap-1.5 text-[9px] font-mono text-slate-600">
            <span>Enter</span>
            <CornerDownLeft className="w-3 h-3" />
          </div>
        </div>

        <button
          onClick={() => handleSend(input)}
          disabled={loading || !input.trim() || isListening}
          className="p-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-slate-950 rounded-xl cursor-pointer transition-all duration-300"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
