import { CanvasWrapper, LogoOverlay, NewzroomFooter, NewzroomHeader } from './Shared';
import { sanitizeText } from '../lib/sanitize';
import { supabase } from '../lib/supabase';

function EditableText({ tag: Tag = 'span', value, field, index, className, style, onChange, bullets }) {
  if (!onChange) {
    return <Tag className={className} style={style}>{sanitizeText(value)}</Tag>;
  }
  
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => {
        const newValue = sanitizeText(e.target.innerText);
        if (field === 'bullets') {
          const newBullets = [...(bullets || [])];
          newBullets[index] = newValue;
          onChange('bullets', newBullets);
        } else {
          onChange(field, newValue);
        }
      }}
      className={`${className} outline-none focus:bg-rose-500/10 focus:ring-1 focus:ring-rose-500 rounded transition-all`}
      style={style}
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

export default function BulletsTemplate({ content, onChange }) {
  const { title, subtitle, bullets, date, image, image2, fontFamily, logo, logoPosition, logoSize } = content;

  return (
    <CanvasWrapper fontFamily={fontFamily}>
      <NewzroomHeader title={title} fontFamily={fontFamily} onChange={onChange} />
      <LogoOverlay logo={logo} logoPosition={logoPosition} logoSize={logoSize} />
      <NewzroomFooter date={date} />
      
      <div className="mt-[120px] mb-[70px] h-[890px] flex">
        <div className="w-[45%] p-6 flex flex-col gap-4 bg-neutral-100 border-r border-neutral-200">
          <div className="flex-1 rounded-2xl overflow-hidden shadow-xl border-4 border-white">
            <ImageUploader src={image} field="image" onChange={onChange} />
          </div>
          {image2 && (
            <div className="flex-1 rounded-2xl overflow-hidden shadow-xl border-4 border-white">
              <ImageUploader src={image2} field="image2" onChange={onChange} />
            </div>
          )}
        </div>

        <div className="flex-1 p-10 bg-white relative">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
          <div className="relative z-10">
            <EditableText
              tag="h2"
              value={subtitle}
              field="subtitle"
              className="text-rose-600 text-4xl font-black mb-8 border-b-4 border-rose-600 pb-2 inline-block"
              onChange={onChange}
            />
            <div className="space-y-6">
              {bullets?.filter(b => b.trim()).map((bullet, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <span className="text-rose-600 text-3xl font-black mt-1">➤</span>
                  <EditableText
                    tag="p"
                    value={bullet}
                    field="bullets"
                    index={i}
                    className="text-neutral-800 text-2xl font-bold leading-tight"
                    onChange={onChange}
                    bullets={bullets}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </CanvasWrapper>
  );
}
