/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { Search, Send, User, Bot, Briefcase, Loader2, Info } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { chatWithJobQuest } from './services/gemini';
import { Message } from './types';
import { cn } from '@/lib/utils';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I am **JobQuest Assistant**. I can help you find job opportunities from various portals. What job title and location are you interested in?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: (m.role === 'assistant' ? 'model' : 'user') as 'user' | 'model',
        parts: [{ text: m.content }]
      }));

      const response = await chatWithJobQuest(input, history);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response || 'I encountered an error processing your request.',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again later.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TooltipProvider>
      <div className="flex h-screen bg-slate-100 text-slate-900 font-sans overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-slate-900 text-white flex flex-col p-6 border-r border-slate-800 shrink-0">
          <div className="flex items-center gap-2 mb-10">
            <div className="p-1.5 bg-blue-600 rounded-md">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              JOB<span className="text-blue-500">search agent</span>
            </h1>
          </div>
          
          <div className="space-y-8">
            <div className="space-y-3">
              <h2 className="text-[10px] uppercase tracking-[0.1em] font-bold text-slate-400">Interface</h2>
              <div className="space-y-1">
                <button className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium bg-slate-800 rounded-md text-white">
                  <Search className="w-4 h-4" />
                  Search Dashboard
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors">
                  <Briefcase className="w-4 h-4" />
                  Saved Listings
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-[10px] uppercase tracking-[0.1em] font-bold text-slate-400">History</h2>
              <div className="space-y-2 px-3">
                <div className="text-xs text-slate-500 hover:text-slate-300 cursor-pointer transition-colors truncate">Data Scientist - London</div>
                <div className="text-xs text-slate-500 hover:text-slate-300 cursor-pointer transition-colors truncate">Product Manager - SF</div>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-6 border-t border-slate-800">
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors">
              <Info className="w-4 h-4" />
              Help & Support
            </button>
          </div>
        </aside>

        {/* Main View */}
        <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden relative">
          {/* Header */}
          <header className="h-16 flex items-center justify-between px-8 bg-white border-b border-slate-200 shadow-sm shrink-0 z-10">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <div className="text-sm font-medium text-slate-700">
                <span className="font-bold">JobQuest Assistant</span> is online
              </div>
            </div>
            <div className="flex items-center gap-4">
               <Tooltip>
                <TooltipTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-full text-slate-400 hover:text-slate-600 shadow-none border-none")}>
                  <Info className="w-5 h-5" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>System v2.4 powered by JobQuest AI</p>
                </TooltipContent>
              </Tooltip>
              <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 shadow-inner" />
            </div>
          </header>

          {/* Chat Container */}
          <main className="flex-1 overflow-hidden flex flex-col max-w-4xl mx-auto w-full relative">
            <div 
              className="flex-1 overflow-y-auto px-6 py-8 space-y-8 scroll-smooth" 
              ref={scrollRef}
            >
              <AnimatePresence initial={false}>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex gap-4",
                      message.role === 'user' ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border",
                      message.role === 'user' ? "bg-slate-100 border-slate-200" : "bg-slate-900 border-slate-800 shadow-lg"
                    )}>
                      {message.role === 'user' ? <User className="w-4 h-4 text-slate-600" /> : <Bot className="w-4 h-4 text-white" />}
                    </div>
                    <div className={cn(
                      "flex flex-col gap-1.5 max-w-[85%]",
                      message.role === 'user' ? "items-end" : "items-start"
                    )}>
                      <div className={cn(
                        "rounded-xl px-5 py-4 shadow-sm",
                        message.role === 'user' 
                          ? "bg-blue-600 text-white rounded-tr-none" 
                          : "bg-white border border-slate-200 text-slate-800 rounded-tl-none"
                      )}>
                        <div className={cn(
                          "prose prose-sm max-w-none prose-p:leading-relaxed",
                          message.role === 'user' ? "prose-invert" : "prose-slate"
                        )}>
                          <ReactMarkdown
                            components={{
                              a: ({ node, ...props }) => <a target="_blank" rel="noopener noreferrer" {...props} />
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium px-1 uppercase tracking-wider">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-4"
                >
                  <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center shadow-lg">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-blue-50 border border-blue-100 rounded-xl rounded-tl-none px-5 py-4 flex items-center gap-3 shadow-sm">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                    <span className="text-sm font-medium text-blue-700">Searching global job indices...</span>
                  </div>
                </motion.div>
              )}
            </div>
          </main>

          {/* Footer Input Area */}
          <footer className="p-6 bg-white border-t border-slate-200 shrink-0">
            <div className="max-w-3xl mx-auto flex flex-col gap-3">
              <div className="relative group">
                <Input
                  placeholder="e.g. Find me Senior Developer roles in London"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  className="h-12 rounded-xl border-slate-200 bg-slate-50 pl-12 pr-16 focus-visible:ring-blue-600 focus-visible:bg-white transition-all shadow-sm"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
                <Button 
                  onClick={handleSend} 
                  disabled={isLoading || !input.trim()}
                  className="absolute right-1 top-1 w-10 h-10 p-0 bg-blue-600 hover:bg-blue-700 rounded-lg transition-all"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </div>
              <div className="flex items-center justify-between px-2">
                <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-none font-medium px-3 py-1 text-[10px] uppercase tracking-wide">
                  {messages.length} interactions
                </Badge>
                <div className="text-[10px] text-slate-400 font-medium tracking-tight">
                  Displaying results in verified JobQuest tabular format
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </TooltipProvider>
  );
}


