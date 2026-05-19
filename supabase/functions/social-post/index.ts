import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const META_APP_ID = Deno.env.get('META_APP_ID')
const META_APP_SECRET = Deno.env.get('META_APP_SECRET')
const X_API_KEY = Deno.env.get('X_API_KEY')
const X_API_SECRET = Deno.env.get('X_API_SECRET')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      }
    })
  }

  try {
    const { platform, content, accessToken } = await req.json()

    if (!platform || !content) {
      return new Response(
        JSON.stringify({ error: 'platform and content are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    let result

    switch (platform.toLowerCase()) {
      case 'facebook':
        result = await postToFacebook(accessToken, content)
        break
      case 'instagram':
        result = await postToInstagram(accessToken, content)
        break
      case 'x':
      case 'twitter':
        result = await postToX(content)
        break
      case 'youtube':
        result = await postToYouTube(accessToken, content)
        break
      default:
        return new Response(
          JSON.stringify({ error: `Unsupported platform: ${platform}` }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        )
    }

    return new Response(
      JSON.stringify({ success: true, data: result }),
      { 
        status: 200, 
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        } 
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})

async function postToFacebook(accessToken: string, content: { image: string; caption: string }) {
  const pageId = 'me'
  
  const photoRes = await fetch(`https://graph.facebook.com/v18.0/${pageId}/photos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: content.image,
      message: content.caption,
      access_token: accessToken
    })
  })

  if (!photoRes.ok) {
    const error = await photoRes.json()
    throw new Error(`Facebook API error: ${error.error?.message}`)
  }

  const data = await photoRes.json()
  return { postId: data.id, platform: 'facebook' }
}

async function postToInstagram(accessToken: string, content: { image: string; caption: string }) {
  const igUserId = 'me'
  
  const containerRes = await fetch(`https://graph.facebook.com/v18.0/${igUserId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image_url: content.image,
      caption: content.caption,
      access_token: accessToken
    })
  })

  if (!containerRes.ok) {
    const error = await containerRes.json()
    throw new Error(`Instagram API error: ${error.error?.message}`)
  }

  const containerData = await containerRes.json()
  const creationId = containerData.id

  await new Promise(resolve => setTimeout(resolve, 5000))

  const publishRes = await fetch(`https://graph.facebook.com/v18.0/${igUserId}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creation_id: creationId,
      access_token: accessToken
    })
  })

  if (!publishRes.ok) {
    const error = await publishRes.json()
    throw new Error(`Instagram publish error: ${error.error?.message}`)
  }

  const publishData = await publishRes.json()
  return { postId: publishData.id, platform: 'instagram' }
}

async function postToX(content: { image: string; caption: string }) {
  if (!X_API_KEY || !X_API_SECRET) {
    throw new Error('X API credentials not configured')
  }
  
  throw new Error('X posting requires OAuth 1.0a flow - implement with proper backend OAuth handling')
}

async function postToYouTube(accessToken: string, content: { image: string; caption: string }) {
  throw new Error('YouTube posting requires YouTube Data API v3 with video upload - not supported for image-only posts')
}
