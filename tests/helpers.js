/**
 * Playwright Test Helpers for Supabase Mocking
 */

export const MOCK_USERS = {
  standard: {
    id: 'standard-user-uuid',
    email: 'journalist@newzroom.in',
    raw_user_meta_data: { full_name: 'Kokulan News' }
  },
  pro: {
    id: 'pro-user-uuid',
    email: 'pro-journalist@newzroom.in',
    raw_user_meta_data: { full_name: 'Pro News' }
  },
  admin: {
    id: 'admin-user-uuid',
    email: 'admin@newzroom.in',
    raw_user_meta_data: { full_name: 'Admin User' }
  }
};

export const MOCK_PROFILES = {
  standard: {
    id: 'standard-user-uuid',
    full_name: 'Kokulan News',
    brand_name: 'Newzroom Tamil',
    brand_logo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    timezone: 'Asia/Kolkata',
    has_completed_wizard: true,
    subscription_tier: 'free',
    default_font: 'Noto Sans Tamil, sans-serif',
    is_admin: false,
    account_status: 'active',
    social_links: {}
  },
  pro: {
    id: 'pro-user-uuid',
    full_name: 'Pro News',
    brand_name: 'Newzroom Premium',
    brand_logo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    timezone: 'Asia/Kolkata',
    has_completed_wizard: true,
    subscription_tier: 'pro',
    default_font: 'Noto Sans Tamil, sans-serif',
    is_admin: false,
    account_status: 'active',
    social_links: { facebook: true, twitter: true }
  },
  admin: {
    id: 'admin-user-uuid',
    full_name: 'Admin User',
    brand_name: 'Newzroom HQ',
    brand_logo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    timezone: 'Asia/Kolkata',
    has_completed_wizard: true,
    subscription_tier: 'pro',
    default_font: 'Noto Sans Tamil, sans-serif',
    is_admin: true,
    account_status: 'active',
    social_links: {}
  },
  new: {
    id: 'standard-user-uuid',
    full_name: 'Kokulan News',
    brand_name: '',
    brand_logo: '',
    timezone: 'Asia/Kolkata',
    has_completed_wizard: false,
    subscription_tier: 'free',
    default_font: 'Noto Sans Tamil, sans-serif',
    is_admin: false,
    account_status: 'active',
    social_links: {}
  }
};

export const MOCK_CARDS = [
  {
    id: 'card-1',
    user_id: 'standard-user-uuid',
    title: 'வணக்கம் சென்னை: தற்போதைய முக்கிய செய்திகள்',
    template_id: 1,
    content: {
      title: 'வணக்கம் சென்னை',
      description: 'சென்னையில் பெய்து வரும் கனமழை காரணமாக பல்வேறு பகுதிகளில் போக்குவரத்து பாதிப்பு ஏற்பட்டுள்ளது.',
      category: 'மாநிலச் செய்தி',
      reporter: 'செய்திப் பிரிவு'
    },
    created_at: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 'card-2',
    user_id: 'standard-user-uuid',
    title: 'விளையாட்டு: இந்தியா அபார வெற்றி',
    template_id: 2,
    content: {
      title: 'இந்தியா அபார வெற்றி',
      description: 'உலகக்கோப்பை கிரிக்கெட் போட்டியில் ஆஸ்திரேலியாவை வீழ்த்தி இந்தியா அபார வெற்றி பெற்றது.',
      category: 'விளையாட்டு',
      reporter: 'விளையாட்டுப் பிரிவு'
    },
    created_at: new Date(Date.now() - 7200000).toISOString()
  }
];

export const MOCK_TEMPLATES = [
  {
    id: 'template-uuid-1',
    name: 'Tamil Classic Dark',
    config: {
      width: 1080,
      height: 1080,
      layers: [
        { id: 'bg', type: 'rect', fill: '#0a0a0a', width: 1080, height: 1080, left: 0, top: 0 },
        { id: 'title', type: 'text', text: 'தலைப்பு', fill: '#ffffff', fontSize: 48, left: 100, top: 200 }
      ]
    },
    preview_url: null,
    created_at: new Date().toISOString(),
    is_public: true
  }
];

