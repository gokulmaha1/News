import { CanvasWrapper, LogoOverlay, NewzroomFooter, NewzroomHeader } from './Shared';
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

export default function StatementTemplate({ content, onChange }) {
  const { title, subtitle, description, bullets, date, image, fontFamily, logo, logoPosition, logoSize } = content;

  return (
    <CanvasWrapper fontFamily={fontFamily}>
      <NewzroomHeader title={title} fontFamily={fontFamily} type="IMPORTANT" onChange={onChange} />
      <LogoOverlay logo={logo} logoPosition={logoPosition} logoSize={logoSize} />
      <NewzroomFooter date={date} />
      
      <div className="mt-[120px] mb-[70px] h-[890px] flex flex-col items-center justify-center p-10 space-y-6">
        <div className="w-full bg-rose-600 rounded-[2.5rem] p-10 shadow-2xl border-4 border-white relative">
          <div className="absolute -top-6 left-10 bg-white px-6 py-2 rounded-full border-4 border-rose-600 font-black text-rose-600 text-xl">
            STATEMENT
          </div>
          <EditableText
            tag="h2"
            value={bullets?.[0] || description}
            field={bullets?.[0] ? 'bullets' : 'description'}
            index={bullets?.[0] ? 0 : undefined}
            className="text-white text-3xl font-bold leading-relaxed text-center italic"
            onChange={onChange}
          />
        </div>

        <div className="w-full flex-1 rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white relative">
          <ImageUploader src={image} field="image" onChange={onChange} />
          <div className="absolute bottom-0 left-0 w-full p-8 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
            <EditableText
              tag="p"
              value={subtitle}
              field="subtitle"
              className="text-white text-4xl font-black"
              onChange={onChange}
            />
          </div>
        </div>
      </div>
    </CanvasWrapper>
  );
}
