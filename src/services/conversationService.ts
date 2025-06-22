
import { supabase } from '@/integrations/supabase/client';

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export const conversationService = {
  async loadConversations(): Promise<Conversation[]> {
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error loading conversations:', error);
      return [];
    }
  },

  async createNewConversation(userId: string): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('conversations')
        .insert({ user_id: userId, title: 'New Conversation' })
        .select()
        .single();

      if (error) throw error;
      return data.id;
    } catch (error) {
      console.error('Error creating conversation:', error);
      return null;
    }
  },

  async updateConversationTitle(conversationId: string, firstMessage: string): Promise<void> {
    try {
      const title = firstMessage.slice(0, 50) + (firstMessage.length > 50 ? '...' : '');
      await supabase
        .from('conversations')
        .update({ 
          title,
          updated_at: new Date().toISOString()
        })
        .eq('id', conversationId);
    } catch (error) {
      console.error('Error updating conversation title:', error);
    }
  },

  async updateConversationTimestamp(conversationId: string): Promise<void> {
    try {
      await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', conversationId);
    } catch (error) {
      console.error('Error updating conversation timestamp:', error);
    }
  }
};
