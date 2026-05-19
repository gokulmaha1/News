import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, Image as ImageIcon, Globe, 
  ChevronRight, ChevronLeft, CheckCircle2, 
  Loader2, Newspaper, Sparkles 
} from 'lucide-react';

export default function Wizard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    brand_name: '',
    brand_logo: '',
    timezone: 'Asia/Kolkata',
  });

  const timezones = [
    'Asia/Kolkata', 'Asia/Dubai', 'Asia/Singapore', 
    'Europe/London', 'America/New_York', 'Australia/Sydney'
  ];

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, brand_logo: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          ...formData,
          has_completed_wizard: true,
        })
        .eq('id', user.id);
      
      if (error) throw error;
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
      alert('Error saving preferences');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    {
      id: 1,
      title: 'Brand Identity',
      desc: 'Enter your news channel or organization name.',
      icon: Building2,
    },
    {
      id: 2,
      title: 'Visual Assets',
      desc: 'Upload your professional logo for cards.',
      icon: ImageIcon,
    },
    {
      id: 3,
      title: 'Regional Settings',
      desc: 'Select your timezone for accurate reporting.',
      icon: Globe,
    }
  ];

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex items-center justify-center p-6 font-sans overflow-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-[#22C55E]/5 blur-[120px] rounded-full"></div>
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-[#3B82F6]/5 blur-[120px] rounded-full"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl bg-[#111113]/80 backdrop-blur-xl border border-[#27272A] p-8 rounded-[16px] relative z-10"
      >
        <div className="flex justify-between mb-8 relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-[#27272A] -translate-y-1/2 z-0"></div>
          <motion.div 
            className="absolute top-1/2 left-0 h-0.5 bg-[#22C55E] -translate-y-1/2 z-0"
            initial={{ width: '0%' }}
            animate={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
          ></motion.div>
          {steps.map((s) => (
            <div key={s.id} className="relative z-10 flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                step >= s.id ? 'bg-[#22C55E] text-black' : 'bg-[#27272A] text-[#A1A1AA]'
              }`}>
                {step > s.id ? <CheckCircle2 className="w-4 h-4" /> : <s.icon className="w-4 h-4" />}
              </div>
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center">
              <h1 className="text-2xl font-semibold mb-1 flex items-center justify-center gap-2">
                <Sparkles className="text-[#22C55E] w-5 h-5" />
                {steps[step-1].title}
              </h1>
              <p className="text-[#A1A1AA] text-sm">{steps[step-1].desc}</p>
            </div>

            <div className="py-6">
              {step === 1 && (
                <div className="space-y-3">
                  <label className="text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">Channel Name</label>
                  <input 
                    type="text" 
                    value={formData.brand_name}
                    onChange={(e) => setFormData({...formData, brand_name: e.target.value})}
                    placeholder="e.g. NEWZROOM STUDIO"
                    className="w-full bg-[#18181B] border border-[#27272A] rounded-lg px-4 py-3 text-lg font-medium focus:outline-none focus:ring-1 focus:ring-[#22C55E] transition-all placeholder:text-[#A1A1AA]/30"
                  />
                </div>
              )}

              {step === 2 && (
                <div className="flex flex-col items-center gap-6">
                  <div className="w-32 h-32 rounded-lg bg-[#18181B] border-2 border-dashed border-[#27272A] flex flex-col items-center justify-center relative group overflow-hidden">
                    {formData.brand_logo ? (
                      <img src={formData.brand_logo} className="w-full h-full object-contain p-4" alt="logo preview" />
                    ) : (
                      <>
                        <ImageIcon className="w-8 h-8 text-[#A1A1AA]/30 mb-2" />
                        <span className="text-[#A1A1AA] text-xs font-medium">Select Logo</span>
                      </>
                    )}
                    <label className="absolute inset-0 cursor-pointer">
                      <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                    </label>
                  </div>
                  <p className="text-[#A1A1AA] text-xs">Recommended: Transparent PNG (512x512)</p>
                </div>
              )}

              {step === 3 && (
                <div className="grid grid-cols-2 gap-3">
                  {timezones.map((tz) => (
                    <button
                      key={tz}
                      onClick={() => setFormData({...formData, timezone: tz})}
                      className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                        formData.timezone === tz 
                        ? 'border-[#22C55E] bg-[#22C55E]/10 text-[#FAFAFA]' 
                        : 'border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:border-[#3B82F6]/30'
                      }`}
                    >
                      {tz.split('/')[1].replace('_', ' ')}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between mt-8">
          <button
            onClick={() => setStep(step - 1)}
            disabled={step === 1}
            className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all text-sm ${
              step === 1 ? 'opacity-0 pointer-events-none' : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
            }`}
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={step === 1 && !formData.brand_name}
              className="bg-[#22C55E] text-black px-6 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-[#16A34A] transition-all active:scale-[0.98] disabled:opacity-50 text-sm"
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-[#22C55E] text-black px-6 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-[#16A34A] transition-all active:scale-[0.98] text-sm"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Newspaper className="w-4 h-4" />}
              Complete Setup
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
