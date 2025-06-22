
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bookmark, BookmarkCheck, User, Bot } from 'lucide-react';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  isSaved?: boolean;
}

interface MessageBubbleProps {
  message: Message;
  onToggleSave: () => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onToggleSave }) => {
  const [displayedContent, setDisplayedContent] = useState('');
  const [isTyping, setIsTyping] = useState(!message.isUser);

  useEffect(() => {
    if (message.isUser) {
      setDisplayedContent(message.content);
      setIsTyping(false);
      return;
    }

    // Typing animation for AI messages
    let currentIndex = 0;
    const typingInterval = setInterval(() => {
      if (currentIndex < message.content.length) {
        setDisplayedContent(message.content.slice(0, currentIndex + 1));
        currentIndex++;
      } else {
        setIsTyping(false);
        clearInterval(typingInterval);
      }
    }, 30);

    return () => clearInterval(typingInterval);
  }, [message.content, message.isUser]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (message.isUser) {
    return (
      <div className="flex justify-end animate-fade-in">
        <div className="max-w-[80%] md:max-w-[60%]">
          <Card className="bg-warm-500 text-white border-0 shadow-sm">
            <CardContent className="p-3">
              <div className="flex items-start space-x-2">
                <div className="flex-1">
                  <p className="text-sm leading-relaxed">{displayedContent}</p>
                </div>
                <User className="h-4 w-4 mt-1 opacity-80" />
              </div>
              <p className="text-xs opacity-75 mt-2">{formatTime(message.timestamp)}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start animate-fade-in">
      <div className="max-w-[80%] md:max-w-[70%]">
        <Card className="bg-white border-warm-200 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-gradient-to-br from-warm-400 to-peach-500 rounded-full flex items-center justify-center">
                  <Bot className="h-4 w-4 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <div className="prose prose-sm max-w-none">
                  <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                    {displayedContent}
                    {isTyping && <span className="animate-typing">|</span>}
                  </p>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <p className="text-xs text-gray-500">{formatTime(message.timestamp)}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onToggleSave}
                    className="h-8 px-2 text-gray-500 hover:text-warm-600"
                  >
                    {message.isSaved ? (
                      <BookmarkCheck className="h-4 w-4" />
                    ) : (
                      <Bookmark className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MessageBubble;
