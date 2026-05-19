import { Globe, Share2, Info } from 'lucide-react';
import logoImg from '../assets/logo.png';
import { sanitizeText } from '../lib/sanitize';

export function NewzroomFooter({ date }) {
  return (
    <div className="absolute bottom-0 left-0 w-full h-[70px] bg-[#1a1a1a] flex items-center px-12 z-30 border-t border-white/10">
      <div className="flex items-center gap-4 bg-gradient-to-r from-rose-600 to-rose-400 px-6 py-2 rounded-t-xl -mt-[85px] border-x border-t border-white/20">
        <div className="text-white font-bold text-2xl flex items-center gap-3">
          <img src={logoImg} alt="newzroom" className="w-8 h-8 object-contain brightness-0 invert" />
          <span className="tracking-tighter uppercase font-black">newzroom</span>
        </div>
      </div>
      
      <div className="flex-1 flex items-center justify-between ml-8">
        <div className="text-white/80 text-xl font-bold tracking-wider">{sanitizeText(date)}</div>
        <div className="text-white/60 text-lg font-medium flex items-center gap-2">
          <Globe className="w-5 h-5" />
          www.newzroom.io
        </div>
        <div className="flex items-center gap-4 text-white/60">
          <Share2 className="w-5 h-5" />
          <Globe className="w-5 h-5" />
          <Info className="w-5 h-5" />
          <span className="text-sm font-bold border-l border-white/20 pl-4">/newzroom_io</span>
        </div>
      </div>
    </div>
  );
}

export function NewzroomHeader({ title, fontFamily, type = 'BREAKING', onChange }) {
  const EditableText = ({ value, field }) => {
    if (!onChange) return <div className={className}>{sanitizeText(value)}</div>;
    
    return (
      <div
        contentEditable
        suppressContentEditableWarning
        onBlur={(e) => onChange(field, sanitizeText(e.target.innerText))}
        className="outline-none focus:bg-rose-500/10 focus:ring-1 focus:ring-rose-500 rounded transition-all"
        dangerouslySetInnerHTML={{ __html: value || ' ' }}
      />
    );
  };

  return (
    <div className="absolute top-0 left-0 w-full h-[120px] bg-neutral-900 flex items-center z-30 shadow-2xl">
      <div className="flex h-full items-center">
        <div className="bg-white px-8 h-full flex flex-col justify-center items-center shadow-2xl skew-x-[-10deg] -ml-4 pr-12">
          <div className="skew-x-[10deg] flex flex-col items-center">
            <span className="text-rose-600 font-black text-4xl italic tracking-tighter leading-none">{type}</span>
            <span className="bg-rose-600 text-white font-black text-3xl italic tracking-tighter px-4 py-1 mt-1">NEWS</span>
          </div>
        </div>
        <div className="flex-1 px-12">
          <EditableText value={title} field="title" />
        </div>
      </div>
    </div>
  );
}

export function LogoOverlay({ logo, logoPosition, logoSize }) {
  const displayLogo = logo || logoImg;
  
  const positions = {
    'top-left': 'top-8 left-8',
    'top-right': 'top-8 right-8',
    'bottom-left': 'bottom-20 left-8',
    'bottom-right': 'bottom-20 right-8'
  };

  return (
    <div 
      className={`absolute z-50 pointer-events-none drop-shadow-2xl ${positions[logoPosition]}`}
      style={{ width: `${logoSize}px` }}
    >
      <img src={displayLogo} alt="Channel Logo" className="w-full h-auto object-contain" />
    </div>
  );
}

export function CanvasWrapper({ children, bg, fontFamily }) {
  return (
    <div 
      className="relative overflow-hidden shadow-2xl"
      style={{ 
        width: '1080px', 
        height: '1080px', 
        fontFamily,
        minWidth: '1080px',
        minHeight: '1080px',
        backgroundColor: bg || 'white'
      }}
    >
      {children}
    </div>
  );
}
