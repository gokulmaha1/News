import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import { Search, Filter, Share2, Eye, Download, Loader2 } from 'lucide-react';
import { TemplateRenderer } from '../components/TemplateRenderer';
import { templates } from '../data/templates';
import { Sidebar } from '../components/Sidebar';

export default function Explore() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('cards')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error) {
      setCards(data);
    }
    setLoading(false);
  };

  const filteredCards = cards.filter(card => 
    card.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    card.content.headline?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex font-sans">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <header className="mb-8">
          <h1 className="text-2xl font-semibold mb-1 tracking-tight">Explore</h1>
          <p className="text-[#A1A1AA] text-sm">Discover news cards created by our professional community.</p>
        </header>

        <div className="flex flex-col md:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] w-4 h-4" />
            <input 
              type="text"
              placeholder="Search news cards..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#111113] border border-[#27272A] rounded-lg text-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#22C55E] transition-all text-sm placeholder:text-[#A1A1AA]"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'trending', 'latest'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                  filter === f 
                    ? 'bg-[#22C55E] text-black' 
                    : 'bg-[#111113] text-[#A1A1AA] border border-[#27272A] hover:text-[#FAFAFA]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="aspect-[4/5] bg-[#18181B] animate-pulse rounded-[16px]"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCards.map((card) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative"
              >
                <div className="relative aspect-[4/5] bg-[#111113] rounded-[16px] overflow-hidden border border-[#27272A] group-hover:border-[#22C55E]/30 transition-all">
                  <div className="absolute inset-0 scale-[0.35] origin-top-left p-8 pointer-events-none">
                    <div className="w-[285%] h-[285%]">
                      <TemplateRenderer 
                        template={templates.find(t => t.id === card.template_id) || templates[0]} 
                        content={card.content} 
                      />
                    </div>
                  </div>
                  
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button className="p-3 bg-white text-black rounded-lg hover:scale-105 transition-transform">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-3 bg-[#22C55E] text-black rounded-lg hover:scale-105 transition-transform">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#22C55E] flex items-center justify-center text-black text-xs font-semibold uppercase">
                      {card.title?.[0] || 'N'}
                    </div>
                    <div>
                      <h3 className="font-medium text-sm">{card.title}</h3>
                      <p className="text-xs text-[#A1A1AA]">Community Post</p>
                    </div>
                  </div>
                  <button className="p-1.5 text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filteredCards.length === 0 && (
          <div className="text-center py-24">
            <h3 className="text-lg font-medium mb-1">No news cards found</h3>
            <p className="text-[#A1A1AA] text-sm">Try adjusting your search or filters.</p>
          </div>
        )}
        </div>
      </main>
    </div>
  );
}
