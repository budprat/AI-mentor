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
      console.log('Webhook URL:', 'https://sankhya.app.n8n.cloud/webhook-test/094fdf6d-4b0b-484a-a80f-2e214a88fa80');
      
      const response = await fetch('https://sankhya.app.n8n.cloud/webhook-test/094fdf6d-4b0b-484a-a80f-2e214a88fa80', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          message: inputMessage,
          timestamp: new Date().toISOString(),
          sessionId: Date.now().toString(),
          origin: window.location.origin
        }),
      });

      console.log('Response received:', response);
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      let aiResponse = '';
      
      if (response.ok) {
        try {
          const data = await response.json();
          console.log('Parsed response data:', data);
          
          // Handle n8n response format: [{"output": "response"}] or {"response": "text"}
          if (Array.isArray(data) && data.length > 0 && data[0].output) {
            aiResponse = data[0].output;
          } else if (data.response) {
            aiResponse = data.response;
          } else if (data.message) {
            aiResponse = data.message;
          } else if (data.text) {
            aiResponse = data.text;
          } else if (data.reply) {
            aiResponse = data.reply;
          } else if (typeof data === 'string') {
            aiResponse = data;
          }
        } catch (parseError) {
          console.warn('Could not parse JSON response, trying text:', parseError);
          const textData = await response.text();
          console.log('Text response:', textData);
          aiResponse = textData;
        }
      }

      // Only create a message if we have a response
      if (aiResponse) {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: aiResponse,
          isUser: false,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, aiMessage]);
        
        toast({
          title: "Response received!",
          description: "Your AI Solopreneur Guide has responded.",
        });
      } else {
        // Show error if no response received
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: "I didn't receive a proper response from the server. Please try again.",
          isUser: false,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, errorMessage]);
        
        toast({
          title: "No response",
          description: "The server didn't return a valid response.",
          variant: "destructive"
        });
      }

    } catch (error) {
      console.error('Network error details:', error);
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `Connection error occurred: ${error.message}. Please check your internet connection and try again.`,
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
      
      toast({
        title: "Connection Error",
        description: "Unable to connect to the server. Please try again.",
        variant: "destructive"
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
