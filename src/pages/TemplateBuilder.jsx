import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Plus, Image as ImageIcon, Square, Trash2, 
  ChevronLeft, Save, Move, Layers, Settings,
  AlignCenter, AlignLeft, AlignRight, Bold, Italic,
  ChevronUp, ChevronDown, Copy, Loader2, GripVertical,
  Maximize2, MousePointer2, Undo, Redo, Database,
  ZoomIn, ZoomOut, Lock, Unlock, FolderOpen, Folder,
  Eye, EyeOff, Search, Download, Sparkles,
  Crop, Sliders, Sun, Contrast, Palette, Type,
  Grid3x3, Monitor, Smartphone, Tablet
} from 'lucide-react';
import { fabric } from 'fabric';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { supabase } from '../lib/supabase';
import { debounce } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { predefinedTemplates } from '../data/predefinedTemplates';

const FONTS = [
  { name: 'Noto Sans Tamil', value: "'Noto Sans Tamil', sans-serif" },
  { name: 'Noto Sans Devanagari', value: "'Noto Sans Devanagari', sans-serif" },
  { name: 'Noto Sans Telugu', value: "'Noto Sans Telugu', sans-serif" },
  { name: 'Noto Sans Malayalam', value: "'Noto Sans Malayalam', sans-serif" },
  { name: 'Inter', value: 'Inter, sans-serif' },
  { name: 'Roboto', value: 'Roboto, sans-serif' },
  { name: 'Poppins', value: 'Poppins, sans-serif' },
  { name: 'Bebas Neue', value: "'Bebas Neue', cursive" },
  { name: 'Oswald', value: 'Oswald, sans-serif' },
  { name: 'Montserrat', value: 'Montserrat, sans-serif' },
];

const CANVAS_FORMATS = [
  { id: 'square', name: 'Instagram Post', width: 1080, height: 1080, icon: Grid3x3 },
  { id: 'story', name: 'Story/Reel', width: 1080, height: 1920, icon: Smartphone },
  { id: 'youtube', name: 'YouTube Thumbnail', width: 1280, height: 720, icon: Monitor },
  { id: 'twitter', name: 'X/Twitter Post', width: 1600, height: 900, icon: Tablet },
  { id: 'facebook', name: 'Facebook Post', width: 1200, height: 630, icon: Monitor },
  { id: 'linkedin', name: 'LinkedIn Post', width: 1200, height: 627, icon: Monitor },
  { id: 'whatsapp', name: 'WhatsApp Status', width: 1080, height: 1920, icon: Smartphone },
  { id: 'custom', name: 'Custom', width: 800, height: 800, icon: Grid3x3 },
];

