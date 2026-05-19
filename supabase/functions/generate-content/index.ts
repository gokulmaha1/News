import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      }
    })
  }

  if (!OPENROUTER_API_KEY) {
    return new Response(
      JSON.stringify({ error: 'OpenRouter API key not configured' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }

  try {
    const { rawText } = await req.json()

    if (!rawText || !rawText.trim()) {
      return new Response(
        JSON.stringify({ error: 'rawText is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const prompt = `
You are a professional Tamil news editor. 
Analyze the following raw news content or URL and extract information into a structured JSON format.

CRITICAL RULES:
1. The output MUST be valid JSON.
2. All text (title, subtitle, description, bullets) MUST be in TAMIL.
3. The title should be short and punchy (max 8 words).
4. Subtitle should provide context (max 12 words).
5. Generate exactly 4 bullet points summarizing the key facts.
6. "source" should be the news agency or source name.

FORMAT:
{
  "title": "Tamil Headline",
  "subtitle": "Tamil Subheading",
  "description": "Short Tamil summary",
  "bullets": ["Point 1", "Point 2", "Point 3", "Point 4"],
  "source": "Source Name"
}

CONTENT TO ANALYZE:
${rawText}
`

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'user', content: prompt }]
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      return new Response(
        JSON.stringify({ error: errorData.error?.message || response.statusText }),
        { status: response.status, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const data = await response.json()
    const text = data.choices[0].message.content
    
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return new Response(
        JSON.stringify({ data: parsed }),
        { 
          status: 200, 
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          } 
        }
      )
    }
    
    return new Response(
      JSON.stringify({ error: 'Could not parse AI response into valid news format' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})