export async function setupMockSupabase(page, config = {}) {
  const {
    currentUserType = 'standard', // 'standard', 'pro', 'admin', 'new', 'null'
    customProfile = null,
    customCards = null,
    customTemplates = null,
  } = config;

  const mockUser = currentUserType === 'null' ? null : MOCK_USERS[currentUserType] || MOCK_USERS.standard;
  const mockProfile = customProfile || (currentUserType === 'null' ? null : MOCK_PROFILES[currentUserType] || MOCK_PROFILES.standard);
  const mockCards = customCards || [...MOCK_CARDS];
  const mockTemplates = customTemplates || [...MOCK_TEMPLATES];

  // Set up local storage mock session so the app immediately starts as logged in
  if (mockUser) {
    await page.addInitScript((params) => {
      const sessionData = {
        currentSession: {
          access_token: 'mock-access-token',
          token_type: 'bearer',
          expires_in: 3600,
          refresh_token: 'mock-refresh-token',
          user: params.user,
          expires_at: Math.floor(Date.now() / 1000) + 3600
        },
        expiresAt: Math.floor(Date.now() / 1000) + 3600
      };
      // Mock both possible supabase storage keys
      window.localStorage.setItem('sb-ckfrplnwffcdqwwgaxvg-auth-token', JSON.stringify(sessionData.currentSession));
      window.localStorage.setItem('supabase.auth.token', JSON.stringify(sessionData));
    }, { user: mockUser });
  }

  // Intercept Auth endpoints
  await page.route('**/auth/v1/**', async (route) => {
    const url = route.request().url();
    const method = route.request().method();

    if (url.includes('/auth/v1/token?grant_type=password')) {
      const body = JSON.parse(route.request().postData() || '{}');
      if (body.email === 'error@example.com' || body.password === 'wrong') {
        return route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'invalid_grant', error_description: 'Invalid login credentials' }),
        });
      }
      const userType = body.email.includes('admin') ? 'admin' : body.email.includes('pro') ? 'pro' : 'standard';
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          access_token: 'mock-access-token',
          token_type: 'bearer',
          expires_in: 3600,
          refresh_token: 'mock-refresh-token',
          user: MOCK_USERS[userType],
        }),
      });
    }

    if (url.includes('/auth/v1/signup')) {
      const body = JSON.parse(route.request().postData() || '{}');
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'standard-user-uuid',
            email: body.email,
            raw_user_meta_data: {},
            created_at: new Date().toISOString(),
          },
          session: null,
        }),
      });
    }

    if (url.includes('/auth/v1/user')) {
      if (!mockUser) {
        return route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'unauthorized', message: 'Unauthorized' }),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockUser),
      });
    }

    if (url.includes('/auth/v1/logout') || url.includes('/auth/v1/signout')) {
      return route.fulfill({ status: 204, body: '' });
    }

    // Default session endpoint response
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        session: mockUser ? {
          access_token: 'mock-access-token',
          user: mockUser,
        } : null,
      }),
    });
  });

  // Intercept Database (REST API) endpoints
  await page.route('**/rest/v1/**', async (route) => {
    const url = route.request().url();
    const method = route.request().method();

    // Profiles endpoint
    if (url.includes('/rest/v1/profiles')) {
      if (method === 'GET') {
        const acceptHeader = route.request().headers()['accept'] || '';
        const isSingleObject = acceptHeader.includes('vnd.pgrst.object+json');
        const isSingleArray = url.includes('id=eq.') && !isSingleObject;

        if (isSingleObject) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockProfile),
          });
        }
        if (isSingleArray) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockProfile ? [mockProfile] : []),
          });
        }
        // Return full list for admin dashboard
        const allProfiles = [MOCK_PROFILES.standard, MOCK_PROFILES.pro, MOCK_PROFILES.admin];
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(allProfiles),
        });
      }
      
      if (method === 'POST' || method === 'PATCH' || method === 'PUT') {
        const body = JSON.parse(route.request().postData() || '{}');
        if (mockProfile) {
          Object.assign(mockProfile, body);
        }
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([mockProfile]),
        });
      }
    }

    // Cards endpoint
    if (url.includes('/rest/v1/cards')) {
      if (method === 'GET') {
        const acceptHeader = route.request().headers()['accept'] || '';
        const isSingleObject = acceptHeader.includes('vnd.pgrst.object+json');
        
        if (isSingleObject) {
          const idMatch = url.match(/id=eq\.([^&]+)/);
          const cardIdVal = idMatch ? idMatch[1] : null;
          const foundCard = cardIdVal ? mockCards.find(c => c.id === cardIdVal) : mockCards[0];
          
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(foundCard || mockCards[0]),
          });
        }
        
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockCards),
        });
      }
      if (method === 'DELETE') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        });
      }
      if (method === 'POST') {
        const body = JSON.parse(route.request().postData() || '{}');
        const newCard = {
          id: `card-${Math.random().toString(36).substr(2, 9)}`,
          user_id: mockUser?.id || 'standard-user-uuid',
          title: body.title || 'Untitled Card',
          content: body.content || {},
          template_id: body.template_id || 1,
          created_at: new Date().toISOString()
        };
        mockCards.push(newCard);
        
        const acceptHeader = route.request().headers()['accept'] || '';
        const isSingleObject = acceptHeader.includes('vnd.pgrst.object+json');
        
        return route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify(isSingleObject ? newCard : [newCard]),
        });
      }
    }

    // Dynamic Templates endpoint
    if (url.includes('/rest/v1/dynamic_templates')) {
      if (method === 'GET') {
        const acceptHeader = route.request().headers()['accept'] || '';
        const isSingleObject = acceptHeader.includes('vnd.pgrst.object+json');
        
        if (isSingleObject) {
          const idMatch = url.match(/id=eq\.([^&]+)/);
          const templateIdVal = idMatch ? idMatch[1] : null;
          const foundTemplate = templateIdVal ? mockTemplates.find(t => t.id === templateIdVal) : mockTemplates[0];
          
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(foundTemplate || mockTemplates[0]),
          });
        }
        
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockTemplates),
        });
      }
      if (method === 'POST') {
        const body = JSON.parse(route.request().postData() || '{}');
        const newTemplate = {
          id: `template-${Math.random().toString(36).substr(2, 9)}`,
          name: body.name || 'Untitled Template',
          config: body.config || { layers: [] },
          preview_url: body.preview_url || null,
          created_at: new Date().toISOString(),
          is_public: body.is_public !== undefined ? body.is_public : true
        };
        mockTemplates.push(newTemplate);
        
        const acceptHeader = route.request().headers()['accept'] || '';
        const isSingleObject = acceptHeader.includes('vnd.pgrst.object+json');
        
        return route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify(isSingleObject ? newTemplate : [newTemplate]),
        });
      }
      if (method === 'DELETE') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        });
      }
    }

    // Let any other request go through (or fail gracefully)
    return route.continue();
  });
}
