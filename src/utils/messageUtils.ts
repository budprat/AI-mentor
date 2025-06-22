
import { Message } from '@/services/messageService';

export const validateAndPrepareConversationHistory = (messages: Message[], currentMessage: string) => {
  console.log('=== MESSAGE VALIDATION START ===');
  console.log('Raw input messages:', messages);
  console.log('Current message input:', currentMessage);

  // Build conversation history with extremely strict validation
  const conversationHistory = [];

  // Process existing messages
  if (Array.isArray(messages)) {
    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      console.log(`Processing message ${i}:`, msg);
      
      // Skip if message object is invalid
      if (!msg || typeof msg !== 'object') {
        console.log(`Skipping invalid message object at index ${i}`);
        continue;
      }
      
      // Extract and validate content
      let content = null;
      if (msg.content !== null && msg.content !== undefined) {
        content = String(msg.content).trim();
      }
      
      // Skip if content is empty after all processing
      if (!content || content === '' || content === 'null' || content === 'undefined') {
        console.log(`Skipping message with invalid content at index ${i}:`, content);
        continue;
      }
      
      // Create history message
      const historyMessage = {
        role: msg.isUser ? 'user' : 'assistant',
        content: content
      };
      
      console.log(`Adding valid message to history:`, historyMessage);
      conversationHistory.push(historyMessage);
    }
  }

  // Process current message
  let currentMessageContent = '';
  if (currentMessage !== null && currentMessage !== undefined) {
    currentMessageContent = String(currentMessage).trim();
    
    if (currentMessageContent && currentMessageContent !== 'null' && currentMessageContent !== 'undefined') {
      const currentHistoryMessage = {
        role: 'user' as const,
        content: currentMessageContent
      };
      
      console.log('Adding current message to history:', currentHistoryMessage);
      conversationHistory.push(currentHistoryMessage);
    }
  }

  // Final validation - absolutely ensure no null/undefined content
  const validatedHistory = conversationHistory.filter((msg, index) => {
    const isValid = msg && 
                   typeof msg === 'object' && 
                   msg.content && 
                   typeof msg.content === 'string' && 
                   msg.content.trim().length > 0 &&
                   msg.content !== 'null' &&
                   msg.content !== 'undefined' &&
                   (msg.role === 'user' || msg.role === 'assistant');
    
    if (!isValid) {
      console.error(`FINAL VALIDATION FAILED for message at index ${index}:`, msg);
      return false;
    }
    
    console.log(`FINAL VALIDATION PASSED for message ${index}:`, {
      role: msg.role,
      contentType: typeof msg.content,
      contentLength: msg.content.length,
      contentPreview: msg.content.substring(0, 50) + (msg.content.length > 50 ? '...' : '')
    });
    
    return true;
  });

  console.log('=== FINAL CONVERSATION HISTORY ===');
  console.log('Total messages after validation:', validatedHistory.length);
  
  // Log each final message
  validatedHistory.forEach((msg, index) => {
    console.log(`Final message ${index}:`, {
      role: msg.role,
      content: `"${msg.content}"`,
      contentType: typeof msg.content,
      contentLength: msg.content.length
    });
  });
  
  console.log('=== MESSAGE VALIDATION END ===');

  return { 
    conversationHistory: validatedHistory, 
    currentMessageContent 
  };
};
