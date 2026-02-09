// Chat API service for interacting with the backend chat endpoint
import apiClient from './api_client';

/**
 * Send a message to the chat endpoint
 * @param {string} userId - The user ID
 * @param {Object} messageData - The message data containing content and optional conversation_id
 * @returns {Promise<Object>} The response from the chat endpoint
 */
export const sendMessage = async (userId, messageData) => {
  try {
    const response = await apiClient.post(`/api/${userId}/chat`, messageData);
    return response.data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

/**
 * Get conversation history
 * @param {string} userId - The user ID
 * @param {string} conversationId - The conversation ID
 * @returns {Promise<Object>} The conversation history
 */
export const getConversationHistory = async (userId, conversationId) => {
  try {
    const response = await apiClient.get(`/api/${userId}/conversations/${conversationId}`);
    return response.data;
  } catch (error) {
    console.error('Error getting conversation history:', error);
    throw error;
  }
};