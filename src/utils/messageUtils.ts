
import { Message } from '@/services/messageService';

export const validateAndPrepareConversationHistory = (messages: Message[], currentMessage: string) => {
  console.log('Raw input messages:', messages);
  console.log('Current message input:', currentMessage);

  // Step 1: Aggressive filtering of existing messages
  const validMessages = messages.filter(msg => {
    // Multiple validation checks
    if (!msg || typeof msg !== 'object') {
      console.warn('Filtering out non-object message:', msg);
      return false;
    }
    
    // Check if content exists and is a valid string
    if (!msg.content || 
        typeof msg.content !== 'string' || 
        msg.content.trim().length === 0 ||
        msg.content === 'null' ||
        msg.content === 'undefined' ||
        msg.content === null ||
        msg.content === undefined) {
      console.warn('Filtering out message with invalid content:', {
        id: msg.id,
        content: msg.content,
        contentType: typeof msg.content,
        isUser: msg.isUser
      });
      return false;
    }
    
    return true;
  });

  console.log('Valid messages after filtering:', validMessages);

  // Step 2: Build conversation history with triple validation
  const conversationHistory = [];
  
  for (const msg of validMessages) {
    // Triple check the content before adding
    const rawContent = msg.content;
    
    if (!rawContent || typeof rawContent !== 'string') {
      console.warn('Skipping message with invalid raw content:', rawContent);
      continue;
    }
    
    const trimmedContent = String(rawContent).trim();
    
    if (!trimmedContent || 
        trimmedContent === '' || 
        trimmedContent === 'null' || 
        trimmedContent === 'undefined' ||
        trimmedContent.length === 0) {
      console.warn('Skipping message with invalid trimmed content:', trimmedContent);
      continue;
    }
    
    // Final validation before adding to array
    const historyMessage = {
      role: msg.isUser ? 'user' : 'assistant',
      content: trimmedContent
    };
    
    // Validate the constructed message
    if (!historyMessage.content || typeof historyMessage.content !== 'string' || historyMessage.content.trim().length === 0) {
      console.error('Constructed message is invalid, skipping:', historyMessage);
      continue;
    }
    
    conversationHistory.push(historyMessage);
    console.log('Added valid message to history:', historyMessage);
  }

  // Step 3: Validate and add current message
  let currentMessageContent = '';
  
  if (currentMessage && typeof currentMessage === 'string') {
    currentMessageContent = String(currentMessage).trim();
    
    if (currentMessageContent && 
        currentMessageContent !== 'null' && 
        currentMessageContent !== 'undefined' &&
        currentMessageContent.length > 0) {
      
      const currentHistoryMessage = {
        role: 'user',
        content: currentMessageContent
      };
      
      conversationHistory.push(currentHistoryMessage);
      console.log('Added current message to history:', currentHistoryMessage);
    } else {
      console.warn('Current message content is invalid:', currentMessageContent);
    }
  }

  console.log('Final conversation history before validation:', conversationHistory);

  // Step 4: Final comprehensive validation of the entire array
  const finalValidation = conversationHistory.every((msg, index) => {
    if (!msg || typeof msg !== 'object') {
      console.error(`Message at index ${index} is not an object:`, msg);
      return false;
    }
    
    if (!msg.content || typeof msg.content !== 'string' || msg.content.trim().length === 0) {
      console.error(`Message at index ${index} has invalid content:`, msg);
      return false;
    }
    
    if (!msg.role || (msg.role !== 'user' && msg.role !== 'assistant')) {
      console.error(`Message at index ${index} has invalid role:`, msg);
      return false;
    }
    
    return true;
  });

  if (!finalValidation) {
    console.error('Final validation failed for conversation history:', conversationHistory);
    throw new Error('Conversation history contains invalid messages - aborting to prevent API error');
  }

  // Step 5: Log each message individually for debugging
  conversationHistory.forEach((msg, index) => {
    console.log(`Final message ${index}:`, {
      role: msg.role,
      content: JSON.stringify(msg.content),
      contentType: typeof msg.content,
      contentLength: msg.content.length
    });
  });

  console.log('Successfully validated conversation history with', conversationHistory.length, 'messages');

  return { conversationHistory, currentMessageContent };
};
