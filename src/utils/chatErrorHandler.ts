import { toast } from 'sonner';

export interface ChatError {
  type: 'network' | 'auth' | 'validation' | 'rate_limit' | 'unknown';
  message: string;
  code?: string;
  retryable: boolean;
}

export function handleChatError(error: any): ChatError {
  console.error('Chat error:', error);

  // Network errors
  if (error.message?.includes('fetch') || error.code === 'NETWORK_ERROR') {
    return {
      type: 'network',
      message: 'Connection issue. Please check your internet and try again.',
      retryable: true
    };
  }

  // Authentication errors
  if (error.message?.includes('auth') || error.code === 'PGRST301') {
    return {
      type: 'auth',
      message: 'Authentication required. Please sign in to continue.',
      retryable: false
    };
  }

  // Rate limiting
  if (error.message?.includes('429') || error.message?.includes('limit')) {
    return {
      type: 'rate_limit',
      message: 'Too many requests. Please wait a moment and try again.',
      retryable: true
    };
  }

  // Validation errors
  if (error.message?.includes('validation') || error.code?.startsWith('PGRST')) {
    return {
      type: 'validation',
      message: 'Invalid request. Please try again.',
      retryable: true
    };
  }

  // Default unknown error
  return {
    type: 'unknown',
    message: error.message || 'Something went wrong. Please try again.',
    retryable: true
  };
}

export function showChatErrorToast(error: ChatError) {
  const errorConfig = {
    network: { 
      title: 'Connection Error', 
      description: error.message,
      variant: 'destructive' as const
    },
    auth: { 
      title: 'Authentication Error', 
      description: error.message,
      variant: 'destructive' as const
    },
    rate_limit: { 
      title: 'Rate Limited', 
      description: error.message,
      variant: 'destructive' as const
    },
    validation: { 
      title: 'Invalid Request', 
      description: error.message,
      variant: 'destructive' as const
    },
    unknown: { 
      title: 'Error', 
      description: error.message,
      variant: 'destructive' as const
    }
  };

  const config = errorConfig[error.type];
  toast.error(config.description);
}

export async function retryWithBackoff<T>(
  fn: () => Promise<T>, 
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: any;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const chatError = handleChatError(error);
      
      // Don't retry non-retryable errors
      if (!chatError.retryable || attempt === maxRetries) {
        throw error;
      }
      
      // Exponential backoff
      const delay = baseDelay * Math.pow(2, attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError;
}