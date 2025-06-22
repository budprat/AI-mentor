
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Lightbulb, TrendingUp, Target } from 'lucide-react';

interface ChatWelcomeProps {
  onSuggestedPromptClick: (prompt: string) => void;
}

const ChatWelcome: React.FC<ChatWelcomeProps> = ({ onSuggestedPromptClick }) => {
  const suggestedPrompts = [
    { icon: Lightbulb, text: "Help me develop AI writing skills for content creation" },
    { icon: TrendingUp, text: "What AI tools should I learn for my e-commerce business?" },
    { icon: Target, text: "Create a learning plan for AI automation as a solopreneur" }
  ];

  return (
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
            onClick={() => onSuggestedPromptClick(prompt.text)}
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
  );
};

export default ChatWelcome;
