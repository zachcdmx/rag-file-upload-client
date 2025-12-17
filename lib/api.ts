const API_BASE_URL = 'http://localhost:3002';

export interface ApiResponse {
  with_context: {
    kwargs: {
      content: string;
    };
  };
  without_context: {
    kwargs: {
      content: string;
    };
  };
}

export interface ComparisonResponse {
  withContext: string;
  withoutContext: string;
}

export interface ModelSelection {
  withContextModel: string;
  withoutContextModel: string;
}

// Common Groq models based on what we saw in the API response
export const AVAILABLE_MODELS = [
  { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant' },
  { id: 'llama-3.1-70b-versatile', name: 'Llama 3.1 70B Versatile' },
  { id: 'llama-3.2-1b-preview', name: 'Llama 3.2 1B Preview' },
  { id: 'llama-3.2-3b-preview', name: 'Llama 3.2 3B Preview' },
  { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
  { id: 'gemma-7b-it', name: 'Gemma 7B IT' },
  { id: 'openai/gpt-oss-120b', name: 'GPT-OSS 120B' },
] as const;

export async function askQuestion(
  question: string, 
  models?: ModelSelection
): Promise<ComparisonResponse> {
  try {
    const encodedQuestion = encodeURIComponent(question);
    let url = `${API_BASE_URL}/ask?q=${encodedQuestion}`;
    
    // Add model parameters if provided
    if (models) {
      url += `&with_context_model=${encodeURIComponent(models.withContextModel)}`;
      url += `&without_context_model=${encodeURIComponent(models.withoutContextModel)}`;
    }
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data: ApiResponse = await response.json();
    
    return {
      withContext: data.with_context.kwargs.content,
      withoutContext: data.without_context.kwargs.content,
    };
  } catch (error) {
    console.error('Error fetching question response:', error);
    throw new Error('Failed to fetch response. Please try again.');
  }
}


export async function fetchSuggestedQuestions(): Promise<string[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/suggest_questions`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data: { questions: string[] } = await response.json();
    return data.questions;
  } catch (error) {
    console.error('Error fetching suggested questions:', error);
    return [];
  }
}