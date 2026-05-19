import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Plus, Layout, Loader2, Trash2, ArrowRight, Share2, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { Sidebar } from '../components/Sidebar';
import { getTemplatePreview } from '../data/templatePreviews';
import { templates } from '../data/templates';

export default function Dashboard() {
  const { user } = useAuth();
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();
      
      if (error) throw error;

      if (data) {
        setProfile(data);
        if (!data.has_completed_wizard) {
          navigate('/wizard');
        } else {
          fetchCards();
        }
      } else {
        const { data: newProfile, error: insertError } = await supabase.from('profiles').insert({
          id: user.id,
          full_name: user.email.split('@')[0],
          subscription_tier: 'free'
        }).select().maybeSingle();
        
        if (insertError) {
          console.error('Failed to create profile:', insertError);
        } else if (newProfile) {
          setProfile(newProfile);
          navigate('/wizard');
        }
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  };

  const fetchCards = async () => {
    const { data, error } = await supabase
      .from('cards')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching cards:', error);
    } else {
      setCards(data);
    }
    setLoading(false);
  };

  const deleteCard = async (id) => {
    await supabase.from('cards').delete().eq('id', id);
    fetchCards();
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex font-sans">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-semibold mb-1 tracking-tight">Welcome Back</h1>
            <p className="text-[#A1A1AA] text-sm">You have {cards.length} saved news card projects.</p>
          </div>
          <Link to="/editor" className="px-4 py-2 text-sm font-medium bg-[#22C55E] text-black rounded-lg hover:bg-[#16A34A] transition-all flex items-center gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <Plus className="w-4 h-4" /> Create New
          </Link>
        </header>

        {profile?.subscription_tier !== 'pro' && (
          <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="p-6 rounded-[16px] border border-[#27272A] bg-[#111113] flex items-center justify-between group overflow-hidden relative">
                <div className="relative z-10">
                   <h2 className="text-base font-semibold mb-1">Unlock Direct Posting</h2>
                   <p className="text-[#A1A1AA] max-w-xs mb-4 text-sm">Post your news cards directly to Instagram, FB & X with our Premium Plan.</p>
                   <Link to="/subscription" className="inline-flex items-center gap-2 text-[#22C55E] text-sm font-medium group-hover:gap-3 transition-all">Learn more <ArrowRight className="w-3.5 h-3.5" /></Link>
                </div>
                <div className="w-20 h-20 bg-[#22C55E]/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                   <Share2 className="w-8 h-8 text-[#22C55E]" />
                </div>
             </div>
             
             <div className="p-6 rounded-[16px] border border-[#22C55E]/30 bg-[#18181B] flex items-center justify-between group overflow-hidden relative">
                <div className="relative z-10">
                   <h2 className="text-base font-semibold mb-1">Team Collaboration</h2>
                   <p className="text-[#A1A1AA] max-w-xs mb-4 text-sm">Work together with your newsroom team on shared designs and templates.</p>
                   <Link to="/subscription" className="inline-flex items-center gap-2 text-[#22C55E] text-sm font-medium group-hover:gap-3 transition-all">Get Started <ArrowRight className="w-3.5 h-3.5" /></Link>
                </div>
                <div className="w-20 h-20 bg-[#22C55E]/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                   <Users className="w-8 h-8 text-[#22C55E]" />
                </div>
             </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-[#22C55E] mb-4" />
            <p className="text-[#A1A1AA] text-sm">Loading your projects...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.length === 0 ? (
              <div className="col-span-full border border-dashed border-[#27272A] rounded-[16px] py-24 flex flex-col items-center justify-center text-[#A1A1AA]">
                <Layout className="w-12 h-12 mb-4 opacity-20" />
                <p className="text-base font-medium">No projects yet</p>
                <Link to="/editor" className="text-[#22C55E] hover:underline mt-2 text-sm">Start your first design</Link>
              </div>
            ) : (
              cards.map((card) => {
                const template = templates.find(t => t.id === card.template_id);
                const preview = template ? getTemplatePreview(template) : null;
                const gradient = preview ? preview.gradient : 'from-[#27272A] to-[#18181B]';
                const icon = preview ? preview.icon : '📄';
                
                return (
                <motion.div 
                  layout
                  key={card.id}
                  className="rounded-[16px] border border-[#27272A] bg-[#111113] overflow-hidden hover:border-[#3B82F6]/30 transition-all group"
                >
                  <div className={`aspect-square bg-gradient-to-br ${gradient} relative overflow-hidden flex items-center justify-center`}>
                    <div className="text-center select-none">
                      <span className="text-5xl mb-3 block">{icon}</span>
                      <p className="font-medium text-white/90 text-sm px-4 truncate">{card.title}</p>
                    </div>
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button 
                        onClick={() => navigate(`/editor?id=${card.id}`)}
                        className="bg-white text-black px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-neutral-200 transition-colors"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => deleteCard(card.id)}
                        className="bg-red-500 text-white p-1.5 rounded-lg hover:bg-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-medium mb-1 truncate">{card.title}</h3>
                    <p className="text-xs text-[#A1A1AA]">{new Date(card.created_at).toLocaleDateString()}</p>
                  </div>
                </motion.div>
              );
              })
            )}
          </div>
        )}
      </main>
    </div>
  );
}
