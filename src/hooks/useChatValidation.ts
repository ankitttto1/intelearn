import { useState } from 'react';
import { useAuth } from './useAuth';

export const useChatValidation = () => {
  const { user } = useAuth();
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const validateMessage = (message: string): boolean => {
    const errors: string[] = [];

    // Check if user is authenticated
    if (!user) {
      errors.push('You must be signed in to send messages');
    }

    // Check message length
    if (!message || message.trim().length === 0) {
      errors.push('Message cannot be empty');
    }

    if (message.length > 2000) {
      errors.push('Message is too long (max 2000 characters)');
    }

    // Check for potentially harmful content (basic check)
    const harmfulPatterns = [
      /script\s*>/i,
      /javascript:/i,
      /on\w+\s*=/i
    ];

    if (harmfulPatterns.some(pattern => pattern.test(message))) {
      errors.push('Message contains potentially harmful content');
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const validateGroupName = (name: string): boolean => {
    const errors: string[] = [];

    if (!name || name.trim().length === 0) {
      errors.push('Group name cannot be empty');
    }

    if (name.length > 100) {
      errors.push('Group name is too long (max 100 characters)');
    }

    if (name.trim().length < 3) {
      errors.push('Group name must be at least 3 characters');
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const validateChatSession = (topicId?: string, subjectId?: string): boolean => {
    const errors: string[] = [];

    if (!user) {
      errors.push('You must be signed in to start a chat session');
    }

    // For topic chats, validate topic ID format
    if (topicId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(topicId)) {
      errors.push('Invalid topic ID format');
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const clearErrors = () => {
    setValidationErrors([]);
  };

  return {
    validationErrors,
    validateMessage,
    validateGroupName,
    validateChatSession,
    clearErrors,
    isValid: validationErrors.length === 0
  };
};