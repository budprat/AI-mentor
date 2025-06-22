
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Message } from '@/services/messageService';
import { validateAndPrepareConversationHistory } from '@/utils/messageUtils';

export const useAiChat = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const sendMessageToAI = async (
    messages: Message[],
    inputMessage: string,
    conversationId: string
  ): Promise<string> => {
    setIsLoading(true);

    try {
      console.log('Sending message to n8n webhook:', inputMessage);
      
      const { conversationHistory, currentMessageContent } = 
        validateAndPrepareConversationHistory(messages, inputMessage);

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
        const responseText = await response.text();
        console.log('Response text:', responseText);
        
        try {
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
          aiResponse = responseText;
        }
      }

      if (aiResponse && typeof aiResponse === 'string' && aiResponse.trim()) {
        toast({
          title: "Response received!",
          description: "Your AI Solopreneur Guide has responded.",
        });
        return aiResponse.trim();
      } else {
        toast({
          title: "No response",
          description: "The server didn't return a valid response.",
          variant: "destructive"
        });
        return "I didn't receive a proper response from the server. Please try again.";
      }

    } catch (error) {
      console.error('Network error details:', error);
      
      toast({
        title: "Connection Error",
        description: "Unable to connect to the server. Please try again.",
        variant: "destructive"
      });
      
      return `Connection error occurred: ${error.message}. Please check your internet connection and try again.`;
    } finally {
      setIsLoading(false);
    }
  };

  return { sendMessageToAI, isLoading };
};
