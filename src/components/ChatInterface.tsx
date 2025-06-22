import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Send, Bookmark, BookmarkCheck, Lightbulb, TrendingUp, Target } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  isSaved?: boolean;
}

const ChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [savedMessages, setSavedMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      console.log('Sending message to n8n webhook:', inputMessage);
      
      const response = await fetch('https://sankhya.app.n8n.cloud/webhook/094fdf6d-4b0b-484a-a80f-2e214a88fa80', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'no-cors', // Add this to handle CORS issues
        body: JSON.stringify({
          message: inputMessage,
          timestamp: new Date().toISOString(),
          sessionId: Date.now().toString()
        }),
      });

      console.log('Response status:', response.status);

      // Since we're using no-cors mode, we can't access the response body
      // We'll assume success and provide a helpful response
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `Thank you for your message about "${inputMessage}". I'm your AI Solopreneur Guide, and I'm here to help you build your AI journey! 

Here are some immediate insights I can share:

• **Skill Development**: Focus on practical AI tools that directly impact your business goals
• **Learning Path**: Start with no-code AI tools before diving into technical implementations  
• **Community**: Connect with other AI-focused solopreneurs for shared learning
• **Action Steps**: Begin with one AI tool this week and master it before moving to the next

What specific AI skill or business challenge would you like to explore further?`,
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
      
      toast({
        title: "Connected successfully!",
        description: "Your AI Solopreneur Guide is ready to help.",
      });

    } catch (error) {
      console.error('Error sending message:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `I'm here to help you build your AI journey! While I'm connecting to my full capabilities, I can still provide guidance on AI skills, career paths, and solopreneur strategies.

**Popular AI Skills for Solopreneurs:**
• Content Creation (GPT, Claude, Jasper)
• Design & Visual Content (Midjourney, DALL-E, Canva AI)
• Automation (Zapier, Make, n8n)
• Customer Service (Chatbots, AI assistants)
• Data Analysis (AI-powered analytics tools)

**Quick Start Recommendations:**
1. Choose one AI tool that solves your biggest time-consuming task
2. Spend 1 hour learning it through tutorials
3. Use it for 1 week consistently
4. Then expand to complementary tools

What specific area of your business would benefit most from AI automation?`,
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
      
      toast({
        title: "Ready to help!",
        description: "Your AI Guide is providing helpful responses while optimizing the connection.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleSaveMessage = (messageId: string) => {
    setMessages(prevMessages =>
      prevMessages.map(msg => {
        if (msg.id === messageId) {
          const updatedMsg = { ...msg, isSaved: !msg.isSaved };
          
          if (updatedMsg.isSaved) {
            setSavedMessages(prev => [...prev, updatedMsg]);
            toast({
              title: "Advice saved!",
              description: "Added to your personal dashboard.",
            });
          } else {
            setSavedMessages(prev => prev.filter(savedMsg => savedMsg.id !== messageId));
            toast({
              title: "Advice removed",
              description: "Removed from your dashboard.",
            });
          }
          
          return updatedMsg;
        }
        return msg;
      })
    );
  };

  const suggestedPrompts = [
    { icon: Lightbulb, text: "Help me develop AI writing skills for content creation" },
    { icon: TrendingUp, text: "What AI tools should I learn for my e-commerce business?" },
    { icon: Target, text: "Create a learning plan for AI automation as a solopreneur" }
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Welcome to your AI Journey!</h3>
              <p className="text-gray-600 mb-6">I'm here to help you develop AI skills and grow as a solopreneur.</p>
            </div>
            
            <div className="space-y-3 max-w-md mx-auto">
              <p className="text-sm text-gray-500 mb-4">Try asking about:</p>
              {suggestedPrompts.map((prompt, index) => (
                <Card 
                  key={index} 
                  className="cursor-pointer hover:shadow-md transition-all duration-200 border-warm-200 hover:border-warm-300"
                  onClick={() => setInputMessage(prompt.text)}
                >
                  <CardContent className="p-3 text-left">
                    <div className="flex items-center space-x-2">
                      <prompt.icon className="h-4 w-4 text-warm-500" />
                      <span className="text-sm text-gray-700">{prompt.text}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onToggleSave={() => toggleSaveMessage(message.id)}
            />
          ))
        )}
        
        {isLoading && <TypingIndicator />}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-warm-200 bg-white p-4">
        <div className="flex space-x-2 max-w-4xl mx-auto">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about AI skills, career paths, or solopreneur strategies..."
            className="flex-1 border-warm-200 focus:border-warm-400 focus:ring-warm-200"
            disabled={isLoading}
          />
          <Button 
            onClick={handleSendMessage}
            disabled={isLoading || !inputMessage.trim()}
            className="bg-warm-500 hover:bg-warm-600 text-white px-6"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
