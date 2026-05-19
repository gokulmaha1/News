import { CanvasWrapper, LogoOverlay, NewzroomFooter } from './Shared';
import logoImg from '../assets/logo.png';
import { sanitizeText } from '../lib/sanitize';
import { supabase } from '../lib/supabase';

function EditableText({ tag: Tag = 'span', value, field, index, className, onChange }) {
  if (!onChange) return <Tag className={className}>{sanitizeText(value)}</Tag>;
  
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => {
        const newValue = sanitizeText(e.target.innerText);
        if (field === 'bullets' && index !== undefined) {
          onChange(field, newValue);
        } else {
          onChange(field, newValue);
        }
      }}
      className={`${className} outline-none focus:bg-rose-500/10 focus:ring-1 focus:ring-rose-500 rounded transition-all`}
      dangerouslySetInnerHTML={{ __html: value || ' ' }}
    />
  );
}

function ImageUploader({ src, field, onChange }) {
  const handleDoubleClick = () => {
    if (!onChange) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        try { await supabase.storage.createBucket('uploads', { public: true }); } catch (e) {}
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `${field}s/${fileName}`;
        const { error } = await supabase.storage.from('uploads').upload(filePath, file, { cacheControl: '3600', upsert: true });
        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from('uploads').getPublicUrl(filePath);
        onChange(field, publicUrl);
      } catch (err) {
        const reader = new FileReader();
        reader.onloadend = () => onChange(field, reader.result);
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  return (
    <div className="cursor-pointer" onDoubleClick={handleDoubleClick}>
      <img src={src} className="w-full h-full object-cover" alt={field} />
    </div>
  );
}

export default function BreakingTemplate({ content, onChange }) {
  const { title, subtitle, bullets, source, date, image, fontFamily, logo, logoPosition, logoSize } = content;

  return (
    <CanvasWrapper fontFamily={fontFamily}>
      <div className="h-[20%] bg-rose-600 relative overflow-hidden flex items-center px-12 border-b-8 border-yellow-500">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 rotate-12 translate-x-20">
          <img src={logoImg} className="w-full h-full object-contain brightness-0 invert" alt="bg-logo" />
        </div>
        <EditableText
          tag="h1"
          value={title}
          field="title"
          className="text-white text-6xl font-black leading-tight z-10 italic"
          onChange={onChange}
        />
      </div>

      <div className="h-[73%] flex">
        <div className="w-[60%] relative overflow-hidden group cursor-pointer">
          <ImageUploader src={image} field="image" onChange={onChange} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
          <div className="absolute bottom-8 left-8 right-8">
            <div className="bg-yellow-500 text-black px-6 py-2 inline-block font-black text-xl skew-x-[-10deg] mb-4 shadow-xl">
              JUST IN
            </div>
            <EditableText
              tag="h2"
              value={subtitle}
              field="subtitle"
              className="text-white text-4xl font-black drop-shadow-2xl leading-tight"
              onChange={onChange}
            />
          </div>
        </div>
        <div className="w-[40%] bg-neutral-50 p-10 flex flex-col border-l-4 border-neutral-200">
          <h3 className="text-rose-600 text-2xl font-black mb-6 border-b-2 border-neutral-200 pb-2">LATEST</h3>
          <div className="space-y-6 flex-1">
            {bullets?.filter(b => b.trim()).slice(0, 4).map((b, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-2 h-2 bg-rose-600 rounded-full mt-3 shrink-0"></div>
                <EditableText
                  tag="p"
                  value={b}
                  field="bullets"
                  index={i}
                  className="text-neutral-700 text-xl font-bold leading-snug"
                  onChange={onChange}
                />
              </div>
            ))}
          </div>
          <div className="mt-6 pt-6 border-t-2 border-neutral-200 opacity-60">
            <EditableText
              tag="p"
              value={source || 'NEWZROOM'}
              field="source"
              className="text-neutral-500 text-sm font-black uppercase tracking-widest"
              onChange={onChange}
            />
          </div>
        </div>
      </div>

      <LogoOverlay logo={logo} logoPosition={logoPosition} logoSize={logoSize} />
      <NewzroomFooter date={date} />
    </CanvasWrapper>
  );
}
