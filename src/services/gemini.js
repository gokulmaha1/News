import { supabase } from '../lib/supabase';

export const generateNewsContent = async (rawText) => {
  if (!rawText || !rawText.trim()) {
    throw new Error('Please provide news content or a URL to analyze.');
  }

  const functionUrl = import.meta.env.VITE_SUPABASE_FUNCTION_URL 
    ? `${import.meta.env.VITE_SUPABASE_FUNCTION_URL}/generate-content`
    : `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-content`;

  const { data: { session } } = await supabase.auth.getSession();

  try {
    const response = await fetch(functionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session?.access_token || ''}`,
        'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || ''
      },
      body: JSON.stringify({ rawText })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `AI service error: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      throw new Error('Unable to connect to AI service. Please check your internet connection.');
    }
    throw error;
  }
};
