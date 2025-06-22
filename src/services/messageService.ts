
import { supabase } from '@/integrations/supabase/client';

export interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  isSaved?: boolean;
}

export const messageService = {
  async loadMessages(conversationId: string): Promise<Message[]> {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;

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
      return loadedMessages;
    } catch (error) {
      console.error('Error loading messages:', error);
      return [];
    }
  },

  async saveMessage(message: Message, conversationId: string): Promise<void> {
    try {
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
  },

  async toggleSaveMessage(messageId: string, isSaved: boolean): Promise<void> {
    try {
      await supabase
        .from('messages')
        .update({ is_saved: isSaved })
        .eq('id', messageId);
    } catch (error) {
      console.error('Error toggling save message:', error);
    }
  }
};
