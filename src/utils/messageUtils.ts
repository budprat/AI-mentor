
import { Message } from '@/services/messageService';

export const validateAndPrepareConversationHistory = (messages: Message[], currentMessage: string) => {
  console.log('=== MESSAGE VALIDATION START ===');
  console.log('Raw input messages:', messages);
  console.log('Current message input:', currentMessage);

  // Build conversation history with zero tolerance for null content
  const conversationHistory = [];

  // Process existing messages with ultra-strict validation
  if (Array.isArray(messages)) {
    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      console.log(`Processing message ${i}:`, msg);
      
      // Skip if message object is invalid
      if (!msg || typeof msg !== 'object') {
        console.log(`Skipping invalid message object at index ${i}`);
        continue;
      }
      
      // Extract content with multiple safety checks
      let content = null;
      
      // Check if content exists and is not null/undefined
      if (msg.content !== null && msg.content !== undefined) {
        // Convert to string and trim
        const stringContent = String(msg.content);
        const trimmedContent = stringContent.trim();
        
        // Only accept if it's a valid non-empty string
        if (trimmedContent && 
            trimmedContent.length > 0 && 
            trimmedContent !== 'null' && 
            trimmedContent !== 'undefined' &&
            trimmedContent !== 'NaN' &&
            trimmedContent !== '[object Object]') {
          content = trimmedContent;
        }
      }
      
      // Skip if content is still invalid after all processing
      if (!content) {
        console.log(`Skipping message with invalid content at index ${i}:`, {
          originalContent: msg.content,
          processedContent: content,
          contentType: typeof msg.content
        });
        continue;
      }
      
      // Triple-check content is valid before adding
      if (typeof content === 'string' && content.length > 0) {
        const historyMessage = {
          role: msg.isUser ? 'user' : 'assistant',
          content: content
        };
        
        console.log(`Adding validated message to history:`, historyMessage);
        conversationHistory.push(historyMessage);
      } else {
        console.error(`Final content validation failed for message ${i}:`, content);
      }
    }
  }

  // Process current message with same strict validation
  let currentMessageContent = '';
  if (currentMessage !== null && currentMessage !== undefined) {
    const stringMessage = String(currentMessage);
    const trimmedMessage = stringMessage.trim();
    
    if (trimmedMessage && 
        trimmedMessage.length > 0 && 
        trimmedMessage !== 'null' && 
        trimmedMessage !== 'undefined' &&
        trimmedMessage !== 'NaN' &&
        trimmedMessage !== '[object Object]') {
      currentMessageContent = trimmedMessage;
      
      const currentHistoryMessage = {
        role: 'user' as const,
        content: currentMessageContent
      };
      
      console.log('Adding current message to history:', currentHistoryMessage);
      conversationHistory.push(currentHistoryMessage);
    }
  }

  // Final ultra-strict validation - reject any message with null/undefined content
  const ultraValidatedHistory = conversationHistory.filter((msg, index) => {
    // Check every possible way content could be invalid
    const isValidMessage = msg && 
                          typeof msg === 'object' && 
                          msg.content !== null &&
                          msg.content !== undefined &&
                          typeof msg.content === 'string' && 
                          msg.content.trim().length > 0 &&
                          msg.content !== 'null' &&
                          msg.content !== 'undefined' &&
                          msg.content !== 'NaN' &&
                          msg.content !== '[object Object]' &&
                          (msg.role === 'user' || msg.role === 'assistant');
    
    if (!isValidMessage) {
      console.error(`ULTRA VALIDATION FAILED for message at index ${index}:`, {
        message: msg,
        contentValue: msg?.content,
        contentType: typeof msg?.content,
        contentIsNull: msg?.content === null,
        contentIsUndefined: msg?.content === undefined,
        roleValid: msg?.role === 'user' || msg?.role === 'assistant'
      });
      return false;
    }
    
    console.log(`ULTRA VALIDATION PASSED for message ${index}:`, {
      role: msg.role,
      contentType: typeof msg.content,
      contentLength: msg.content.length,
      contentPreview: msg.content.substring(0, 50) + (msg.content.length > 50 ? '...' : ''),
      contentValue: JSON.stringify(msg.content)
    });
    
    return true;
  });

  // Additional safety check - ensure we have no null content in final array
  for (let i = 0; i < ultraValidatedHistory.length; i++) {
    const msg = ultraValidatedHistory[i];
    if (!msg.content || msg.content === null || msg.content === undefined || typeof msg.content !== 'string') {
      console.error(`CRITICAL ERROR: Found null/invalid content in final array at index ${i}:`, msg);
      throw new Error(`Invalid message content found at index ${i}: ${JSON.stringify(msg)}`);
    }
  }

  console.log('=== FINAL CONVERSATION HISTORY ===');
  console.log('Total messages after ultra validation:', ultraValidatedHistory.length);
  
  // Log each final message with full details
  ultraValidatedHistory.forEach((msg, index) => {
    console.log(`Final message ${index}:`, {
      role: msg.role,
      content: JSON.stringify(msg.content), // Use JSON.stringify to see exact value
      contentType: typeof msg.content,
      contentLength: msg.content.length,
      isNull: msg.content === null,
      isUndefined: msg.content === undefined
    });
  });
  
  console.log('=== MESSAGE VALIDATION END ===');

  return { 
    conversationHistory: ultraValidatedHistory, 
    currentMessageContent 
  };
};
