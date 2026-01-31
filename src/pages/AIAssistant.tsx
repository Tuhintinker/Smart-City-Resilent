import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Send, MapPin, Loader2, Copy, Check, User, Bot, Sparkles } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
  id?: string;
}

const AIAssistantWithLocation = () => {
  const [input, setInput] = useState('');
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [detectedArea, setDetectedArea] = useState<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat]);

  // Copy message to clipboard
  const copyToClipboard = async (text: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  // Format AI response with better rendering
  const formatMessage = (content: string) => {
    // Split by code blocks
    const parts = content.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        // Code block
        const code = part.slice(3, -3);
        const lines = code.split('\n');
        const language = lines[0].trim();
        const codeContent = lines.slice(1).join('\n');
        
        return (
          <div key={index} className="my-3 bg-gray-900 rounded-lg overflow-hidden">
            {language && (
              <div className="px-4 py-2 bg-gray-800 text-gray-300 text-sm font-mono">
                {language}
              </div>
            )}
            <pre className="p-4 text-green-400 font-mono text-sm overflow-x-auto">
              <code>{codeContent}</code>
            </pre>
          </div>
        );
      } else {
        // Regular text with markdown-like formatting
        return (
          <div key={index} className="whitespace-pre-wrap">
            {part.split('\n').map((line, lineIndex) => {
              // Handle headers
              if (line.startsWith('# ')) {
                return <h1 key={lineIndex} className="text-xl font-bold mt-4 mb-2">{line.slice(2)}</h1>;
              }
              if (line.startsWith('## ')) {
                return <h2 key={lineIndex} className="text-lg font-semibold mt-3 mb-2">{line.slice(3)}</h2>;
              }
              if (line.startsWith('### ')) {
                return <h3 key={lineIndex} className="text-md font-medium mt-2 mb-1">{line.slice(4)}</h3>;
              }
              
              // Handle bullet points
              if (line.startsWith('- ') || line.startsWith('* ')) {
                return <li key={lineIndex} className="ml-4 list-disc">{line.slice(2)}</li>;
              }
              
              // Handle numbered lists
              if (/^\d+\.\s/.test(line)) {
                return <li key={lineIndex} className="ml-4 list-decimal">{line.replace(/^\d+\.\s/, '')}</li>;
              }
              
              // Handle bold text
              const boldFormatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
              
              return (
                <p key={lineIndex} className="mb-1" dangerouslySetInnerHTML={{ __html: boldFormatted }} />
              );
            })}
          </div>
        );
      }
    });
  };

  // Reverse geocode helper using OpenStreetMap Nominatim API
  async function reverseGeocode(lat: number, lon: number): Promise<string | null> {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
      );
      const data = await res.json();
      return (
        data.address.city_district ||
        data.address.suburb ||
        data.address.neighbourhood ||
        data.address.village ||
        data.address.town ||
        data.address.city ||
        null
      );
    } catch {
      return null;
    }
  }

  // Get user location and reverse geocode on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setDetectedArea(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const area = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        setDetectedArea(area || 'your city');
      },
      () => {
        setDetectedArea('your city');
      }
    );
  }, []);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = { 
      role: 'user', 
      content: input, 
      timestamp: new Date(),
      id: Date.now().toString()
    };
    const newChat = [...chat, userMessage];
    setChat(newChat);
    setInput('');
    setLoading(true);

    // Add detected area as system message for context
    const systemMessage: ChatMessage = {
      role: 'system',
      content: detectedArea
        ? `You are an AI assistant knowledgeable about the ${detectedArea} area. Answer questions with this context.`
        : 'You are an AI assistant knowledgeable about the city. Answer questions with local city context.',
      timestamp: new Date(),
      id: 'system-' + Date.now()
    };

    try {
      const response = await fetch('http://127.0.0.1:8000/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [systemMessage, ...newChat],
          temperature: 0.7,
          max_completion_tokens: 4096,
          top_p: 1,
          stream: false,
          stop: null,
        }),
      });

      if (!response.ok) throw new Error('Failed to get response from AI');

      const data = await response.json();

      const aiReply = data.choices?.[0]?.message?.content || 'No response';

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: aiReply,
        timestamp: new Date(),
        id: 'assistant-' + Date.now()
      };

      setChat([...newChat, assistantMessage]);
    } catch (err) {
      console.error('AI Assistant Error:', err);
      
      let errorContent = 'Sorry, something went wrong. Please try again later.';
      
      if (err instanceof Error) {
        if (err.message.includes('Failed to get response from AI')) {
          errorContent = 'Unable to connect to AI service. Please check if the server is running and try again.';
        } else if (err.message.includes('500')) {
          errorContent = 'AI service is temporarily unavailable. Please try again in a moment.';
        } else if (err.message.includes('API key')) {
          errorContent = 'AI service configuration issue. Please contact support.';
        }
      }
      
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: errorContent,
        timestamp: new Date(),
        id: 'error-' + Date.now()
      };
      setChat((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto h-[85vh] flex flex-col bg-white rounded-xl shadow-lg border border-gray-200"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-blue-50">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <Brain className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Smart City AI Assistant</h1>
            <div className="flex items-center text-sm text-gray-600">
              <MapPin className="h-4 w-4 mr-1" />
              {detectedArea ? `Location: ${detectedArea}` : 'Detecting your location...'}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Sparkles className="h-5 w-5 text-indigo-600" />
          <span className="text-sm font-medium text-indigo-600">AI Powered</span>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
        {chat.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 max-w-md mx-auto">
              <Bot className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Welcome to Smart City AI</h3>
              <p className="text-gray-600">
                I'm here to help you understand your city better. Ask me about local services, 
                environmental data, transportation, or any city-related questions!
              </p>
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {chat.map((msg, idx) => (
            <motion.div
              key={msg.id || idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start space-x-3`}>
                {/* Avatar */}
                <div className={`flex-shrink-0 ${msg.role === 'user' ? 'ml-3' : 'mr-3'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                </div>

                {/* Message Content */}
                <div className={`relative group ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                  <div className={`inline-block px-4 py-3 rounded-2xl ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-gray-900 shadow-sm border border-gray-200'
                  }`}>
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-sm max-w-none">
                        {formatMessage(msg.content)}
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    )}
                  </div>

                  {/* Copy Button for Assistant Messages */}
                  {msg.role === 'assistant' && (
                    <button
                      onClick={() => copyToClipboard(msg.content, msg.id || idx.toString())}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600 hover:text-gray-800"
                      title="Copy message"
                    >
                      {copiedMessageId === (msg.id || idx.toString()) ? (
                        <Check className="h-3 w-3 text-green-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  )}

                  {/* Timestamp */}
                  {msg.timestamp && (
                    <div className={`text-xs text-gray-500 mt-1 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading Indicator */}
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center">
                <Bot className="h-4 w-4" />
              </div>
              <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-200">
                <div className="flex items-center space-x-2">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                  <span className="text-gray-600">AI is thinking...</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 border-t border-gray-200 bg-white">
        <div className="flex items-end space-x-4">
          <div className="flex-1">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything about your city..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              rows={2}
              disabled={loading}
            />
          </div>
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="p-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </button>
        </div>
        <div className="mt-2 text-xs text-gray-500">
          Press Enter to send, Shift+Enter for new line
        </div>
      </div>
    </motion.div>
  );
};

export default AIAssistantWithLocation;
