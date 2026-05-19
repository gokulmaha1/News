import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { 
  Check, CreditCard, Shield, Zap, ChevronLeft, 
  History, Loader2, Star, BadgeCheck 
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Sidebar } from '../components/Sidebar';

export default function Subscription() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: '₹0',
      period: '/month',
      features: ['2 News Templates', 'Standard Exports', 'Basic Tamil Fonts', 'Community Support'],
      cta: 'Current Plan',
      pro: false
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '₹499',
      period: '/month',
      features: [
        'All 8+ Templates',
        'High-Resolution PDF Exports',
        'Custom Logo Upload',
        'Priority Support',
        'No Watermarks',
        'Unlimited Cloud Projects'
      ],
      cta: 'Upgrade to Pro',
      pro: true
    }
  ];

  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    if (data) setProfile(data);
  };

  const handleUpgrade = async (planId) => {
    if (planId === 'free') return;
    setLoading(true);
    
    setTimeout(async () => {
      const { error } = await supabase
        .from('profiles')
        .update({ subscription_tier: 'pro' })
        .eq('id', user.id);
      
      if (!error) {
        setProfile({ ...profile, subscription_tier: 'pro' });
        alert('Successfully upgraded to PRO!');
      }
      setLoading(false);
    }, 2000);
  };

  const isPro = profile?.subscription_tier === 'pro';

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex font-sans">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold mb-1 tracking-tight">Subscription</h1>
          <p className="text-[#A1A1AA] text-sm">Choose the plan that fits your broadcasting needs.</p>
        </header>

        <div className="grid lg:grid-cols-2 gap-4 max-w-4xl">
          {plans.map((plan) => (
            <div 
              key={plan.id}
              className={`p-6 rounded-[16px] border transition-all relative overflow-hidden ${
                plan.pro 
                ? 'border-[#22C55E]/50 bg-[#18181B]' 
                : 'border-[#27272A] bg-[#111113]'
              }`}
            >
              {(plan.id === 'pro' && isPro) || (plan.id === 'free' && !isPro) ? (
                <div className="absolute top-4 right-4 bg-[#22C55E]/10 text-[#22C55E] px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
                  <BadgeCheck className="w-3 h-3" /> Active
                </div>
              ) : null}

              <h2 className="text-base font-semibold mb-1">{plan.name}</h2>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-2xl font-bold">{plan.price}</span>
                <span className="text-[#A1A1AA] text-sm">{plan.period}</span>
              </div>

              <ul className="space-y-2 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2 text-[#A1A1AA]">
                    <Check className="text-[#22C55E] w-4 h-4 mt-0.5 shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleUpgrade(plan.id)}
                disabled={loading || (plan.id === 'pro' && isPro) || (plan.id === 'free')}
                className={`w-full py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                  plan.pro && !isPro
                  ? 'bg-[#22C55E] hover:bg-[#16A34A] text-black'
                  : 'bg-[#18181B] text-[#A1A1AA] cursor-not-allowed border border-[#27272A]'
                }`}
              >
                {loading && plan.id === 'pro' ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                  (plan.id === 'pro' && isPro) ? 'Plan Active' : plan.cta
                )}
              </button>
            </div>
          ))}
        </div>

        <section className="mt-12 max-w-4xl">
          <div className="flex items-center gap-2 mb-6">
            <History className="text-[#A1A1AA] w-4 h-4" />
            <h3 className="text-base font-semibold">Billing History</h3>
          </div>
          
          <div className="bg-[#111113] border border-[#27272A] rounded-[16px] overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-[#18181B] border-b border-[#27272A]">
                <tr>
                  <th className="px-6 py-3 text-[#A1A1AA] font-medium text-xs">Date</th>
                  <th className="px-6 py-3 text-[#A1A1AA] font-medium text-xs">Plan</th>
                  <th className="px-6 py-3 text-[#A1A1AA] font-medium text-xs">Amount</th>
                  <th className="px-6 py-3 text-[#A1A1AA] font-medium text-xs">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A]">
                <tr>
                  <td className="px-6 py-4 text-sm">May 10, 2026</td>
                  <td className="px-6 py-4 text-sm">Free</td>
                  <td className="px-6 py-4 text-sm">₹0</td>
                  <td className="px-6 py-4">
                    <span className="bg-[#22C55E]/10 text-[#22C55E] px-2 py-0.5 rounded text-xs font-medium">Success</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
