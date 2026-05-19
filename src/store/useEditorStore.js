import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const defaultContent = {
  title: 'BREAKING NEWS: Major Updates Today',
  subtitle: 'Important developments happening right now',
  description: 'This is a sample description of the news event. It provides a quick summary of what is happening, who is involved, and why it matters to the public.',
  bullets: [
    'First key point about the news',
    'Second important detail',
    'Third contributing factor',
    'Fourth and final summary point'
  ],
  date: new Date().toLocaleDateString('ta-IN', { year: 'numeric', month: 'long', day: 'numeric' }),
  source: 'NEWZROOM PRESS',
  image: '/samples/HH30rSibIAAbK_y.jpg',
  image2: '/samples/HH33bZIbsAAuI6_.jpg',
  themeColor: '#e11d48',
  logo: '',
  logoPosition: 'top-left',
  logoSize: 120,
  fontFamily: "'Noto Sans Tamil', sans-serif"
};

export const useEditorStore = create((set, get) => ({
  content: { ...defaultContent },
  selectedTemplateId: 1,
  allTemplates: [],
  zoom: 0.6,
  sidebarOpen: true,
  profile: null,
  cardId: null,
  isSaving: false,
  saveStatus: null,
  saveError: null,
  isPublishing: false,
  showExportMenu: false,
  showPublishModal: false,
  isLoading: true,
  loadError: null,

  setContent: (updates) => set((state) => ({
    content: { ...state.content, ...(typeof updates === 'function' ? updates(state.content) : updates) }
  })),

  resetContent: () => set({ content: { ...defaultContent } }),

  setSelectedTemplateId: (id) => set({ selectedTemplateId: id }),

  setAllTemplates: (templates) => set({ allTemplates: templates }),

  setZoom: (zoom) => set({ zoom }),

  adjustZoom: (delta) => set((state) => ({
    zoom: Math.max(0.2, Math.min(1.5, state.zoom + delta))
  })),

  resetZoom: () => set({ zoom: 0.5 }),

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  setProfile: (profile) => set({ profile }),

  setCardId: (id) => set({ cardId: id }),

  setIsSaving: (saving) => set({ isSaving: saving }),

  setSaveStatus: (status) => set({ saveStatus: status }),

  setSaveError: (error) => set({ saveError: error }),

  setIsPublishing: (publishing) => set({ isPublishing: publishing }),

  setShowExportMenu: (show) => set({ showExportMenu: show }),

  setShowPublishModal: (show) => set({ showPublishModal: show }),

  setIsLoading: (loading) => set({ isLoading: loading }),

  setLoadError: (error) => set({ loadError: error }),

  loadCard: async (id) => {
    set({ isLoading: true, loadError: null });
    try {
      const { data, error } = await supabase
        .from('cards')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (data) {
        set({
          content: data.content,
          selectedTemplateId: data.template_id,
          cardId: id,
          isLoading: false
        });
      }
    } catch (err) {
      set({ loadError: err.message, isLoading: false });
      throw err;
    }
  },

  fetchProfile: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        set({ profile: data });
        if (!get().cardId) {
          set((state) => ({
            content: {
              ...state.content,
              logo: data.brand_logo || state.content.logo,
              source: data.brand_name || state.content.source
            }
          }));
        }
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  },

  fetchDynamicTemplates: async () => {
    try {
      const { data, error } = await supabase.from('dynamic_templates').select('*');
      if (error) throw error;

      if (data && data.length > 0) {
        set((state) => {
          const dynamicFormatted = data.map(t => ({
            id: t.id,
            name: t.name,
            type: 'dynamic',
            config: t.config,
            preview_url: t.preview_url
          }));
          return { allTemplates: [...state.allTemplates, ...dynamicFormatted] };
        });
      }
    } catch (err) {
      console.error('Error fetching dynamic templates:', err);
    }
  },

  saveCard: async (userId, navigate) => {
    const { content, selectedTemplateId, cardId } = get();
    set({ isSaving: true, saveError: null, saveStatus: null });

    const cardData = {
      user_id: userId,
      title: content.title,
      content: content,
      template_id: selectedTemplateId,
    };

    try {
      if (cardId) {
        const { error } = await supabase.from('cards').update(cardData).eq('id', cardId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from('cards').insert(cardData).select().single();
        if (error) throw error;
        set({ cardId: data.id });
        navigate(`/editor?id=${data.id}`);
      }
      set({ saveStatus: 'success' });
      setTimeout(() => set({ saveStatus: null }), 3000);
    } catch (err) {
      set({ saveError: err.message });
      throw err;
    } finally {
      set({ isSaving: false });
    }
  },

  initialize: async (userId, cardIdParam, staticTemplates) => {
    set({ isLoading: true, loadError: null, allTemplates: staticTemplates });

    try {
      await Promise.all([
        get().fetchProfile(userId),
        get().fetchDynamicTemplates(),
      ]);

      if (cardIdParam) {
        await get().loadCard(cardIdParam);
      } else {
        set({ isLoading: false });
      }
    } catch (err) {
      set({ loadError: err.message, isLoading: false });
    }
  }
}));
