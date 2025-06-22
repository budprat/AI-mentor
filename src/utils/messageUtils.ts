
import { Message } from '@/services/messageService';

export const validateAndPrepareConversationHistory = (messages: Message[], currentMessage: string) => {
  // Validate existing messages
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
    .filter(msg => msg !== null);

  // Add current message to history with validation
  const currentMessageContent = String(currentMessage).trim();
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

  return { conversationHistory, currentMessageContent };
};
