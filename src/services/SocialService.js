import { supabase } from '../lib/supabase';

class SocialService {
  constructor() {
    this.metaAppId = import.meta.env.VITE_META_APP_ID;
    this.isConnected = {};
  }

  async login(platformId) {
    if (!this.metaAppId && (platformId === 'facebook' || platformId === 'instagram')) {
      return this._mockLogin(platformId);
    }

    switch (platformId) {
      case 'facebook':
      case 'instagram':
        return this._loginMeta(platformId);
      case 'x':
      case 'twitter':
        return this._loginX();
      default:
        return this._mockLogin(platformId);
    }
  }

  async _loginMeta(platformId) {
    return new Promise((resolve, reject) => {
      if (!window.FB) {
        this._loadMetaSDK(() => {
          this._doMetaLogin(platformId, resolve, reject);
        });
      } else {
        this._doMetaLogin(platformId, resolve, reject);
      }
    });
  }

  _loadMetaSDK(callback) {
    window.fbAsyncInit = () => {
      window.FB.init({
        appId: this.metaAppId,
        cookie: true,
        xfbml: true,
        version: 'v18.0'
      });
      callback();
    };

    const script = document.createElement('script');
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.id = 'facebook-jssdk';
    document.head.appendChild(script);
  }

  _doMetaLogin(platformId, resolve, reject) {
    window.FB.login((response) => {
      if (response.authResponse) {
        this.isConnected[platformId] = true;
        resolve({
          success: true,
          accessToken: response.authResponse.accessToken,
          userId: response.authResponse.userID
        });
      } else {
        reject('User cancelled login or did not fully authorize.');
      }
    }, { 
      scope: 'public_profile,email,instagram_basic,instagram_content_publish,pages_show_list,pages_read_engagement' 
    });
  }

  async _loginX() {
    console.log('Initiating X OAuth Flow...');
    return this._mockLogin('x');
  }

  async _mockLogin(platformId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          mock: true,
          platform: platformId,
          timestamp: new Date().toISOString()
        });
      }, 1000);
    });
  }

  async post(platformId, content) {
    const functionUrl = import.meta.env.VITE_SUPABASE_FUNCTION_URL 
      ? `${import.meta.env.VITE_SUPABASE_FUNCTION_URL}/social-post`
      : `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/social-post`;

    const { data: { session } } = await supabase.auth.getSession();

    if (!this.metaAppId && (platformId === 'facebook' || platformId === 'instagram')) {
      return this._mockPost(platformId);
    }

    try {
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token || ''}`,
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || ''
        },
        body: JSON.stringify({
          platform: platformId,
          content: content,
          accessToken: this._getStoredToken(platformId)
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Posting failed: ${response.statusText}`);
      }

      const result = await response.json();
      return { success: true, data: result.data };
    } catch (error) {
      console.error('Social posting error:', error);
      throw error;
    }
  }

  _getStoredToken(platformId) {
    return localStorage.getItem(`social_token_${platformId}`) || '';
  }

  _mockPost() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          mock: true,
          postId: `mock_${Math.random().toString(36).substr(2, 9)}`,
          url: `https://${platformId}.com/p/mock`
        });
      }, 1500);
    });
  }
}

export const socialService = new SocialService();
