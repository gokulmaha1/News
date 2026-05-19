import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Zap, Layout, Shield, Download, Check, Sparkles } from 'lucide-react';
import logo from '../assets/logo.png';

export default function Landing() {
  const features = [
    {
      title: 'Professional Templates',
      desc: '8+ high-quality news card templates used by major news channels.',
      icon: Layout,
    },
    {
      title: 'Instant Export',
      desc: 'Export your news cards in high-resolution PNG, JPG, or PDF formats.',
      icon: Download,
    },
    {
      title: 'Dynamic Fonts',
      desc: 'Select from a wide range of premium Google fonts for readability.',
      icon: Zap,
    },
    {
      title: 'Cloud Storage',
      desc: 'Save your projects and access them anytime from any device.',
      icon: Shield,
    },
  ];

  const plans = [
    {
      name: 'Free',
      price: '₹0',
      features: ['2 Templates', 'Watermarked Export', 'Standard Fonts', 'Basic Support'],
      cta: 'Get Started',
      pro: false,
    },
    {
      name: 'Pro',
      price: '₹499',
      features: ['All 8+ Templates', 'No Watermark', 'Custom Logo Upload', 'High-Res PDF Export', 'Priority Support'],
      cta: 'Go Pro',
      pro: true,
    },
  ];

  return (
    <div className="bg-[#09090B] text-[#FAFAFA] min-h-screen font-sans">
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#27272A] bg-[#09090B]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src={logo} alt="NEWZROOM STUDIO" className="h-7 w-auto object-contain" />
          </div>
          <div className="flex items-center gap-2">
            <Link to="/explore" className="px-3 py-2 text-sm text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors">Explore</Link>
            <Link to="/auth" className="px-3 py-2 text-sm text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors">Login</Link>
            <Link to="/auth" className="ml-2 px-4 py-2 text-sm font-medium bg-[#22C55E] text-black rounded-lg hover:bg-[#16A34A] transition-all">Sign Up</Link>
          </div>
        </div>
      </nav>

      <main>
        <section className="pt-32 pb-24 px-6 text-center max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#27272A] bg-[#18181B] text-xs font-medium text-[#A1A1AA] mb-8">
              <Sparkles className="w-3.5 h-3.5 text-[#22C55E]" />
              AI-Powered News Card Generator
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight leading-[1.1]">
              Create professional<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#22C55E] to-[#3B82F6]">news cards</span> in seconds
            </h1>
            <p className="text-[#A1A1AA] text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
              The ultimate tool for journalists and content creators. Design high-quality news cards for social media and broadcast instantly.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Link to="/auth" className="px-6 py-2.5 text-sm font-medium bg-[#22C55E] text-black rounded-lg hover:bg-[#16A34A] transition-all shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                Start Creating
              </Link>
              <Link to="/explore" className="px-6 py-2.5 text-sm font-medium bg-[#18181B] text-[#FAFAFA] border border-[#27272A] rounded-lg hover:bg-[#27272A] transition-all">
                Explore Templates
              </Link>
            </div>
          </motion.div>
        </section>

        <section className="py-20 px-6 border-t border-[#27272A]">
          <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-4">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-[16px] border border-[#27272A] bg-[#111113] hover:border-[#22C55E]/30 transition-colors"
              >
                <f.icon className="w-8 h-8 text-[#22C55E] mb-4" />
                <h3 className="text-base font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-[#A1A1AA] leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="py-20 px-6 border-t border-[#27272A]">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-12 text-center tracking-tight">Choose Your Plan</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {plans.map((p, i) => (
                <div key={i} className={`p-8 rounded-[16px] border ${p.pro ? 'border-[#22C55E]/50 bg-[#18181B]' : 'border-[#27272A] bg-[#111113]'}`}>
                  <h3 className="text-lg font-semibold mb-1">{p.name}</h3>
                  <div className="text-3xl font-bold mb-6">{p.price}<span className="text-base text-[#A1A1AA] font-normal">/month</span></div>
                  <ul className="space-y-3 mb-8">
                    {p.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-2 text-sm text-[#A1A1AA]">
                        <Check className="text-[#22C55E] w-4 h-4 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button className={`w-full py-2.5 rounded-lg text-sm font-medium transition-all ${p.pro ? 'bg-[#22C55E] text-black hover:bg-[#16A34A]' : 'bg-[#18181B] text-[#FAFAFA] border border-[#27272A] hover:bg-[#27272A]'}`}>
                    {p.cta}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 px-6 border-t border-[#27272A] text-center text-sm text-[#A1A1AA]">
        <p>&copy; 2024 NEWZROOM STUDIO. All rights reserved.</p>
      </footer>
    </div>
  );
}
