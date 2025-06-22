import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Send, Lightbulb, TrendingUp, Target, LogOut, History } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  isSaved?: boolean;
}

interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

interface ChatInterfaceProps {
  onSignOut: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onSignOut }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (user) {
      loadConversations();
    }
  }, [user]);

  const loadConversations = async () => {
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setConversations(data || []);
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
  };

  const createNewConversation = async () => {
    try {
      const { data, error } = await supabase
        .from('conversations')
        .insert({ user_id: user?.id, title: 'New Conversation' })
        .select()
        .single();

      if (error) throw error;
      
      setCurrentConversationId(data.id);
      setMessages([]);
      loadConversations();
      return data.id;
    } catch (error) {
      console.error('Error creating conversation:', error);
      toast({
        title: "Error",
        description: "Failed to create new conversation",
        variant: "destructive"
      });
      return null;
    }
  };

  const loadConversation = async (conversationId: string) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Filter out any messages with null or empty content and ensure content is always a string
      const loadedMessages: Message[] = data
        .filter(msg => {
          const hasValidContent = msg.content && 
            typeof msg.content === 'string' && 
            msg.content.trim().length > 0;
          
          if (!hasValidContent) {
            console.warn('Filtering out message with invalid content:', msg);
          }
          
          return hasValidContent;
        })
        .map(msg => ({
          id: msg.id,
          content: String(msg.content).trim(),
          isUser: msg.is_user,
          timestamp: new Date(msg.created_at),
          isSaved: msg.is_saved
        }));

      console.log('Loaded messages after filtering:', loadedMessages);
      setMessages(loadedMessages);
      setCurrentConversationId(conversationId);
      setShowHistory(false);
    } catch (error) {
      console.error('Error loading conversation:', error);
      toast({
        title: "Error",
        description: "Failed to load conversation",
        variant: "destructive"
      });
    }
  };

  const saveMessage = async (message: Message, conversationId: string) => {
    try {
      // Only save messages with valid content
      if (!message.content || typeof message.content !== 'string' || !message.content.trim()) {
        console.warn('Attempted to save message with invalid content, skipping...', message);
        return;
      }

      const trimmedContent = message.content.trim();
      console.log('Saving message with content:', trimmedContent);

      await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          content: trimmedContent,
          is_user: message.isUser,
          is_saved: message.isSaved || false
        });
    } catch (error) {
      console.error('Error saving message:', error);
    }
  };

  const updateConversationTitle = async (conversationId: string, firstMessage: string) => {
    try {
      const title = firstMessage.slice(0, 50) + (firstMessage.length > 50 ? '...' : '');
      await supabase
        .from('conversations')
        .update({ 
          title,
          updated_at: new Date().toISOString()
        })
        .eq('id', conversationId);
      
      loadConversations();
    } catch (error) {
      console.error('Error updating conversation title:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    let conversationId = currentConversationId;
    
    // Create new conversation if none exists
    if (!conversationId) {
      conversationId = await createNewConversation();
      if (!conversationId) return;
    }

    const trimmedMessage = inputMessage.trim();
    const userMessage: Message = {
      id: Date.now().toString(),
      content: trimmedMessage,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Save user message
    await saveMessage(userMessage, conversationId);
    
    // Update conversation title with first message
    if (messages.length === 0) {
      await updateConversationTitle(conversationId, trimmedMessage);
    }

    setInputMessage('');
    setIsLoading(true);

    try {
      console.log('Sending message to n8n webhook:', trimmedMessage);
      
      // Prepare conversation history for context with STRICT validation
      const validMessages = messages.filter(msg => {
        const isValid = msg.content && 
          typeof msg.content === 'string' && 
          msg.content.trim().length > 0 &&
          msg.content !== null &&
          msg.content !== undefined;
        
        if (!isValid) {
          console.warn('Filtering out invalid message from history:', msg);
        }
        
        return isValid;
      });

      console.log('Valid messages for history:', validMessages);

      // Build conversation history with additional validation
      const conversationHistory = validMessages
        .map(msg => {
          const content = String(msg.content).trim();
          if (!content || content === 'null' || content === 'undefined') {
            console.warn('Skipping message with invalid content:', msg);
            return null;
          }
          return {
            role: msg.isUser ? 'user' : 'assistant',
            content: content
          };
        })
        .filter(msg => msg !== null); // Remove any null entries

      // Add current message to history with validation
      const currentMessageContent = String(trimmedMessage).trim();
      if (currentMessageContent && currentMessageContent !== 'null' && currentMessageContent !== 'undefined') {
        conversationHistory.push({
          role: 'user',
          content: currentMessageContent
        });
      }

      console.log('Final conversation history being sent:', conversationHistory);
      
      // Final validation - ensure ALL messages have valid content
      const hasInvalidContent = conversationHistory.some(msg => 
        !msg.content || 
        typeof msg.content !== 'string' || 
        msg.content.trim().length === 0 ||
        msg.content === 'null' ||
        msg.content === 'undefined'
      );

      if (hasInvalidContent) {
        console.error('Invalid content detected in conversation history:', conversationHistory);
        throw new Error('Invalid content in conversation history - aborting request');
      }

      // Additional safety check - log each message content
      conversationHistory.forEach((msg, index) => {
        console.log(`Message ${index} content:`, JSON.stringify(msg.content), 'type:', typeof msg.content);
      });

      const response = await fetch('https://sankhya.app.n8n.cloud/webhook/094fdf6d-4b0b-484a-a80f-2e214a88fa80', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          message: currentMessageContent,
          conversationHistory: conversationHistory,
          timestamp: new Date().toISOString(),
          sessionId: conversationId,
          origin: window.location.origin
        }),
      });

      console.log('Response received:', response);

      let aiResponse = '';
      
      if (response.ok) {
        // First, get the response as text to avoid stream consumption issues
        const responseText = await response.text();
        console.log('Response text:', responseText);
        
        try {
          // Try to parse the text as JSON
          const data = JSON.parse(responseText);
          console.log('Parsed response data:', data);
          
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
          console.warn('Could not parse JSON response, using text directly:', parseError);
          // If JSON parsing fails, use the text response directly
          aiResponse = responseText;
        }
      }

      if (aiResponse && typeof aiResponse === 'string' && aiResponse.trim()) {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: aiResponse.trim(),
          isUser: false,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, aiMessage]);
        
        // Save AI message
        await saveMessage(aiMessage, conversationId);
        
        // Update conversation timestamp
        await supabase
          .from('conversations')
          .update({ updated_at: new Date().toISOString() })
          .eq('id', conversationId);

        toast({
          title: "Response received!",
          description: "Your AI Solopreneur Guide has responded.",
        });
      } else {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: "I didn't receive a proper response from the server. Please try again.",
          isUser: false,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, errorMessage]);
        await saveMessage(errorMessage, conversationId);
        
        toast({
          title: "No response",
          description: "The server didn't return a valid response.",
          variant: "destructive"
        });
      }

    } catch (error) {
      console.error('Network error details:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `Connection error occurred: ${error.message}. Please check your internet connection and try again.`,
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
      await saveMessage(errorMessage, conversationId);
      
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

  const toggleSaveMessage = async (messageId: string) => {
    setMessages(prevMessages =>
      prevMessages.map(msg => {
        if (msg.id === messageId) {
          const updatedMsg = { ...msg, isSaved: !msg.isSaved };
          
          // Update in database
          if (currentConversationId) {
            supabase
              .from('messages')
              .update({ is_saved: updatedMsg.isSaved })
              .eq('id', messageId)
              .then(() => {
                toast({
                title: updatedMsg.isSaved ? "Advice saved!" : "Advice removed",
                description: updatedMsg.isSaved ? "Added to your personal dashboard." : "Removed from your dashboard.",
                });
              });
          }
          
          return updatedMsg;
        }
        return msg;
      })
    );
  };

  const startNewConversation = () => {
    setCurrentConversationId(null);
    setMessages([]);
    setShowHistory(false);
  };

  const suggestedPrompts = [
    { icon: Lightbulb, text: "Help me develop AI writing skills for content creation" },
    { icon: TrendingUp, text: "What AI tools should I learn for my e-commerce business?" },
    { icon: Target, text: "Create a learning plan for AI automation as a solopreneur" }
  ];

  if (showHistory) {
    return (
      <div className="flex flex-col h-full">
        <div className="border-b border-warm-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Chat History</h2>
            <div className="flex space-x-2">
              <Button 
                variant="outline"
                onClick={() => setShowHistory(false)}
                className="border-warm-300 text-warm-700 hover:bg-warm-50"
              >
                Back to Chat
              </Button>
              <Button 
                variant="outline"
                onClick={onSignOut}
                className="border-warm-300 text-warm-700 hover:bg-warm-50"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-3 max-w-2xl mx-auto">
            <Button
              onClick={startNewConversation}
              className="w-full bg-gradient-to-r from-warm-500 to-peach-500 hover:from-warm-600 hover:to-peach-600 text-white p-4 mb-6"
            >
              Start New Conversation
            </Button>
            
            {conversations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No conversations yet. Start your first chat!
              </div>
            ) : (
              conversations.map((conversation) => (
                <Card 
                  key={conversation.id}
                  className="cursor-pointer hover:shadow-md transition-all duration-200 border-warm-200 hover:border-warm-300"
                  onClick={() => loadConversation(conversation.id)}
                >
                  <CardContent className="p-4">
                    <h3 className="font-medium text-gray-900 mb-1">{conversation.title}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(conversation.updated_at).toLocaleDateString()} at{' '}
                      {new Date(conversation.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-warm-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {currentConversationId ? 'Chat Session' : 'New Conversation'}
            </h2>
            {user && (
              <p className="text-sm text-gray-600">Signed in as {user.email}</p>
            )}
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="outline"
              onClick={() => setShowHistory(true)}
              className="border-warm-300 text-warm-700 hover:bg-warm-50"
            >
              <History className="h-4 w-4 mr-2" />
              History
            </Button>
            <Button 
              variant="outline"
              onClick={startNewConversation}
              className="border-warm-300 text-warm-700 hover:bg-warm-50"
            >
              New Chat
            </Button>
            <Button 
              variant="outline"
              onClick={onSignOut}
              className="border-warm-300 text-warm-700 hover:bg-warm-50"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>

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