export default function TemplateBuilder() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const templateId = searchParams.get('id');
  const [loading, setLoading] = useState(false);
  const [templateName, setTemplateName] = useState('New Dynamic Template');
  const [layers, setLayers] = useState([]);
  const [selectedLayerId, setSelectedLayerId] = useState(null);
  const [selectedGroupIds, setSelectedGroupIds] = useState([]);
  const [canvasColor, setCanvasColor] = useState('#ffffff');
  const [activeTab, setActiveTab] = useState('layers');
  const [leftPanelTab, setLeftPanelTab] = useState('elements');
  const [layerSearch, setLayerSearch] = useState('');
  
  const canvasRef = useRef(null);
  const mainRef = useRef(null);
  const [fabricCanvas, setFabricCanvas] = useState(null);
  const [panMode, setPanMode] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [canvasFormat, setCanvasFormat] = useState(CANVAS_FORMATS[7]);
  const [showFormatPicker, setShowFormatPicker] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [imageFilters, setImageFilters] = useState({ brightness: 0, contrast: 0, blur: 0 });

  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const historyIndexRef = useRef(-1);
  useEffect(() => { historyIndexRef.current = historyIndex; }, [historyIndex]);
  const skipHistory = useRef(false);

  const selectedLayer = layers.find(l => l.id === selectedLayerId);

  useEffect(() => {
    if (templateId) {
      const loadTemplate = async () => {
        setLoading(true);
        try {
          const { data, error } = await supabase.from('dynamic_templates').select('*').eq('id', templateId).single();
          if (error) throw error;
          if (data) {
            setTemplateName(data.name);
            if (data.config) {
              setCanvasColor(data.config.canvasColor || '#ffffff');
              if (data.config.canvasFormat) setCanvasFormat(data.config.canvasFormat);
              setTimeout(() => {
                setLayers(data.config.layers || []);
              }, 100);
            }
          }
        } catch {
          alert('Failed to load template');
        } finally {
          setLoading(false);
        }
      };
      loadTemplate();
    }
  }, [templateId]);

  useEffect(() => {
    if (canvasRef.current && mainRef.current && !fabricCanvas) {
      const width = mainRef.current.clientWidth;
      const height = mainRef.current.clientHeight;

      const initCanvas = new fabric.Canvas(canvasRef.current, {
        width,
        height,
        backgroundColor: 'transparent',
        preserveObjectStacking: true,
      });

      const offsetX = (width - canvasFormat.width) / 2;
      const offsetY = (height - canvasFormat.height) / 2;
      initCanvas.setViewportTransform([1, 0, 0, 1, offsetX, offsetY]);

      const artboard = new fabric.Rect({
         id: 'artboard',
         left: 0,
         top: 0,
         width: canvasFormat.width,
         height: canvasFormat.height,
         fill: canvasColor,
         selectable: false,
         evented: false,
         shadow: new fabric.Shadow({
            color: 'rgba(0,0,0,0.1)',
            blur: 50,
            offsetX: 0,
            offsetY: 20
         })
      });
      initCanvas.add(artboard);
      
      const saveState = () => {
        if (skipHistory.current) return;
        const json = initCanvas.toJSON(['id', 'name', 'isDynamic', 'bindingKey', 'locked', 'visible']);
        setHistory(prev => {
          const currentIndex = historyIndexRef.current;
          const next = prev.slice(0, currentIndex + 1);
          next.push(json);
          setHistoryIndex(next.length - 1);
          return next;
        });
      };

      initCanvas.on('mouse:wheel', function(opt) {
        var delta = opt.e.deltaY;
        var zoom = initCanvas.getZoom();
        zoom *= 0.999 ** delta;
        if (zoom > 20) zoom = 20;
        if (zoom < 0.1) zoom = 0.1;
        initCanvas.zoomToPoint({ x: opt.e.offsetX, y: opt.e.offsetY }, zoom);
        setZoomLevel(zoom);
        opt.e.preventDefault();
        opt.e.stopPropagation();
      });

      initCanvas.on('mouse:down', function(opt) {
        var evt = opt.e;
        if (evt.altKey === true || initCanvas.isPanMode) {
          this.isDragging = true;
          this.selection = false;
          this.lastPosX = evt.clientX;
          this.lastPosY = evt.clientY;
        }
      });

      initCanvas.on('mouse:move', function(opt) {
        if (this.isDragging) {
          var e = opt.e;
          var vpt = this.viewportTransform;
          vpt[4] += e.clientX - this.lastPosX;
          vpt[5] += e.clientY - this.lastPosY;
          this.requestRenderAll();
          this.lastPosX = e.clientX;
          this.lastPosY = e.clientY;
        }
      });

      initCanvas.on('mouse:up', function() {
        this.setViewportTransform(this.viewportTransform);
        this.isDragging = false;
        this.selection = true;
      });

      initCanvas.on('object:moving', function(e) {
        var obj = e.target;
        var templateW = canvasFormat.width;
        var templateH = canvasFormat.height;
        var centerX = templateW / 2;
        var centerY = templateH / 2;
        
        var objCenterX = obj.left + (obj.width * obj.scaleX) / 2;
        var objCenterY = obj.top + (obj.height * obj.scaleY) / 2;
        const snapZone = 15;

        if (Math.abs(objCenterX - centerX) < snapZone) {
          obj.set({ left: centerX - (obj.width * obj.scaleX) / 2 });
        }
        if (Math.abs(objCenterY - centerY) < snapZone) {
          obj.set({ top: centerY - (obj.height * obj.scaleY) / 2 });
        }
        if (Math.abs(obj.left) < snapZone) obj.set({ left: 0 });
        if (Math.abs(obj.left + obj.width * obj.scaleX - templateW) < snapZone) obj.set({ left: templateW - obj.width * obj.scaleX });
        if (Math.abs(obj.top) < snapZone) obj.set({ top: 0 });
        if (Math.abs(obj.top + obj.height * obj.scaleY - templateH) < snapZone) obj.set({ top: templateH - obj.height * obj.scaleY });

        // Snap to other objects
        var allObjs = initCanvas.getObjects().filter(o => o.id !== 'artboard' && o !== obj && o.visible !== false);
        allObjs.forEach(other => {
          var otherLeft = other.left;
          var otherRight = other.left + other.width * other.scaleX;
          var otherTop = other.top;
          var otherBottom = other.top + other.height * other.scaleY;
          var otherCenterX = otherLeft + (other.width * other.scaleX) / 2;
          var otherCenterY = otherTop + (other.height * other.scaleY) / 2;

          var thisLeft = obj.left;
          var thisRight = obj.left + obj.width * obj.scaleX;
          var thisTop = obj.top;
          var thisBottom = obj.top + obj.height * obj.scaleY;

          if (Math.abs(thisLeft - otherLeft) < snapZone) obj.set({ left: otherLeft });
          if (Math.abs(thisRight - otherRight) < snapZone) obj.set({ left: otherRight - obj.width * obj.scaleX });
          if (Math.abs(thisTop - otherTop) < snapZone) obj.set({ top: otherTop });
          if (Math.abs(thisBottom - otherBottom) < snapZone) obj.set({ top: otherBottom - obj.height * obj.scaleY });
          if (Math.abs(objCenterX - otherCenterX) < snapZone) obj.set({ left: otherCenterX - (obj.width * obj.scaleX) / 2 });
          if (Math.abs(objCenterY - otherCenterY) < snapZone) obj.set({ top: otherCenterY - (obj.height * obj.scaleY) / 2 });
        });
      });

      initCanvas.on('selection:created', (e) => {
        if (e.selected && e.selected.length > 0) {
          if (e.selected.length === 1) {
            setSelectedLayerId(e.selected[0].id);
          }
        }
      });
      
      initCanvas.on('selection:updated', (e) => {
        if (e.selected && e.selected.length > 0) {
          if (e.selected.length === 1) {
            setSelectedLayerId(e.selected[0].id);
          }
        }
      });
      
      initCanvas.on('selection:cleared', () => {
        setSelectedLayerId(null);
        setSelectedGroupIds([]);
      });
      
      initCanvas.on('object:modified', (e) => {
        saveState();
        const obj = e.target;
        if (obj) {
          const type = obj.type === 'i-text' || obj.type === 'textbox' ? 'text' : 
                       obj.type === 'rect' ? 'shape' : obj.type === 'image' ? 'image' : 'shape';
          
          if (type === 'text') {
             updateLayerStyle(obj.id, {
                fontSize: obj.fontSize * obj.scaleX,
                width: obj.width * obj.scaleX
             });
             obj.set({ scaleX: 1, scaleY: 1, fontSize: obj.fontSize * obj.scaleX, width: obj.width * obj.scaleX });
             obj.setCoords();
          } else if (type === 'shape') {
             obj.set({ width: obj.width * obj.scaleX, height: obj.height * obj.scaleY, scaleX: 1, scaleY: 1 });
             obj.setCoords();
          } else if (type === 'image') {
             obj.set({ width: obj.width * obj.scaleX, height: obj.height * obj.scaleY, scaleX: 1, scaleY: 1 });
             obj.setCoords();
          }
          
          updateLayer(obj.id, {
            x: obj.left,
            y: obj.top,
            width: obj.width * obj.scaleX,
            height: obj.height * obj.scaleY,
            content: type === 'text' ? obj.text : undefined
          });
        }
      });

      initCanvas.on('object:added', () => {
         if(!skipHistory.current) saveState();
      });
      initCanvas.on('object:removed', () => {
         if(!skipHistory.current) saveState();
      });

      setFabricCanvas(initCanvas);
    }
    
    return () => {
      if (fabricCanvas) {
        fabricCanvas.dispose();
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (fabricCanvas) {
      const artboard = fabricCanvas.getObjects().find(o => o.id === 'artboard');
      if (artboard) {
        artboard.set({ fill: canvasColor, width: canvasFormat.width, height: canvasFormat.height });
        fabricCanvas.renderAll();
      }
    }
  }, [canvasColor, fabricCanvas, canvasFormat]);

  const debouncedSync = useRef(
    debounce((fc, syncedLayers) => {
      if (!fc) return;
      
      const existingObjects = fc.getObjects();
      const stateIds = syncedLayers.map(l => l.id);
      
      existingObjects.forEach(obj => {
        if (obj.id !== 'artboard' && !stateIds.includes(obj.id)) {
          fc.remove(obj);
        }
      });
      
      syncedLayers.forEach(layer => {
        let fabricObj = fc.getObjects().find(obj => obj.id === layer.id);
        
        if (!fabricObj) {
          skipHistory.current = true;
          const isLocked = layer.locked || false;
          const isVisible = layer.visible !== false;
          if (layer.type === 'shape') {
            fabricObj = new fabric.Rect({
              id: layer.id,
              name: layer.name,
              left: layer.x,
              top: layer.y,
              width: layer.width,
              height: layer.height,
              fill: layer.style.backgroundColor,
              rx: layer.style.borderRadius,
              ry: layer.style.borderRadius,
              opacity: layer.style.opacity,
              selectable: !isLocked,
              evented: !isLocked && isVisible,
              visible: isVisible,
              hasControls: !isLocked,
              hasBorders: true,
              borderColor: '#e11d48',
              cornerColor: '#e11d48',
              transparentCorners: false,
              cornerStyle: 'circle'
            });
          } else if (layer.type === 'text') {
            fabricObj = new fabric.Textbox(layer.content, {
              id: layer.id,
              name: layer.name,
              left: layer.x,
              top: layer.y,
              width: layer.width,
              fontSize: layer.style.fontSize,
              fontFamily: layer.style.fontFamily,
              fontWeight: layer.style.fontWeight,
              fontStyle: layer.style.fontStyle,
              fill: layer.style.color,
              textAlign: layer.style.textAlign,
              opacity: layer.style.opacity,
              lineHeight: layer.style.lineHeight || 1.2,
              charSpacing: layer.style.letterSpacing ? parseInt(layer.style.letterSpacing) * 10 : 0,
              selectable: !isLocked,
              evented: !isLocked && isVisible,
              visible: isVisible,
              hasControls: !isLocked,
              hasBorders: true,
              borderColor: '#e11d48',
              cornerColor: '#e11d48',
              transparentCorners: false,
              cornerStyle: 'circle',
              isDynamic: layer.isDynamic || false,
              bindingKey: layer.bindingKey || ''
            });
          } else if (layer.type === 'image' && layer.imageSrc) {
            fabric.Image.fromURL(layer.imageSrc, (img) => {
              if (img) {
                img.set({
                  id: layer.id,
                  name: layer.name,
                  left: layer.x,
                  top: layer.y,
                  scaleX: layer.width / (img.width || 1),
                  scaleY: layer.height / (img.height || 1),
                  opacity: layer.style.opacity,
                  selectable: !isLocked,
                  evented: !isLocked && isVisible,
                  visible: isVisible,
                  hasControls: !isLocked,
                  hasBorders: true,
                  borderColor: '#e11d48',
                  cornerColor: '#e11d48',
                  transparentCorners: false,
                  cornerStyle: 'circle',
                  isDynamic: layer.isDynamic || false,
                  bindingKey: layer.bindingKey || ''
                });
                fc.add(img);
                skipHistory.current = false;
              }
            }, { crossOrigin: 'anonymous' });
            return;
          }
          
          if (fabricObj) {
            fc.add(fabricObj);
          }
          skipHistory.current = false;
        } else {
          const isLocked = layer.locked || false;
          const isVisible = layer.visible !== false;
          fabricObj.set({
            left: layer.x,
            top: layer.y,
            opacity: layer.style.opacity,
            scaleX: 1,
            scaleY: 1,
            selectable: !isLocked,
            evented: !isLocked && isVisible,
            visible: isVisible,
            hasControls: !isLocked
          });
          
          if (layer.type === 'shape') {
            fabricObj.set({
              width: layer.width,
              height: layer.height,
              fill: layer.style.backgroundColor,
              rx: layer.style.borderRadius,
              ry: layer.style.borderRadius
            });
          } else if (layer.type === 'text') {
            fabricObj.set({
              text: layer.content,
              width: layer.width,
              fontSize: layer.style.fontSize,
              fontFamily: layer.style.fontFamily,
              fontWeight: layer.style.fontWeight,
              fontStyle: layer.style.fontStyle,
              fill: layer.style.color,
              textAlign: layer.style.textAlign,
              lineHeight: layer.style.lineHeight || 1.2,
              charSpacing: layer.style.letterSpacing ? parseInt(layer.style.letterSpacing) * 10 : 0,
              isDynamic: layer.isDynamic || false,
              bindingKey: layer.bindingKey || ''
            });
            
            if (layer.style.shadow && layer.style.shadow !== 'none') {
              const parts = layer.style.shadow.match(/(\d+)px\s+(\d+)px\s+(\d+)px\s+rgba?\(([\d,\s.]+)\)/);
              if (parts) {
                fabricObj.set({
                  shadow: new fabric.Shadow({
                    color: `rgba(${parts[4]})`,
                    blur: parseInt(parts[3]),
                    offsetX: parseInt(parts[1]),
                    offsetY: parseInt(parts[2])
                  })
                });
              }
            } else {
              fabricObj.set({ shadow: null });
            }
            
            if (layer.style.stroke && layer.style.stroke !== 'none' && layer.style.strokeWidth > 0) {
              fabricObj.set({
                stroke: layer.style.stroke,
                strokeWidth: layer.style.strokeWidth
              });
            } else {
              fabricObj.set({ stroke: null, strokeWidth: 0 });
            }
          } else if (layer.type === 'image') {
            fabricObj.set({
              left: layer.x,
              top: layer.y,
              width: layer.width,
              height: layer.height,
              opacity: layer.style.opacity,
              scaleX: 1,
              scaleY: 1,
              angle: 0,
              selectable: !isLocked,
              evented: !isLocked && isVisible,
              visible: isVisible,
              hasControls: !isLocked
            });
            if (layer.style.borderRadius > 0) {
              fabricObj.set({ clipPath: new fabric.Rect({
                width: layer.width,
                height: layer.height,
                rx: layer.style.borderRadius,
                ry: layer.style.borderRadius,
                absolutePositioned: true
              })});
            } else {
              fabricObj.set({ clipPath: null });
            }
          }
          fabricObj.setCoords();
        }
      });
      
      const sortedLayers = [...syncedLayers].sort((a, b) => a.style.zIndex - b.style.zIndex);
      const artboard = fc.getObjects().find(o => o.id === 'artboard');
      if (artboard) artboard.sendToBack();

      sortedLayers.forEach((layer, index) => {
        const obj = fc.getObjects().find(o => o.id === layer.id);
        if (obj) {
          obj.moveTo(index + 1);
        }
      });

      fc.renderAll();
    }, 100)
  ).current;

  useEffect(() => {
    debouncedSync(fabricCanvas, layers);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layers, fabricCanvas]);

  useEffect(() => {
    if (!fabricCanvas) return;
    
    if (selectedLayerId) {
       const obj = fabricCanvas.getObjects().find(o => o.id === selectedLayerId);
       if (obj && fabricCanvas.getActiveObject() !== obj) {
          fabricCanvas.setActiveObject(obj);
          fabricCanvas.requestRenderAll();
       }
    } else {
       fabricCanvas.discardActiveObject();
       fabricCanvas.requestRenderAll();
    }
  }, [selectedLayerId, fabricCanvas]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') {
          e.preventDefault();
          if (e.shiftKey) handleRedo();
          else handleUndo();
          return;
        } else if (e.key === 'y') {
          e.preventDefault();
          handleRedo();
          return;
        }
      }

      if (selectedLayerId) {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          if (e.target.tagName !== 'INPUT' && !e.target.isContentEditable) {
            deleteLayer(selectedLayerId);
          }
        }
        if (e.ctrlKey && e.key === 'd') {
          e.preventDefault();
          duplicateLayer(selectedLayerId);
        }
        if (e.ctrlKey && e.key === 'g') {
          e.preventDefault();
          if (selectedGroupIds.length >= 2) {
            groupSelectedLayers();
          } else {
            const layer = layers.find(l => l.id === selectedLayerId);
            if (layer?.groupId) {
              ungroupLayer(selectedLayerId);
            }
          }
        }
        if (e.key === 'l' && !e.ctrlKey && !e.altKey && e.target.tagName !== 'INPUT') {
          e.preventDefault();
          toggleLockLayer(selectedLayerId);
        }
        if (e.key === 'h' && !e.ctrlKey && e.target.tagName !== 'INPUT') {
          e.preventDefault();
          toggleVisibility(selectedLayerId);
        }
        // Arrow key movement
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
          if (e.target.tagName !== 'INPUT' && !e.target.isContentEditable) {
            e.preventDefault();
            const step = e.shiftKey ? 10 : 1;
            moveLayer(selectedLayerId, e.key, step);
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLayerId, layers, history, historyIndex, selectedGroupIds]);

  const handleUndo = () => {
    if (historyIndex > 0 && fabricCanvas) {
      skipHistory.current = true;
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      fabricCanvas.loadFromJSON(history[newIndex], () => {
        fabricCanvas.renderAll();
        syncReactStateFromCanvas();
        skipHistory.current = false;
      });
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1 && fabricCanvas) {
      skipHistory.current = true;
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      fabricCanvas.loadFromJSON(history[newIndex], () => {
        fabricCanvas.renderAll();
        syncReactStateFromCanvas();
        skipHistory.current = false;
      });
    }
  };

  const syncReactStateFromCanvas = () => {
    if (!fabricCanvas) return;
    const objs = fabricCanvas.getObjects().filter(o => o.id !== 'artboard');
    const newLayers = objs.map(obj => {
      const type = obj.type === 'i-text' || obj.type === 'textbox' ? 'text' : 
                   obj.type === 'rect' ? 'shape' : obj.type === 'image' ? 'image' : 'shape';
      const existingLayer = layers.find(l => l.id === obj.id);
      return {
        id: obj.id,
        name: obj.name || `${type.charAt(0).toUpperCase() + type.slice(1)}`,
        type,
        x: obj.left,
        y: obj.top,
        width: obj.width * obj.scaleX,
        height: obj.height * obj.scaleY,
        content: type === 'text' ? obj.text : '',
        isDynamic: obj.isDynamic,
        bindingKey: obj.bindingKey,
        locked: existingLayer?.locked || !obj.selectable || false,
        visible: obj.visible !== false,
        groupId: existingLayer?.groupId,
        imageSrc: type === 'image' ? (obj.getSrc ? obj.getSrc() : existingLayer?.imageSrc) : undefined,
        style: {
          fontSize: obj.fontSize ? obj.fontSize * obj.scaleX : 32,
          color: obj.fill || '#000',
          fontWeight: obj.fontWeight || '900',
          fontStyle: obj.fontStyle || 'normal',
          textAlign: obj.textAlign || 'left',
          fontFamily: obj.fontFamily || FONTS[0].value,
          backgroundColor: type === 'shape' ? obj.fill : 'transparent',
          borderRadius: obj.rx || 0,
          opacity: obj.opacity || 1,
          zIndex: fabricCanvas.getObjects().indexOf(obj),
          letterSpacing: obj.charSpacing ? `${obj.charSpacing / 10}px` : '0px',
          lineHeight: obj.lineHeight || 1.2,
          shadow: obj.shadow || 'none',
          stroke: obj.stroke || 'none',
          strokeWidth: obj.strokeWidth || 0,
        }
      };
    });
    setLayers(newLayers);
  };

  const togglePanMode = () => {
    if (fabricCanvas) {
      fabricCanvas.isPanMode = !panMode;
      setPanMode(!panMode);
      fabricCanvas.defaultCursor = !panMode ? 'grab' : 'default';
    }
  };

  const handleZoom = (direction) => {
    if (!fabricCanvas) return;
    let zoom = fabricCanvas.getZoom();
    if (direction === 'in') zoom *= 1.2;
    if (direction === 'out') zoom /= 1.2;
    if (direction === 'reset') zoom = 1;
    
    if (zoom > 20) zoom = 20;
    if (zoom < 0.1) zoom = 0.1;
    
    const center = fabricCanvas.getCenter();
    fabricCanvas.zoomToPoint({ x: center.left, y: center.top }, zoom);
    setZoomLevel(zoom);
  };

  const addLayer = (type) => {
    const isDynamicDefault = type === 'text' && templateName.includes('Dynamic');
    const newLayer = {
      id: Date.now(),
      type,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)}`,
      x: 100,
      y: 100,
      width: type === 'text' ? 300 : type === 'image' ? 200 : 200,
      height: type === 'text' ? 60 : type === 'image' ? 200 : 200,
      content: type === 'text' ? (isDynamicDefault ? '{{headline}}' : 'New Text Layer') : '',
      isDynamic: isDynamicDefault,
      bindingKey: isDynamicDefault ? 'headline' : '',
      locked: false,
      visible: true,
      groupId: undefined,
      imageSrc: type === 'image' ? '/samples/HH30rSibIAAbK_y.jpg' : undefined,
      style: {
        fontSize: 32,
        color: '#000000',
        fontWeight: '900',
        fontStyle: 'normal',
        textAlign: 'left',
        fontFamily: FONTS[0].value,
        backgroundColor: type === 'shape' ? '#e11d48' : 'transparent',
        borderRadius: 0,
        opacity: 1,
        zIndex: 0,
        letterSpacing: '0px',
        lineHeight: 1.2,
        shadow: 'none',
        stroke: 'none',
        strokeWidth: 0,
      }
    };
    setLayers(prev => {
      const zIndex = prev.length + 1;
      newLayer.style.zIndex = zIndex;
      newLayer.name = `${type.charAt(0).toUpperCase() + type.slice(1)} ${zIndex}`;
      return [...prev, newLayer];
    });
    setSelectedLayerId(newLayer.id);
  };

  const addImageLayer = (src) => {
    const newLayer = {
      id: Date.now(),
      type: 'image',
      name: `Image ${layers.length + 1}`,
      x: 100,
      y: 100,
      width: 200,
      height: 200,
      content: '',
      isDynamic: false,
      bindingKey: '',
      locked: false,
      visible: true,
      groupId: undefined,
      imageSrc: src,
      style: {
        fontSize: 32,
        color: '#000000',
        fontWeight: '900',
        fontStyle: 'normal',
        textAlign: 'left',
        fontFamily: FONTS[0].value,
        backgroundColor: 'transparent',
        borderRadius: 0,
        opacity: 1,
        zIndex: layers.length + 1,
        letterSpacing: '0px',
        lineHeight: 1.2,
        shadow: 'none',
        stroke: 'none',
        strokeWidth: 0,
      }
    };
    setLayers(prev => [...prev, newLayer]);
    setSelectedLayerId(newLayer.id);
  };

  const updateLayer = (id, updates) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
  };

  const updateLayerStyle = (id, styleUpdates) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, style: { ...l.style, ...styleUpdates } } : l));
  };

  const deleteLayer = (id) => {
    setLayers(prev => prev.filter(l => l.id !== id));
    if (selectedLayerId === id) setSelectedLayerId(null);
  };

  const duplicateLayer = (id) => {
    setLayers(prev => {
      const layer = prev.find(l => l.id === id);
      if (!layer) return prev;
      const newLayer = {
        ...layer,
        id: Date.now(),
        name: `${layer.name} (Copy)`,
        x: layer.x + 20,
        y: layer.y + 20,
        style: { ...layer.style, zIndex: prev.length + 1 }
      };
      setSelectedLayerId(newLayer.id);
      return [...prev, newLayer];
    });
  };

  const toggleLockLayer = (id) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, locked: !l.locked } : l));
    if (fabricCanvas) {
      const obj = fabricCanvas.getObjects().find(o => o.id === id);
      if (obj) {
        const layer = layers.find(l => l.id === id);
        const isLocked = !layer?.locked;
        obj.set({ selectable: !isLocked, evented: !isLocked, hasControls: !isLocked });
        if (isLocked) fabricCanvas.discardActiveObject();
        fabricCanvas.renderAll();
      }
    }
  };

  const toggleVisibility = (id) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, visible: l.visible === false ? true : false } : l));
    if (fabricCanvas) {
      const obj = fabricCanvas.getObjects().find(o => o.id === id);
      if (obj) {
        const layer = layers.find(l => l.id === id);
        obj.set({ visible: layer?.visible === false ? true : false, evented: layer?.visible === false ? true : false });
        fabricCanvas.renderAll();
      }
    }
  };

  const moveLayer = (id, direction, step) => {
    setLayers(prev => prev.map(l => {
      if (l.id !== id) return l;
      const updates = { ...l };
      if (direction === 'ArrowUp') updates.y = l.y - step;
      if (direction === 'ArrowDown') updates.y = l.y + step;
      if (direction === 'ArrowLeft') updates.x = l.x - step;
      if (direction === 'ArrowRight') updates.x = l.x + step;
      return updates;
    }));
  };

  const groupSelectedLayers = () => {
    if (selectedGroupIds.length < 2) return;
    const groupId = `group-${Date.now()}`;
    setLayers(prev => prev.map(l => 
      selectedGroupIds.includes(l.id) ? { ...l, groupId } : l
    ));
    setSelectedGroupIds([]);
  };

  const ungroupLayer = (id) => {
    const layer = layers.find(l => l.id === id);
    if (!layer?.groupId) return;
    const groupId = layer.groupId;
    setLayers(prev => prev.map(l => 
      l.groupId === groupId ? { ...l, groupId: undefined } : l
    ));
  };

  const selectGroup = (groupId) => {
    const groupLayerIds = layers.filter(l => l.groupId === groupId).map(l => l.id);
    setSelectedGroupIds(groupLayerIds);
    if (fabricCanvas) {
      const groupObjects = fabricCanvas.getObjects().filter(o => {
        const layer = layers.find(l => l.id === o.id);
        return layer?.groupId === groupId;
      });
      if (groupObjects.length > 0) {
        const activeSelection = new fabric.ActiveSelection(groupObjects, {
          canvas: fabricCanvas
        });
        fabricCanvas.setActiveObject(activeSelection);
        fabricCanvas.requestRenderAll();
      }
    }
  };

  const toggleLayerSelection = (id) => {
    const layer = layers.find(l => l.id === id);
    if (!layer?.groupId) {
      setSelectedLayerId(id);
      setSelectedGroupIds([]);
      return;
    }
    
    if (selectedGroupIds.includes(id)) {
      setSelectedGroupIds(prev => prev.filter(gid => gid !== id));
    } else {
      selectGroup(layer.groupId);
    }
  };

  const changeCanvasFormat = (format) => {
    setCanvasFormat(format);
    setShowFormatPicker(false);
    if (fabricCanvas) {
      const artboard = fabricCanvas.getObjects().find(o => o.id === 'artboard');
      if (artboard) {
        artboard.set({ width: format.width, height: format.height });
        fabricCanvas.renderAll();
      }
    }
  };

  const handleExport = async (format) => {
    if (!fabricCanvas) return;
    setShowExportMenu(false);
    setIsExporting(true);
    try {
      if (format === 'svg') {
        const svg = fabricCanvas.toSVG();
        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `template-${Date.now()}.svg`;
        link.click();
        URL.revokeObjectURL(url);
      } else if (format === 'pdf') {
        const dataURL = fabricCanvas.toDataURL({ format: 'png', quality: 1, multiplier: 2 });
        const pdf = new jsPDF({
          orientation: canvasFormat.width > canvasFormat.height ? 'landscape' : 'portrait',
          unit: 'px',
          format: [canvasFormat.width, canvasFormat.height]
        });
        pdf.addImage(dataURL, 'PNG', 0, 0, canvasFormat.width, canvasFormat.height);
        pdf.save(`template-${Date.now()}.pdf`);
      } else {
        const dataURL = fabricCanvas.toDataURL({ format: format === 'jpg' ? 'jpeg' : 'png', quality: 1, multiplier: 2 });
        const link = document.createElement('a');
        link.href = dataURL;
        link.download = `template-${Date.now()}.${format}`;
        link.click();
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('data-testid', 'image-upload-input');
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => addImageLayer(reader.result);
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

   const handleSave = async () => {
     setLoading(true);
     try {
       const canvasJson = fabricCanvas ? fabricCanvas.toJSON(['id', 'name', 'isDynamic', 'bindingKey', 'locked', 'visible']) : {};
       const previewUrl = fabricCanvas ? fabricCanvas.toDataURL({ 
          format: 'jpeg', 
          quality: 0.5, 
          multiplier: 0.5,
          left: 0,
          top: 0,
          width: canvasFormat.width,
          height: canvasFormat.height
       }) : null;
       
       const payload = {
         name: templateName,
         config: { layers, canvasColor, fabricData: canvasJson, canvasFormat },
         preview_url: previewUrl
       };

       if (templateId) {
         const { error } = await supabase.from('dynamic_templates').update(payload).eq('id', templateId);
         if (error) throw error;
         alert('Template updated successfully!');
       } else {
         const { data, error } = await supabase.from('dynamic_templates').insert(payload).select().single();
         if (error) throw error;
         alert('Template saved successfully!');
         navigate(`/builder?id=${data.id}`);
       }
     } catch (err) {
       console.error(err);
       alert('Error saving template: ' + err.message);
     } finally {
       setLoading(false);
     }
   };

   const loadPredefinedTemplate = (template) => {
      if (!template || !template.layers) {
        console.error('Invalid template:', template);
        return;
      }

      // Set template name
      setTemplateName(template.name);
      
      // Set canvas format
      setCanvasFormat(template.format);
      
      // Set canvas background color
      setCanvasColor(template.backgroundColor);
      
      // Convert predefined layers to app layer format
      const convertedLayers = template.layers.map((layer, index) => {
        const baseLayer = {
          id: Date.now() + index,
          type: layer.type === 'rect' ? 'shape' : layer.type,
          name: layer.name,
          x: layer.left || 100,
          y: layer.top || 100,
          width: layer.width || 200,
          height: layer.height || 100,
          isDynamic: layer.isDynamic || false,
          bindingKey: layer.bindingKey || '',
          locked: layer.locked || false,
          visible: layer.visible !== false,
          groupId: undefined,
        };

        if (layer.type === 'text') {
          return {
            ...baseLayer,
            content: layer.text || 'Text',
            style: {
              fontSize: layer.fontSize || 24,
              color: layer.fill || '#000000',
              fontWeight: layer.fontWeight || '400',
              fontStyle: 'normal',
              textAlign: 'left',
              fontFamily: layer.fontFamily || FONTS[0].value,
              backgroundColor: 'transparent',
              borderRadius: 0,
              opacity: 1,
              zIndex: index + 1,
              letterSpacing: '0px',
              lineHeight: 1.2,
              shadow: 'none',
              stroke: 'none',
              strokeWidth: 0,
            }
          };
        } else if (layer.type === 'rect') {
          return {
            ...baseLayer,
            style: {
              backgroundColor: layer.fill || '#E11D48',
              borderRadius: layer.rx || 0,
              opacity: 1,
              zIndex: index + 1,
            }
          };
        } else if (layer.type === 'image') {
          return {
            ...baseLayer,
            imageSrc: layer.src || '/samples/HH30rSibIAAbK_y.jpg',
            style: {
              backgroundColor: 'transparent',
              borderRadius: 0,
              opacity: 1,
              zIndex: index + 1,
              letterSpacing: '0px',
              lineHeight: 1.2,
              shadow: 'none',
              stroke: 'none',
              strokeWidth: 0,
            }
          };
        }

        return baseLayer;
      });

     // Clear existing layers and set new ones
     setLayers(convertedLayers);
     setSelectedLayerId(null);
     
     // Reset canvas
     if (fabricCanvas) {
       fabricCanvas.clear();
       fabricCanvas.backgroundColor = template.backgroundColor;
       fabricCanvas.renderAll();
     }
   };

  const filteredLayers = layerSearch 
    ? layers.filter(l => l.name.toLowerCase().includes(layerSearch.toLowerCase()))
    : layers;

  const leftPanelTabs = [
    { id: 'elements', label: 'Elements', icon: Plus },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'uploads', label: 'Uploads', icon: ImageIcon },
    { id: 'backgrounds', label: 'BG', icon: Palette, testId: 'bg-tab' },
    { id: 'templates', label: 'Templates', icon: Layers },
  ];

  return (
    <div className="h-screen flex flex-col bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white transition-colors duration-300 overflow-hidden font-tamil">
      {/* Header */}
      <header className="h-16 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-6 flex items-center justify-between z-[60] shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-all active:scale-90">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="h-6 w-px bg-neutral-200 dark:bg-neutral-800 mx-2"></div>
          <div className="flex flex-col">
            <input 
              type="text" 
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              data-testid="template-name"
              className="bg-transparent font-black text-lg focus:outline-none focus:text-rose-600 transition-colors uppercase tracking-tighter"
            />
            <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500"></span> Live Builder Mode
            </span>
          </div>
        </div>
        
        {/* Undo/Redo & Tools */}
        <div className="flex items-center gap-2 px-4">
          <button onClick={handleUndo} disabled={historyIndex <= 0} data-testid="undo-btn" className="p-2 text-neutral-500 hover:text-neutral-900 dark:hover:text-white disabled:opacity-30 transition-all rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800">
            <Undo className="w-4 h-4" />
          </button>
          <button onClick={handleRedo} disabled={historyIndex >= history.length - 1} data-testid="redo-btn" className="p-2 text-neutral-500 hover:text-neutral-900 dark:hover:text-white disabled:opacity-30 transition-all rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800">
            <Redo className="w-4 h-4" />
          </button>
          <div className="h-4 w-px bg-neutral-200 dark:bg-neutral-800 mx-1"></div>
          <button onClick={togglePanMode} className={`p-2 transition-all rounded-lg ${panMode ? 'bg-rose-500/10 text-rose-500' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800'}`}>
            <Move className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Format Selector */}
          <div className="relative">
            <button 
              onClick={() => setShowFormatPicker(!showFormatPicker)}
              data-testid="format-selector"
              className="flex items-center gap-2 px-3 py-2 text-neutral-500 font-bold hover:text-neutral-900 dark:hover:text-white transition-all rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              {canvasFormat.icon && <canvasFormat.icon className="w-4 h-4" />}
              <span className="text-xs font-bold">{canvasFormat.name}</span>
              <span className="text-[10px] text-neutral-400">{canvasFormat.width}x{canvasFormat.height}</span>
            </button>
            {showFormatPicker && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowFormatPicker(false)} />
                <div className="absolute right-0 top-full mt-2 w-72 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl shadow-2xl p-3 z-50">
                  <p className="text-[10px] font-black uppercase text-neutral-400 tracking-widest mb-3 px-2">Canvas Format</p>
                  <div className="grid grid-cols-2 gap-2">
                    {CANVAS_FORMATS.map(f => (
                      <button
                        key={f.id}
                        onClick={() => changeCanvasFormat(f)}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                          canvasFormat.id === f.id 
                            ? 'bg-rose-50 dark:bg-rose-500/10 border border-rose-500/30' 
                            : 'hover:bg-neutral-50 dark:hover:bg-neutral-800'
                        }`}
                      >
                        {f.icon && <f.icon className="w-4 h-4 text-neutral-400" />}
                        <div>
                          <p className="text-xs font-bold">{f.name}</p>
                          <p className="text-[10px] text-neutral-400">{f.width} x {f.height}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Preview */}
          <button className="flex items-center gap-2 px-3 py-2 text-neutral-500 font-bold hover:text-neutral-900 dark:hover:text-white transition-all">
              <Eye className="w-4 h-4" />
             <span className="text-xs font-bold">Preview</span>
          </button>

          {/* Export */}
          <div className="relative">
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              disabled={isExporting}
              data-testid="export-btn"
              className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold text-xs transition-all disabled:opacity-50"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Export
            </button>
            {showExportMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowExportMenu(false)} />
                <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl shadow-2xl p-2 z-50" data-testid="export-menu">
                  {[
                    { id: 'png', label: 'PNG', desc: 'Lossless' },
                    { id: 'jpg', label: 'JPG', desc: 'Compressed' },
                    { id: 'svg', label: 'SVG', desc: 'Vector' },
                    { id: 'pdf', label: 'PDF', desc: 'Document' },
                  ].map(item => (
                    <button
                      key={item.id}
                      onClick={() => handleExport(item.id)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors text-left"
                    >
                      <div>
                        <p className="font-bold text-xs">{item.label}</p>
                        <p className="text-[9px] text-neutral-400">{item.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button 
            onClick={handleSave}
            disabled={loading}
            data-testid="save-btn"
            className="flex items-center gap-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-6 py-2.5 rounded-2xl font-black uppercase text-xs tracking-widest transition-all shadow-xl active:scale-95 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel */}
        <aside className="w-72 border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col z-50">
          {/* Left Panel Tabs */}
          <div className="flex border-b border-neutral-200 dark:border-neutral-800">
            {leftPanelTabs.map(tab => (
              <button
                key={tab.id}
                data-testid={tab.testId || `${tab.id}-tab`}
                onClick={() => setLeftPanelTab(tab.id)}
                className={`flex-1 flex flex-col items-center gap-1 py-3 text-[10px] font-black uppercase transition-all ${
                  leftPanelTab === tab.id 
                    ? 'text-rose-600 border-b-2 border-rose-600' 
                    : 'text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {leftPanelTab === 'elements' && (
              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase text-neutral-400 tracking-widest mb-4">Add Elements</p>
                <button onClick={() => addLayer('text')} className="w-full flex items-center gap-4 p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all group">
                  <div className="w-12 h-12 bg-white dark:bg-neutral-800 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                    <Type className="text-rose-600 w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-black">Text Box</p>
                    <p className="text-[9px] text-neutral-400">Add editable text</p>
                  </div>
                </button>
                <button onClick={() => addLayer('shape')} className="w-full flex items-center gap-4 p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all group">
                  <div className="w-12 h-12 bg-white dark:bg-neutral-800 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                    <Square className="text-blue-600 w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-black">Rectangle</p>
                    <p className="text-[9px] text-neutral-400">Add colored shape</p>
                  </div>
                </button>
                <button onClick={handleImageUpload} className="w-full flex items-center gap-4 p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all group">
                  <div className="w-12 h-12 bg-white dark:bg-neutral-800 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                    <ImageIcon className="text-purple-600 w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-black">Upload Image</p>
                    <p className="text-[9px] text-neutral-400">From your device</p>
                  </div>
                </button>
              </div>
            )}

            {leftPanelTab === 'text' && (
              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase text-neutral-400 tracking-widest mb-4">Text Presets</p>
                {[
                  { label: 'Heading', size: 48, weight: '900' },
                  { label: 'Subheading', size: 32, weight: '700' },
                  { label: 'Body Text', size: 20, weight: '400' },
                  { label: 'Caption', size: 14, weight: '400' },
                ].map(preset => (
                  <button
                    key={preset.label}
                    onClick={() => {
                      const layer = {
                        id: Date.now(),
                        type: 'text',
                        name: preset.label,
                        x: 100, y: 100,
                        width: 400, height: preset.size * 1.5,
                        content: preset.label,
                        isDynamic: false, bindingKey: '',
                        locked: false, visible: true, groupId: undefined,
                        style: {
                          fontSize: preset.size, color: '#000', fontWeight: preset.weight,
                          fontStyle: 'normal', textAlign: 'left', fontFamily: FONTS[0].value,
                          backgroundColor: 'transparent', borderRadius: 0, opacity: 1,
                          zIndex: layers.length + 1, letterSpacing: '0px', lineHeight: 1.2,
                          shadow: 'none', stroke: 'none', strokeWidth: 0,
                        }
                      };
                      setLayers(prev => [...prev, layer]);
                      setSelectedLayerId(layer.id);
                    }}
                    className="w-full p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all text-left"
                  >
                    <p style={{ fontSize: Math.min(preset.size, 28), fontWeight: preset.weight }}>{preset.label}</p>
                  </button>
                ))}
              </div>
            )}

            {leftPanelTab === 'uploads' && (
              <div className="space-y-3">
                <button onClick={handleImageUpload} className="w-full p-8 border-2 border-dashed border-neutral-300 dark:border-neutral-700 rounded-2xl hover:border-rose-500 transition-all flex flex-col items-center gap-3">
                  <ImageIcon className="w-8 h-8 text-neutral-400" />
                  <p className="text-xs font-bold text-neutral-400">Upload Image</p>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  {['/samples/HH30rSibIAAbK_y.jpg', '/samples/HH33bZIbsAAuI6_.jpg', '/samples/HH34ldKbkAAjRoD.jpg', '/samples/HH36SleaAAAAcRT.jpg'].map((src, i) => (
                    <button key={i} onClick={() => addImageLayer(src)} className="aspect-square rounded-xl overflow-hidden hover:ring-2 ring-rose-500 transition-all">
                      <img src={src} className="w-full h-full object-cover" alt="" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {leftPanelTab === 'backgrounds' && (
              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase text-neutral-400 tracking-widest mb-4">Canvas Background</p>
                <div className="grid grid-cols-4 gap-2">
                  {['#ffffff', '#000000', '#e11d48', '#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#ec4899', '#06b6d4', '#84cc16', '#f97316'].map(color => (
                    <button
                      key={color}
                      data-testid="bg-color-picker"
                      onClick={() => setCanvasColor(color)}
                      className={`aspect-square rounded-xl border-2 transition-all ${canvasColor === color ? 'border-rose-500 scale-95' : 'border-transparent hover:scale-105'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-3 mt-4">
                  <input data-testid="bg-color-picker" type="color" value={canvasColor} onChange={(e) => setCanvasColor(e.target.value)} className="w-12 h-12 rounded-xl cursor-pointer border-none" />
                  <input data-testid="custom-bg-input" type="text" value={canvasColor} onChange={(e) => setCanvasColor(e.target.value)} className="flex-1 bg-neutral-50 dark:bg-neutral-800 rounded-xl px-4 py-3 text-xs font-bold" />
                </div>
              </div>
            )}

            {leftPanelTab === 'templates' && (
              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase text-neutral-400 tracking-widest mb-4">Predefined Templates</p>
                <div className="grid grid-cols-1 gap-3">
                  {predefinedTemplates.map(template => (
                    <button
                      key={template.id}
                      onClick={() => loadPredefinedTemplate(template)}
                      className="w-full p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all group text-left"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-16 h-16 bg-gradient-to-br from-rose-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                          <Layers className="text-white w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-neutral-900 dark:text-white truncate">{template.name}</p>
                          <p className="text-[10px] text-neutral-400 mt-1 line-clamp-2">{template.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-[9px] font-bold text-neutral-500 bg-neutral-200 dark:bg-neutral-700 px-2 py-0.5 rounded-full">
                              {template.format.width}x{template.format.height}
                            </span>
                            <span className="text-[9px] font-bold text-neutral-500 bg-neutral-200 dark:bg-neutral-700 px-2 py-0.5 rounded-full">
                              {template.layers.length} layers
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {leftPanelTab !== 'layers' && (
              <>
                <div className="h-px bg-neutral-200 dark:bg-neutral-800 my-6" />
                <p className="text-[10px] font-black uppercase text-neutral-400 tracking-widest mb-3">Layers</p>
              </>
            )}

            {/* Layer Search */}
            {layers.length > 3 && (
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input
                  type="text"
                  value={layerSearch}
                  onChange={(e) => setLayerSearch(e.target.value)}
                  data-testid="layer-search"
                  placeholder="Search layers..."
                  className="w-full bg-neutral-50 dark:bg-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold focus:outline-none focus:ring-2 ring-rose-500/30"
                />
              </div>
            )}

            {/* Layers List */}
            {selectedGroupIds.length >= 2 && (
              <div className="flex items-center gap-2 p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-xl mb-2">
                <FolderOpen className="w-4 h-4 text-indigo-500" />
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex-1">{selectedGroupIds.length} selected</span>
                <button onClick={groupSelectedLayers} className="px-3 py-1.5 bg-indigo-500 text-white text-xs font-bold rounded-lg hover:bg-indigo-600 transition-colors">Group</button>
              </div>
            )}

            {filteredLayers.slice().reverse().map((layer) => {
              const isSelected = selectedLayerId === layer.id;
              const isInSelectedGroup = selectedGroupIds.includes(layer.id);
              const isGrouped = !!layer.groupId;
              
              return (
                <div key={layer.id}>
                  {isGrouped && layer.groupId !== filteredLayers.slice().reverse()[filteredLayers.slice().reverse().indexOf(layer) - 1]?.groupId && (
                    <button onClick={() => selectGroup(layer.groupId)} className="w-full flex items-center gap-2 px-3 py-2 mb-1 text-[10px] font-black uppercase tracking-widest text-indigo-500 hover:text-indigo-600 transition-colors">
                      <Folder className="w-3 h-3" /> Group
                    </button>
                  )}
                  
                  <div 
                    onClick={() => toggleLayerSelection(layer.id)}
                    data-testid="layer-item"
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer group mb-1 ${
                      isSelected || isInSelectedGroup 
                        ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-500/50' 
                        : 'bg-white dark:bg-neutral-900 border-neutral-100 dark:border-neutral-800 hover:border-rose-500/20'
                    } ${layer.locked ? 'opacity-60' : ''} ${layer.visible === false ? 'opacity-40' : ''}`}
                  >
                    <div className={`p-1.5 rounded-lg ${layer.type === 'text' ? 'bg-blue-500/10 text-blue-500' : layer.type === 'image' ? 'bg-purple-500/10 text-purple-500' : 'bg-rose-500/10 text-rose-500'}`}>
                        {layer.type === 'text' && <Type className="w-3.5 h-3.5" />}
                       {layer.type === 'image' && <ImageIcon className="w-3.5 h-3.5" />}
                       {layer.type === 'shape' && <Square className="w-3.5 h-3.5" />}
                    </div>
                    <span className="flex-1 font-bold text-xs truncate">{layer.name}</span>
                    
                    <button onClick={(e) => { e.stopPropagation(); toggleVisibility(layer.id); }} data-testid="visibility-btn" className={`p-1 rounded transition-all ${layer.visible === false ? 'text-neutral-400' : 'opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-neutral-600'}`} title={layer.visible === false ? 'Show' : 'Hide'}>
                       {layer.visible === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); toggleLockLayer(layer.id); }} data-testid="lock-btn" className={`p-1 rounded transition-all ${layer.locked ? 'text-amber-500' : 'opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-neutral-600'}`} title={layer.locked ? 'Unlock' : 'Lock'}>
                       {layer.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); deleteLayer(layer.id); }} data-testid="delete-btn" className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 text-red-500 rounded transition-all">
                       <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
            {filteredLayers.length === 0 && (
              <div className="py-12 text-center flex flex-col items-center gap-3">
                 <Layers className="w-8 h-8 text-neutral-300" />
                 <p className="text-xs font-bold text-neutral-400">{layerSearch ? 'No matching layers' : 'No layers yet'}</p>
              </div>
            )}
          </div>
        </aside>

        {/* Center Canvas */}
        <main ref={mainRef} className="flex-1 bg-neutral-100 dark:bg-neutral-950/80 overflow-hidden flex relative">
          <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-white dark:bg-neutral-900 px-6 py-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xl z-40">
             <div className="flex items-center gap-2 px-3 py-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg text-[10px] font-black uppercase" data-testid="canvas-dimensions">
                <Maximize2 className="w-3 h-3 text-rose-500" /> {canvasFormat.width} x {canvasFormat.height} PX
             </div>
             
             <div className="h-4 w-px bg-neutral-200 dark:bg-neutral-800"></div>
             
             <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg p-1">
                <button onClick={() => handleZoom('out')} className="p-1 hover:bg-white dark:hover:bg-neutral-700 rounded-md transition-all"><ZoomOut className="w-4 h-4 text-neutral-500" /></button>
                <button onClick={() => handleZoom('reset')} className="px-2 text-[10px] font-black text-neutral-500 hover:text-neutral-900 dark:hover:text-white w-12 text-center">{Math.round(zoomLevel * 100)}%</button>
                <button onClick={() => handleZoom('in')} className="p-1 hover:bg-white dark:hover:bg-neutral-700 rounded-md transition-all"><ZoomIn className="w-4 h-4 text-neutral-500" /></button>
             </div>

             <div className="h-4 w-px bg-neutral-200 dark:bg-neutral-800"></div>
             <div className="flex items-center gap-1">
                <button onClick={() => { if(panMode) togglePanMode(); }} className={`p-2 rounded-lg transition-colors ${!panMode ? 'bg-neutral-100 dark:bg-neutral-800 text-rose-500' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400'}`}><MousePointer2 className="w-4 h-4" /></button>
                <button onClick={() => { if(!panMode) togglePanMode(); }} className={`p-2 rounded-lg transition-colors ${panMode ? 'bg-neutral-100 dark:bg-neutral-800 text-rose-500' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400'}`}><Move className="w-4 h-4" /></button>
             </div>
          </div>

          <div className="absolute inset-0 w-full h-full">
            <canvas ref={canvasRef} />
          </div>
        </main>

        {/* Right Properties Panel */}
        <aside className="w-96 border-l border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col transition-all overflow-y-auto custom-scrollbar shadow-2xl">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-black uppercase tracking-widest text-xs text-neutral-400">Properties</h3>
              {selectedLayer && (
                <div className="flex gap-1.5">
                   <button onClick={() => toggleVisibility(selectedLayer.id)} className={`p-2 rounded-lg transition-all ${selectedLayer.visible === false ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400'}`} title="Toggle Visibility">
                      {selectedLayer.visible === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                   </button>
                   <button onClick={() => toggleLockLayer(selectedLayer.id)} className={`p-2 rounded-lg transition-all ${selectedLayer.locked ? 'bg-amber-500/10 text-amber-500' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400'}`} title="Lock">
                      {selectedLayer.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                   </button>
                   {selectedLayer.groupId ? (
                     <button data-testid="ungroup-btn" onClick={() => ungroupLayer(selectedLayer.id)} className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-all text-indigo-500" title="Ungroup">
                        <FolderOpen className="w-3.5 h-3.5" />
                     </button>
                   ) : (
                     <button data-testid="group-btn" onClick={() => groupSelectedLayers()} disabled={selectedGroupIds.length < 2} className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-all text-neutral-400 disabled:opacity-30" title="Group">
                        <Folder className="w-3.5 h-3.5" />
                     </button>
                   )}
                   <button data-testid="duplicate-btn" onClick={() => duplicateLayer(selectedLayer.id)} className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-all" title="Duplicate">
                      <Copy className="w-3.5 h-3.5 text-neutral-400" />
                   </button>
                   <button onClick={() => deleteLayer(selectedLayer.id)} className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-all" title="Delete">
                      <Trash2 className="w-3.5 h-3.5" />
                   </button>
                </div>
              )}
            </div>

            {selectedLayer ? (
              <div className="space-y-6">
                {/* Name */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-neutral-400 tracking-widest">Name</label>
                  <input 
                    type="text" 
                    value={selectedLayer.name}
                    onChange={(e) => updateLayer(selectedLayer.id, { name: e.target.value })}
                    data-testid="layer-name-input"
                    className="w-full bg-neutral-50 dark:bg-neutral-800 border-none rounded-xl px-4 py-3 font-bold text-sm focus:ring-2 ring-rose-500/50"
                  />
                </div>

                {/* Position & Size */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-neutral-400 tracking-widest">Position & Size</label>
                  <div className="grid grid-cols-4 gap-2">
                    <div>
                      <label className="text-[9px] text-neutral-500 font-bold">X</label>
                      <input type="number" data-testid="x-input" value={Math.round(selectedLayer.x)} onChange={(e) => updateLayer(selectedLayer.id, { x: parseInt(e.target.value) || 0 })} className="w-full bg-neutral-50 dark:bg-neutral-800 rounded-lg px-3 py-2 text-xs font-bold" />
                    </div>
                    <div>
                      <label className="text-[9px] text-neutral-500 font-bold">Y</label>
                      <input type="number" data-testid="y-input" value={Math.round(selectedLayer.y)} onChange={(e) => updateLayer(selectedLayer.id, { y: parseInt(e.target.value) || 0 })} className="w-full bg-neutral-50 dark:bg-neutral-800 rounded-lg px-3 py-2 text-xs font-bold" />
                    </div>
                    <div>
                      <label className="text-[9px] text-neutral-500 font-bold">W</label>
                      <input type="number" data-testid="width-input" value={Math.round(selectedLayer.width)} onChange={(e) => updateLayer(selectedLayer.id, { width: parseInt(e.target.value) || 0 })} className="w-full bg-neutral-50 dark:bg-neutral-800 rounded-lg px-3 py-2 text-xs font-bold" />
                    </div>
                    <div>
                      <label className="text-[9px] text-neutral-500 font-bold">H</label>
                      <input type="number" data-testid="height-input" value={Math.round(selectedLayer.height)} onChange={(e) => updateLayer(selectedLayer.id, { height: parseInt(e.target.value) || 0 })} className="w-full bg-neutral-50 dark:bg-neutral-800 rounded-lg px-3 py-2 text-xs font-bold" />
                    </div>
                  </div>
                </div>

                {/* Dynamic Binding */}
                <div className="p-3 bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/30 rounded-xl space-y-3">
                   <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black uppercase text-rose-500 tracking-widest flex items-center gap-2"><Database className="w-3 h-3" /> Dynamic Binding</label>
                      <input type="checkbox" data-testid="dynamic-binding-toggle" checked={selectedLayer.isDynamic || false} onChange={(e) => updateLayer(selectedLayer.id, { isDynamic: e.target.checked })} className="accent-rose-500 w-4 h-4" />
                   </div>
                   {selectedLayer.isDynamic && (
                      <input type="text" data-testid="dynamic-binding-input" value={selectedLayer.bindingKey || ''} onChange={(e) => updateLayer(selectedLayer.id, { bindingKey: e.target.value })} placeholder="e.g., headline, subtitle..." className="w-full bg-white dark:bg-neutral-800 border border-rose-200 dark:border-rose-800 rounded-lg px-3 py-2 font-bold text-sm" />
                   )}
                </div>

                {/* Typography */}
                {selectedLayer.type === 'text' && (
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase text-neutral-400 tracking-widest">Typography</label>
                    <select value={selectedLayer.style.fontFamily} onChange={(e) => updateLayerStyle(selectedLayer.id, { fontFamily: e.target.value })} className="w-full bg-neutral-50 dark:bg-neutral-800 border-none rounded-xl px-4 py-3 font-bold text-sm">
                      {FONTS.map(f => <option key={f.value} value={f.value}>{f.name}</option>)}
                    </select>
                    
                    <div className="grid grid-cols-4 gap-2">
                       <button data-testid="bold-btn" onClick={() => updateLayerStyle(selectedLayer.id, { fontWeight: selectedLayer.style.fontWeight === '900' ? 'normal' : '900' })} className={`p-2.5 rounded-lg border transition-all ${selectedLayer.style.fontWeight === '900' ? 'border-rose-500 bg-rose-50 text-rose-600' : 'border-neutral-100 dark:border-neutral-800'}`}>
                          <Bold className="w-4 h-4 mx-auto" />
                       </button>
                       <button data-testid="italic-btn" onClick={() => updateLayerStyle(selectedLayer.id, { fontStyle: selectedLayer.style.fontStyle === 'italic' ? 'normal' : 'italic' })} className={`p-2.5 rounded-lg border transition-all ${selectedLayer.style.fontStyle === 'italic' ? 'border-rose-500 bg-rose-50 text-rose-600' : 'border-neutral-100 dark:border-neutral-800'}`}>
                          <Italic className="w-4 h-4 mx-auto" />
                       </button>
                       <button data-testid="align-center-btn" onClick={() => updateLayerStyle(selectedLayer.id, { textAlign: selectedLayer.style.textAlign === 'left' ? 'center' : selectedLayer.style.textAlign === 'center' ? 'right' : 'left' })} className="p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800">
                          {selectedLayer.style.textAlign === 'left' && <AlignLeft className="w-4 h-4 mx-auto" />}
                          {selectedLayer.style.textAlign === 'center' && <AlignCenter className="w-4 h-4 mx-auto" />}
                          {selectedLayer.style.textAlign === 'right' && <AlignRight className="w-4 h-4 mx-auto" />}
                       </button>
                       <div className="relative">
                          <input data-testid="text-color-picker" type="color" value={selectedLayer.style.color} onChange={(e) => updateLayerStyle(selectedLayer.id, { color: e.target.value })} className="w-full h-full opacity-0 absolute cursor-pointer" />
                          <div className="h-full rounded-lg border border-neutral-100 dark:border-neutral-800 flex items-center justify-center font-black text-xs" style={{ color: selectedLayer.style.color }}>A</div>
                       </div>
                    </div>

                    <div className="space-y-2">
                       <div className="flex justify-between">
                          <label className="text-[9px] font-bold text-neutral-400">Size</label>
                          <span data-testid="font-size-display" className="text-[9px] font-black text-rose-600">{Math.round(selectedLayer.style.fontSize)}px</span>
                       </div>
                       <input data-testid="font-size-slider" type="range" min="8" max="200" value={selectedLayer.style.fontSize} onChange={(e) => updateLayerStyle(selectedLayer.id, { fontSize: parseInt(e.target.value) })} className="w-full accent-rose-500 h-1 bg-neutral-100 dark:bg-neutral-800 rounded-full appearance-none" />
                    </div>

                    <div className="space-y-2">
                       <div className="flex justify-between">
                          <label className="text-[9px] font-bold text-neutral-400">Line Height</label>
                          <span data-testid="line-height-display" className="text-[9px] font-black text-rose-600">{selectedLayer.style.lineHeight || 1.2}</span>
                       </div>
                       <input data-testid="line-height-slider" type="range" min="0.5" max="3" step="0.1" value={selectedLayer.style.lineHeight || 1.2} onChange={(e) => updateLayerStyle(selectedLayer.id, { lineHeight: parseFloat(e.target.value) })} className="w-full accent-rose-500 h-1 bg-neutral-100 dark:bg-neutral-800 rounded-full appearance-none" />
                    </div>

                    <div className="space-y-2">
                       <div className="flex justify-between">
                          <label className="text-[9px] font-bold text-neutral-400">Letter Spacing</label>
                          <span data-testid="letter-spacing-display" className="text-[9px] font-black text-rose-600">{selectedLayer.style.letterSpacing || '0px'}</span>
                       </div>
                       <input data-testid="letter-spacing-slider" type="range" min="-5" max="50" value={parseInt(selectedLayer.style.letterSpacing) || 0} onChange={(e) => updateLayerStyle(selectedLayer.id, { letterSpacing: `${e.target.value}px` })} className="w-full accent-rose-500 h-1 bg-neutral-100 dark:bg-neutral-800 rounded-full appearance-none" />
                    </div>

                    <div className="space-y-2">
                       <label className="text-[9px] font-bold text-neutral-400">Text Shadow</label>
                       <select value={selectedLayer.style.shadow || 'none'} onChange={(e) => updateLayerStyle(selectedLayer.id, { shadow: e.target.value })} className="w-full bg-neutral-50 dark:bg-neutral-800 rounded-lg px-3 py-2 text-xs font-bold">
                         <option value="none">None</option>
                         <option value="0 2px 4px rgba(0,0,0,0.3)">Small</option>
                         <option value="0 4px 8px rgba(0,0,0,0.4)">Medium</option>
                         <option value="0 8px 16px rgba(0,0,0,0.5)">Large</option>
                       </select>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[9px] font-bold text-neutral-400">Text Stroke</label>
                       <div className="flex gap-2">
                         <input type="color" value={selectedLayer.style.stroke === 'none' ? '#000000' : selectedLayer.style.stroke} onChange={(e) => updateLayerStyle(selectedLayer.id, { stroke: e.target.value })} className="w-10 h-8 rounded-lg cursor-pointer border-none" />
                         <input type="number" min="0" max="20" value={selectedLayer.style.strokeWidth || 0} onChange={(e) => updateLayerStyle(selectedLayer.id, { strokeWidth: parseInt(e.target.value) || 0 })} className="flex-1 bg-neutral-50 dark:bg-neutral-800 rounded-lg px-3 py-2 text-xs font-bold" />
                       </div>
                    </div>
                  </div>
                )}

                {/* Image Filters */}
                {selectedLayer.type === 'image' && (
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase text-neutral-400 tracking-widest flex items-center gap-2"><Sliders className="w-3 h-3" /> Image Adjustments</label>
                    <div className="space-y-2">
                       <div className="flex justify-between">
                          <label className="text-[9px] font-bold text-neutral-400 flex items-center gap-1"><Sun className="w-3 h-3" /> Brightness</label>
                          <span data-testid="brightness-display" className="text-[9px] font-black text-rose-600">{imageFilters.brightness}</span>
                       </div>
                       <input data-testid="brightness-slider" type="range" min="-100" max="100" value={imageFilters.brightness} onChange={(e) => setImageFilters(prev => ({ ...prev, brightness: parseInt(e.target.value) }))} className="w-full accent-rose-500 h-1 bg-neutral-100 dark:bg-neutral-800 rounded-full appearance-none" />
                    </div>
                    <div className="space-y-2">
                       <div className="flex justify-between">
                          <label className="text-[9px] font-bold text-neutral-400 flex items-center gap-1"><Contrast className="w-3 h-3" /> Contrast</label>
                          <span data-testid="contrast-display" className="text-[9px] font-black text-rose-600">{imageFilters.contrast}</span>
                       </div>
                       <input data-testid="contrast-slider" type="range" min="-100" max="100" value={imageFilters.contrast} onChange={(e) => setImageFilters(prev => ({ ...prev, contrast: parseInt(e.target.value) }))} className="w-full accent-rose-500 h-1 bg-neutral-100 dark:bg-neutral-800 rounded-full appearance-none" />
                    </div>
                    <div className="space-y-2">
                       <div className="flex justify-between">
                          <label className="text-[9px] font-bold text-neutral-400 flex items-center gap-1"><Crop className="w-3 h-3" /> Blur</label>
                          <span data-testid="blur-display" className="text-[9px] font-black text-rose-600">{imageFilters.blur}</span>
                       </div>
                       <input data-testid="blur-slider" type="range" min="0" max="20" value={imageFilters.blur} onChange={(e) => setImageFilters(prev => ({ ...prev, blur: parseInt(e.target.value) }))} className="w-full accent-rose-500 h-1 bg-neutral-100 dark:bg-neutral-800 rounded-full appearance-none" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-bold text-neutral-400">Border Radius</label>
                       <input data-testid="border-radius-slider" type="range" min="0" max="500" value={selectedLayer.style.borderRadius} onChange={(e) => updateLayerStyle(selectedLayer.id, { borderRadius: parseInt(e.target.value) })} className="w-full accent-rose-500 h-1 bg-neutral-100 dark:bg-neutral-800 rounded-full appearance-none" />
                    </div>
                  </div>
                )}

                {/* Shape Styles */}
                {selectedLayer.type === 'shape' && (
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase text-neutral-400 tracking-widest">Shape</label>
                    <div className="flex items-center gap-3">
                       <input type="color" value={selectedLayer.style.backgroundColor} onChange={(e) => updateLayerStyle(selectedLayer.id, { backgroundColor: e.target.value })} className="w-12 h-12 rounded-xl cursor-pointer border-none" />
                       <div className="flex-1">
                          <label className="text-[9px] font-bold text-neutral-400">Border Radius</label>
                          <input type="range" min="0" max="500" value={selectedLayer.style.borderRadius} onChange={(e) => updateLayerStyle(selectedLayer.id, { borderRadius: parseInt(e.target.value) })} className="w-full accent-rose-500 h-1 bg-neutral-100 dark:bg-neutral-800 rounded-full appearance-none" />
                       </div>
                    </div>
                  </div>
                )}

                {/* Appearance */}
                <div className="space-y-4 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                   <label className="text-[10px] font-black uppercase text-neutral-400 tracking-widest">Appearance</label>
                   <div className="flex items-center gap-4">
                      <div className="flex-1">
                         <div className="flex justify-between mb-1">
                            <label className="text-[9px] font-bold text-neutral-400">Opacity</label>
                            <span className="text-[9px] font-black text-rose-600">{Math.round(selectedLayer.style.opacity * 100)}%</span>
                         </div>
                         <input type="range" min="0" max="1" step="0.05" value={selectedLayer.style.opacity} onChange={(e) => updateLayerStyle(selectedLayer.id, { opacity: parseFloat(e.target.value) })} className="w-full accent-rose-500 h-1 bg-neutral-100 dark:bg-neutral-800 rounded-full appearance-none" />
                      </div>
                   </div>
                   <div className="flex items-center justify-between py-3 bg-neutral-50 dark:bg-neutral-800 rounded-xl px-4">
                      <span className="text-[10px] font-black uppercase text-neutral-400 tracking-widest">Z-Index</span>
                      <div className="flex gap-1.5">
                        <button onClick={() => updateLayerStyle(selectedLayer.id, { zIndex: selectedLayer.style.zIndex + 1 })} className="p-2 hover:bg-white dark:hover:bg-neutral-700 rounded-lg transition-all"><ChevronUp className="w-3.5 h-3.5" /></button>
                        <button onClick={() => updateLayerStyle(selectedLayer.id, { zIndex: Math.max(0, selectedLayer.style.zIndex - 1) })} className="p-2 hover:bg-white dark:hover:bg-neutral-700 rounded-lg transition-all"><ChevronDown className="w-3.5 h-3.5" /></button>
                      </div>
                   </div>
                </div>
              </div>
            ) : (
              <div className="py-16 text-center space-y-4">
                 <div className="w-20 h-20 bg-neutral-50 dark:bg-neutral-800 rounded-3xl flex items-center justify-center mx-auto">
                    <MousePointer2 className="w-8 h-8 text-neutral-300" />
                 </div>
                 <h4 className="font-black uppercase tracking-tighter text-sm">No Element Selected</h4>
                 <p className="text-[10px] text-neutral-400 font-bold max-w-[180px] mx-auto">Select an element to edit its properties</p>
              </div>
            )}

            {/* Canvas Settings */}
            <div className="mt-8 pt-8 border-t border-neutral-100 dark:border-neutral-800">
               <h3 className="font-black uppercase tracking-widest text-[10px] text-neutral-400 mb-4">Canvas</h3>
               <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-800 rounded-xl">
                     <div>
                        <p className="text-[10px] font-black uppercase tracking-widest">Background</p>
                        <p className="text-[9px] text-neutral-400">{canvasColor}</p>
                     </div>
                     <input type="color" value={canvasColor} onChange={(e) => setCanvasColor(e.target.value)} className="w-10 h-10 rounded-lg cursor-pointer border-none" />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-800 rounded-xl">
                     <div>
                        <p className="text-[10px] font-black uppercase tracking-widest">Format</p>
                        <p className="text-[9px] text-neutral-400">{canvasFormat.width} x {canvasFormat.height}</p>
                     </div>
                     <button onClick={() => setShowFormatPicker(true)} className="p-2 hover:bg-white dark:hover:bg-neutral-700 rounded-lg transition-all"><Maximize2 className="w-4 h-4" /></button>
                  </div>
               </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
