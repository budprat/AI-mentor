import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, History, LogOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import ChatHistory from './ChatHistory';
import ChatWelcome from './ChatWelcome';
import { conversationService, Conversation } from '@/services/conversationService';
import { messageService, Message } from '@/services/messageService';
import { useAiChat } from '@/hooks/useAiChat';

interface ChatInterfaceProps {
  onSignOut: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onSignOut }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const { sendMessageToAI, isLoading } = useAiChat();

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
    const data = await conversationService.loadConversations();
    setConversations(data);
  };

  const createNewConversation = async () => {
    if (!user?.id) return null;
    
    const conversationId = await conversationService.createNewConversation(user.id);
    if (conversationId) {
      setCurrentConversationId(conversationId);
      setMessages([]);
      loadConversations();
    } else {
      toast({
        title: "Error",
        description: "Failed to create new conversation",
        variant: "destructive"
      });
    }
    return conversationId;
  };

  const loadConversation = async (conversationId: string) => {
    const loadedMessages = await messageService.loadMessages(conversationId);
    setMessages(loadedMessages);
    setCurrentConversationId(conversationId);
    setShowHistory(false);
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    let conversationId = currentConversationId;
    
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
    await messageService.saveMessage(userMessage, conversationId);
    
    if (messages.length === 0) {
      await conversationService.updateConversationTitle(conversationId, trimmedMessage);
    }

    setInputMessage('');

    const aiResponseContent = await sendMessageToAI(messages, trimmedMessage, conversationId);
    
    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      content: aiResponseContent,
      isUser: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMessage]);
    await messageService.saveMessage(aiMessage, conversationId);
    await conversationService.updateConversationTimestamp(conversationId);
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
          
          if (currentConversationId) {
            messageService.toggleSaveMessage(messageId, updatedMsg.isSaved || false)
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

  if (showHistory) {
    return (
      <ChatHistory
        conversations={conversations}
        onBackToChat={() => setShowHistory(false)}
        onSignOut={onSignOut}
        onStartNewConversation={startNewConversation}
        onLoadConversation={loadConversation}
      />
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
          <ChatWelcome onSuggestedPromptClick={setInputMessage} />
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
