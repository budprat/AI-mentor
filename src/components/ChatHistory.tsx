
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LogOut } from 'lucide-react';
import { Conversation } from '@/services/conversationService';

interface ChatHistoryProps {
  conversations: Conversation[];
  onBackToChat: () => void;
  onSignOut: () => void;
  onStartNewConversation: () => void;
  onLoadConversation: (conversationId: string) => void;
}

const ChatHistory: React.FC<ChatHistoryProps> = ({
  conversations,
  onBackToChat,
  onSignOut,
  onStartNewConversation,
  onLoadConversation
}) => {
  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-warm-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Chat History</h2>
          <div className="flex space-x-2">
            <Button 
              variant="outline"
              onClick={onBackToChat}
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
            onClick={onStartNewConversation}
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
                onClick={() => onLoadConversation(conversation.id)}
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
};

export default ChatHistory;
