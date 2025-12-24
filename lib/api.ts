import { init } from "next/dist/compiled/webpack/webpack";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

// Utility function to ensure proper capitalization of labels
export function capitalizeLabel(text: string): string {
  return text
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

// Utility function to process all language strings for proper capitalization
export function processLanguageStrings(strings: LanguageStrings): LanguageStrings {
  const processed = { ...strings };
  
  // Process labels that should be title case
  const labelFields = [
    'pageTitle', 'pageSubtitle', 'questionLabel', 'uploadLabel',
    'withContextModelLabel', 'withoutContextModelLabel', 'submitButton',
    'submitButtonLoading', 'withContextHeader', 'withoutContextHeader',
    'vectorStoreStatsTitle', 'initialSizeLabel', 'currentSizeLabel',
    'addedLabel', 'increaseLabel'
  ] as const;
  
  labelFields.forEach(field => {
    if (processed[field]) {
      // Skip emoji and special characters at the beginning
      const text = processed[field];
      const emojiMatch = text.match(/^([^a-zA-Z]*)(.*)/); 
      if (emojiMatch) {
        const [, prefix, content] = emojiMatch;
        processed[field] = prefix + capitalizeLabel(content);
      } else {
        processed[field] = capitalizeLabel(text);
      }
    }
  });
  
  return processed;
}

export interface ApiResponse {
  model_1_res: string;
  model_2_res: string;
}

export interface ComparisonResponse {
  withContext: string;
  withoutContext: string;
}

export interface ModelSelection {
  withContextModel: string;
  withoutContextModel: string;
}

export interface LanguageStrings {
  // Page headers
  pageTitle: string;
  pageSubtitle: string;
  
  // Form labels and placeholders
  questionLabel: string;
  questionPlaceholder: string;
  suggestedQuestionsLabel: string;
  
  // Upload section
  uploadLabel: string;
  uploadButton: string;
  uploadingText: string;
  
  // Model selection
  withContextModelLabel: string;
  withoutContextModelLabel: string;
  
  // Submit button
  submitButton: string;
  submitButtonLoading: string;
  
  // Response headers
  withContextHeader: string;
  withoutContextHeader: string;
  
  // Vector store stats
  vectorStoreStatsTitle: string;
  initialSizeLabel: string;
  currentSizeLabel: string;
  addedLabel: string;
  increaseLabel: string;
  
  // Status messages
  uploadSuccessMessage: string;
  uploadErrorPrefix: string;
  
  // File validation
  fileTooLargeError: string;
  invalidFileTypeError: string;
}

// Common Groq models based on what we saw in the API response
export const AVAILABLE_MODELS = [
  { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant' },
  { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B Versatile' },
] as const;

export async function askQuestion(
  question: string, 
  models?: ModelSelection,
  withContext: boolean = true
): Promise<ComparisonResponse> {
  try {
    const encodedQuestion = encodeURIComponent(question);
    let url = `${API_BASE_URL}/ask?q=${encodedQuestion}&with_context=${withContext}`;
    
    // Add model parameters if provided
    if (models) {
      url += `&model_1=${encodeURIComponent(models.withContextModel)}`;
      url += `&model_2=${encodeURIComponent(models.withoutContextModel)}`;
    }
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data: ApiResponse = await response.json();
    
    return {
      withContext: data.model_1_res,
      withoutContext: data.model_2_res,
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

export interface UploadResponse {
  updated_size: number;
  init_size: number;
}

// Default English language strings (fallback)
export const DEFAULT_LANGUAGE: LanguageStrings = {
  // Page headers
  pageTitle: 'Response Comparison Tool',
  pageSubtitle: 'Ask a question and compare two different responses',
  
  // Form labels and placeholders
  questionLabel: 'Your Question',
  questionPlaceholder: 'Enter your question here...',
  suggestedQuestionsLabel: '💡 Suggested Questions:',
  
  // Upload section
  uploadLabel: 'Upload Context File (.txt, max 1MB)',
  uploadButton: 'Upload',
  uploadingText: 'Uploading...',
  
  // Model selection
  withContextModelLabel: 'Model for With Context',
  withoutContextModelLabel: 'Model for Without Context',
  
  // Submit button
  submitButton: 'Get Responses',
  submitButtonLoading: 'Getting Responses...',
  
  // Response headers
  withContextHeader: 'With Context',
  withoutContextHeader: 'Without Context',
  
  // Vector store stats
  vectorStoreStatsTitle: '📊 Vector Store Stats',
  initialSizeLabel: 'Initial Size',
  currentSizeLabel: 'Current Size',
  addedLabel: 'Added',
  increaseLabel: 'Increase',
  
  // Status messages
  uploadSuccessMessage: 'File uploaded successfully! Added',
  uploadErrorPrefix: '❌',
  
  // File validation
  fileTooLargeError: 'File size must be less than 1MB',
  invalidFileTypeError: 'Only .txt files are allowed',
};

export async function fetchLanguageStrings(language: string = 'en'): Promise<LanguageStrings> {
  try {
    const response = await fetch(`${API_BASE_URL}/language?lang=${language}`);
    if (!response.ok) {
      console.warn('Failed to fetch language strings, using default');
      return processLanguageStrings(DEFAULT_LANGUAGE);
    }
    
    const data: LanguageStrings = await response.json();
    return processLanguageStrings(data);
  } catch (error) {
    console.error('Error fetching language strings:', error);
    return processLanguageStrings(DEFAULT_LANGUAGE);
  }
}

export async function uploadFile(file: File, strings: LanguageStrings): Promise<UploadResponse> {
  try {
    // Validate file type
    if (!file.name.toLowerCase().endsWith('.txt')) {
      throw new Error(strings.invalidFileTypeError);
    }
    
    // Validate file size (1MB = 1024 * 1024 bytes)
    const maxSize = 1024 * 1024; // 1MB
    if (file.size > maxSize) {
      throw new Error(strings.fileTooLargeError);
    }
    
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data: UploadResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error uploading file:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to upload file. Please try again.');
  }
}