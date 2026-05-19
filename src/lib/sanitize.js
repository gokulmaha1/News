export function sanitizeHTML(html) {
  if (typeof html !== 'string') return '';
  
  const div = document.createElement('div');
  div.innerHTML = html;
  
  const allowedTags = new Set(['b', 'strong', 'i', 'em', 'u', 'br', 'span']);
  
  function sanitizeNode(node) {
    if (node.nodeType === Node.TEXT_NODE) return;
    
    if (node.nodeType === Node.ELEMENT_NODE) {
      const tagName = node.tagName.toLowerCase();
      
      if (!allowedTags.has(tagName)) {
        const text = document.createTextNode(node.textContent);
        node.parentNode.replaceChild(text, node);
        return;
      }
      
      const allowedAttrs = new Set(['style', 'class']);
      Array.from(node.attributes).forEach(attr => {
        if (!allowedAttrs.has(attr.name.toLowerCase())) {
          node.removeAttribute(attr.name);
        }
      });
      
      if (tagName === 'span' && node.attributes.style) {
        const style = node.getAttribute('style');
        const safeStyle = style.replace(/expression|javascript|url\s*\(/gi, '');
        node.setAttribute('style', safeStyle);
      }
    }
    
    Array.from(node.childNodes).forEach(sanitizeNode);
  }
  
  sanitizeNode(div);
  return div.innerHTML;
}

export function sanitizeText(text) {
  if (typeof text !== 'string') return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
