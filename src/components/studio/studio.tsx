import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ArrowDownToLine, ArrowLeft, ArrowRight, Check, ChevronDown, CircleHelp, FolderHeart, ImagePlus, Layers2, Loader2, Move, Plus, RotateCcw, Save, Shirt, SlidersHorizontal, Trash2, Undo2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ModelStage } from './model-stage';
import { sampleCatalog } from '@/lib/studio/catalog';
import { emptyOutfit, selectGarment, positionGarment, clearLook, defaultPosition } from '@/lib/studio/outfit';
import type { Category, Garment, Model, Outfit, Position, SavedOutfit, UploadedAsset } from '@/lib/studio/outfit';
import { loadStudio, saveStudioOutfit, deleteStudioOutfit, uploadStudioAsset } from '@/lib/studio/studio.functions';

const categoryNames: Record<Category, string> = { shirts: 'Tops', pants: 'Bottoms', shoes: 'Footwear' };
const fullNames: Record<Category, string> = { shirts: 'Shirts & hoodies', pants: 'Jeans & pants', shoes: 'Shoes & sneakers' };
function getCollectionKey() {
  const stored = localStorage.getItem('anomie-collection-key');
  if (stored && /^[a-f0-9]{64}$/.test(stored)) return stored;
  const key = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
  localStorage.setItem('anomie-collection-key', key);
  return key;
}
export function Studio() {
  const [outfit, setOutfit] = useState<Outfit>(emptyOutfit);
  const [history, setHistory] = useState<Outfit[]>([]);
  const [category, setCategory] = useState<Category>('shirts');
  const [saved, setSaved] = useState<SavedOutfit[]>([]);
  const [assets, setAssets] = useState<UploadedAsset[]>([]);
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [gallery, setGallery] = useState(false);
  const [saveDialog, setSaveDialog] = useState(false);
  const [uploadDialog, setUploadDialog] = useState(false);
  const [help, setHelp] = useState(false);
  const [name, setName] = useState('');
  const [uploadName, setUploadName] = useState('');
  const [uploadImage, setUploadImage] = useState('');
  const [uploadType, setUploadType] = useState<Category | 'model'>('shirts');
  const [uploadModel, setUploadModel] = useState<Model>('male');
  const [aligned, setAligned] = useState(false);
  const [showAdjust, setShowAdjust] = useState(false);
  const uploadInput = useRef<HTMLInputElement>(null);
  const loadFn = useServerFn(loadStudio);
  const saveFn = useServerFn(saveStudioOutfit);
  const deleteFn = useServerFn(deleteStudioOutfit);
  const uploadFn = useServerFn(uploadStudioAsset);
  useEffect(() => {
    let alive = true;
    async function init() {
      try {
        const collectionKey = getCollectionKey();
        setKey(collectionKey);
        const data = await loadFn({ data: { key: collectionKey } });
        if (alive) { setSaved(data.outfits); setAssets(data.assets); }
      } catch { if (alive) setMessage('Your image library could not be loaded. Refresh to try again.'); }
      finally { if (alive) setLoading(false); }
    }
    void init();
    return () => { alive = false; };
  }, []);
  const look = outfit.looks[outfit.model];
  const selection = look[category];
  const items: (Garment & { color?: string })[] = [...assets.filter(asset => asset.category !== 'model').map(asset => ({ ...asset, category: asset.category as Category, sample: false })), ...sampleCatalog].filter(item => item.model === outfit.model && item.category === category);
  function remember() { setHistory(previous => [...previous.slice(-39), structuredClone(outfit)]); }
  function update(next: Outfit) { remember(); setOutfit(next); setMessage(''); }
  function choose(item: Garment | null) { update(selectGarment(outfit, category, item)); if (category === 'pants' || (item && !item.aligned)) setShowAdjust(true); }
  function position(position: Position, keepHistory = true) { if (keepHistory) remember(); setOutfit(previous => positionGarment(previous, category, position)); }
  function switchModel(model: Model) {
    const photo = assets.find(asset => asset.category === 'model' && asset.model === model);
    update({ ...outfit, model, modelImages: { ...outfit.modelImages, [model]: outfit.modelImages[model] ?? photo?.image ?? null } });
  }
  function openUpload(type: Category | 'model') { setUploadType(type); setUploadModel(outfit.model); setUploadImage(''); setUploadName(''); setAligned(false); setUploadDialog(true); }
  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { setMessage('Choose a PNG, JPEG, or WebP image.'); return; }
    if (file.size > 2_000_000) { setMessage('Choose an image smaller than 2 MB.'); return; }
    if (uploadType !== 'model' && file.type === 'image/jpeg') { setMessage('Garments need a transparent PNG or WebP, not JPEG.'); return; }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === 'string') { setUploadImage(reader.result); setUploadName(file.name.replace(/\.[^.]+$/, '').slice(0, 80)); setMessage(''); } };
    reader.onerror = () => setMessage('This image could not be read. Choose another file.');
    reader.readAsDataURL(file);
  }
  async function upload() {
    if (!key || !uploadImage || !uploadName.trim()) return;
    setBusy(true);
    try {
      const asset = await uploadFn({ data: { key, name: uploadName.trim(), model: uploadModel, category: uploadType, image: uploadImage, aligned } });
      setAssets(previous => [asset, ...previous]);
      if (uploadType === 'model') update({ ...outfit, model: uploadModel, modelImages: { ...outfit.modelImages, [uploadModel]: asset.image } });
      else if (uploadModel === outfit.model) { update(selectGarment(outfit, uploadType, { ...asset, category: uploadType, sample: false })); setCategory(uploadType); setShowAdjust(true); }
      setUploadDialog(false); setMessage(`${asset.name} added to your library.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'The image could not be saved. Please try again.'); }
    finally { setBusy(false); }
  }
  async function save() {
    if (!key || !name.trim()) return;
    setBusy(true);
    try {
      const result = await saveFn({ data: { key, name: name.trim(), outfit } });
      setSaved(previous => [result, ...previous]); setSaveDialog(false); setMessage(`“${result.name}” saved to your looks.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Your look could not be saved.'); }
    finally { setBusy(false); }
  }
  async function remove(id: string) {
    setBusy(true);
    try { await deleteFn({ data: { key, id } }); setSaved(previous => previous.filter(item => item.id !== id)); }
    catch { setMessage('Your look could not be deleted. Please try again.'); }
    finally { setBusy(false); }
  }
  const count = Object.values(look).filter(layer => layer.item).length;
  return <div className="studio-app">
    <header className="site-header"><a href="/" className="brand" aria-label="ANOMIE home">ANOMIE<span>_ENT</span><span className="brand-dot">®</span></a><nav aria-label="Studio navigation"><span className="nav-current">TRY-ON STUDIO</span><Button variant="ghost" onClick={() => setGallery(true)} className="saved-nav"><FolderHeart /> <span>Saved looks</span><span className="nav-count">{saved.length.toString().padStart(2, '0')}</span></Button></nav><span className="header-edition">INDEPENDENT BY DESIGN.</span></header>
    <main className="studio-main">
      <div className="page-intro"><div><div className="eyebrow"><span className="status-dot" /> THE ANOMIE EXPERIENCE</div><h1>THE STYLE STUDIO<span className="title-period">.</span></h1></div><div className="intro-note"><span>YOUR LOOK. YOUR WAY.</span><span>COLLECTION 001 / ESSENTIALS</span></div></div>
      <div className="workspace">
        <section className="preview-panel" aria-label="Model preview">
          <div className="preview-header"><div className="model-toggle" aria-label="Select model">{(['male', 'female'] as const).map(model => <Button key={model} variant={outfit.model === model ? 'default' : 'ghost'} aria-pressed={outfit.model === model} onClick={() => switchModel(model)}>{model === 'male' ? 'Male' : 'Female'}<span className="model-index">{model === 'male' ? '01' : '02'}</span></Button>)}</div><Button size="icon" variant="ghost" title="Upload model photo" aria-label="Upload model photo" onClick={() => openUpload('model')}><ImagePlus /></Button></div>
          <ModelStage outfit={outfit} active={category} onDragStart={remember} onPosition={p => position(p, false)} />
          <div className="preview-tools"><span><Layers2 size={14} /> {count.toString().padStart(2, '0')} LAYERS</span><div><Button size="icon" variant="ghost" title="Undo" aria-label="Undo" disabled={!history.length} onClick={() => { const previous = history.at(-1); if (previous) { setOutfit(previous); setHistory(h => h.slice(0, -1)); } }}><Undo2 /></Button><Button size="icon" variant="ghost" title="Reset outfit and positioning" aria-label="Reset outfit" onClick={() => update(clearLook(outfit))}><RotateCcw /></Button><span className="tool-divider" /><Button size="icon" variant="ghost" title="Studio asset details" aria-label="Studio asset details" onClick={() => setHelp(true)}><CircleHelp /></Button></div></div>
          {!outfit.modelImages[outfit.model] && <div className="model-notice"><span>YOUR MODEL, NEXT.</span><Button variant="link" size="sm" onClick={() => openUpload('model')}>Add model photo <ArrowRight /></Button></div>}
        </section>
        <section className="wardrobe" aria-label="Clothing selection">
          <div className="wardrobe-heading"><div><span className="eyebrow">THE WARDROBE</span><h2>Make it yours.</h2></div><span className="model-label">{outfit.model.toUpperCase()} <ChevronDown size={12} /></span></div>
          <div className="category-tabs" role="tablist" aria-label="Clothing categories">{(['shirts', 'pants', 'shoes'] as const).map(cat => <Button key={cat} variant="ghost" role="tab" aria-selected={category === cat} className={category === cat ? 'active' : ''} onClick={() => { setCategory(cat); setShowAdjust(cat === 'pants'); }}>{categoryNames[cat]}<span>{(sampleCatalog.filter(i => i.model === outfit.model && i.category === cat).length + assets.filter(a => a.model === outfit.model && a.category === cat).length).toString().padStart(2, '0')}</span></Button>)}</div>
          <div className="catalog-heading"><h3>{fullNames[category]}</h3><Button variant="ghost" size="sm" onClick={() => openUpload(category)}><Plus /> Upload</Button></div>
          <div className="product-grid">
            <Button variant="product" className={`product-card no-item ${!selection.item ? 'selected' : ''}`} aria-pressed={!selection.item} onClick={() => choose(null)}><div className="product-art none-art">{category === 'shoes' ? <span className="sock-pair">▱ ▱</span> : <Shirt size={35} strokeWidth={1} />}<span className="product-check">{!selection.item && <Check size={12} />}</span></div><div className="product-details"><strong>{category === 'shoes' ? 'Just socks' : category === 'shirts' ? 'Original top' : 'Original bottoms'}</strong><span>Model default</span></div></Button>
            {items.map(item => <Button key={item.id} variant="product" className={`product-card ${selection.item?.id === item.id ? 'selected' : ''}`} aria-pressed={selection.item?.id === item.id} aria-label={`Select ${item.name} ${item.color ?? 'uploaded'}`} onClick={() => choose(item)}><div className={`product-art ${category} ${item.aligned ? 'pose-art' : 'cutout-art'}`}><img src={item.image} alt={item.name} loading="lazy" onError={event => { event.currentTarget.hidden = true; }} /><span className="sample-tag">{item.sample ? 'SAMPLE' : 'YOUR UPLOAD'}</span><span className="product-check">{selection.item?.id === item.id && <Check size={12} />}</span></div><div className="product-details"><strong>{item.name}</strong><span>{item.color ?? 'Custom garment'}</span></div></Button>)}
            <Button variant="product" className="upload-tile" onClick={() => openUpload(category)}><Plus size={22} strokeWidth={1} /><strong>Add your own</strong><span>Transparent PNG / WebP</span></Button>
          </div>
          {selection.item && <div className="adjust-section"><Button variant="ghost" className="adjust-heading" onClick={() => setShowAdjust(!showAdjust)} aria-expanded={showAdjust}><SlidersHorizontal /> Adjust {categoryNames[category].toLowerCase()}<ChevronDown /></Button>{showAdjust && <div className="adjust-controls"><div className="adjust-label"><Move size={13} /><span>Position</span><Button size="sm" variant="link" onClick={() => position(defaultPosition())}>Reset</Button></div><div className="position-inputs">{(['x', 'y'] as const).map(axis => <label key={axis}>{axis.toUpperCase()}<input aria-label={`${categoryNames[category]} ${axis} position`} type="number" min={-100} max={100} value={Math.round(selection.position[axis])} onChange={e => position({ ...selection.position, [axis]: Math.max(-100, Math.min(100, Number(e.target.value))) })} /><span>%</span></label>)}</div><label className="range-label"><span>Size</span><input aria-label={`${categoryNames[category]} size`} type="range" min="20" max="250" value={Math.round(selection.position.scale * 100)} onChange={e => position({ ...selection.position, scale: Number(e.target.value) / 100 })} /><output>{Math.round(selection.position.scale * 100)}%</output></label><label className="range-label"><span>Rotate</span><input aria-label={`${categoryNames[category]} rotation`} type="range" min="-180" max="180" value={selection.position.rotation} onChange={e => position({ ...selection.position, rotation: Number(e.target.value) })} /><output>{selection.position.rotation}°</output></label></div>}</div>}
          <div className="sample-note"><span className="status-dot hollow" /> Sample garments · Your collection is coming.</div>
        </section>
      </div>
      <section className="look-summary" aria-label="Current outfit"><div className="look-heading"><span className="eyebrow">YOUR CURRENT LOOK</span><strong>{count ? `${count} pieces. One statement.` : 'A fresh canvas.'}</strong></div><div className="look-pieces">{(['shirts', 'pants', 'shoes'] as const).map(cat => <div key={cat}><span>{categoryNames[cat]}</span><strong>{look[cat].item?.name ?? (cat === 'shoes' ? 'Socks' : 'Original')}</strong></div>)}</div><div className="look-actions"><Button variant="ghost" size="sm" onClick={() => update(clearLook(outfit))} disabled={!count}><X /> Clear</Button><Button onClick={() => { setName(`Look ${String(saved.length + 1).padStart(2, '0')}`); setSaveDialog(true); }} disabled={!key || loading} className="save-button"><Save /> Save look <ArrowRight /></Button></div></section>
      <p className="studio-feedback" role="status">{message || (loading ? 'Opening your private image library…' : '')}</p>
      <footer className="site-footer"><span>ANOMIE_ENT © 2026</span><span>NOT FOR EVERYONE. MADE FOR YOU.</span><span>VIRTUAL TRY-ON STUDIO <ArrowDownToLine size={12} /></span></footer>
    </main>
    <Dialog open={saveDialog} onOpenChange={setSaveDialog}><DialogContent><DialogTitle>Keep this look.</DialogTitle><DialogDescription>Saved privately to this browser’s collection.</DialogDescription><form onSubmit={e => { e.preventDefault(); void save(); }}><label className="field-label">Look name<input autoFocus maxLength={80} value={name} onChange={e => setName(e.target.value)} required /></label><Button className="dialog-submit" type="submit" disabled={busy || !name.trim()}>{busy ? <Loader2 className="animate-spin" /> : <Save />} Save outfit</Button></form>{message && <p role="status" className="dialog-message">{message}</p>}</DialogContent></Dialog>
    <Dialog open={gallery} onOpenChange={setGallery}><DialogContent className="gallery-dialog"><DialogTitle>Your saved looks<span className="gallery-count">{saved.length.toString().padStart(2, '0')}</span></DialogTitle><DialogDescription>Your private ANOMIE collection, saved in this browser.</DialogDescription>{!saved.length ? <div className="gallery-empty"><FolderHeart size={36} strokeWidth={1} /><h3>A collection starts with one look.</h3><Button variant="outline" onClick={() => setGallery(false)}>Back to the studio <ArrowRight /></Button></div> : <div className="gallery-grid">{saved.map(item => <article key={item.id} className="saved-look"><ModelStage outfit={item.outfit} compact /><div className="saved-look-info"><h3>{item.name}</h3><span>{item.outfit.model} / {new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span><div><Button variant="outline" size="sm" onClick={() => { update(structuredClone(item.outfit)); setGallery(false); setMessage(`“${item.name}” restored.`); }}>Wear look <ArrowRight /></Button><Button variant="ghost" size="icon" title={`Delete ${item.name}`} aria-label={`Delete ${item.name}`} disabled={busy} onClick={() => void remove(item.id)}><Trash2 /></Button></div></div></article>)}</div>}{message && <p role="status" className="dialog-message">{message}</p>}</DialogContent></Dialog>
    <Dialog open={uploadDialog} onOpenChange={setUploadDialog}><DialogContent><DialogTitle>{uploadType === 'model' ? 'Bring your model.' : 'Expand your wardrobe.'}</DialogTitle><DialogDescription>{uploadType === 'model' ? 'Your original model photo. PNG, JPEG, or WebP up to 2 MB.' : 'Prepared transparent PNG or WebP, up to 2 MB. Saved for future sessions.'}</DialogDescription><form onSubmit={e => { e.preventDefault(); void upload(); }}><div className="upload-fields"><label className="field-label">Model<select value={uploadModel} onChange={e => setUploadModel(e.target.value as Model)}><option value="male">Male</option><option value="female">Female</option></select></label><label className="field-label">Category<select value={uploadType} onChange={e => { setUploadType(e.target.value as Category | 'model'); setUploadImage(''); }}><option value="shirts">Shirts & hoodies</option><option value="pants">Jeans & pants</option><option value="shoes">Shoes</option><option value="model">Model photograph</option></select></label></div><input ref={uploadInput} className="sr-only" type="file" accept={uploadType === 'model' ? 'image/png,image/jpeg,image/webp' : 'image/png,image/webp'} onChange={readFile} /><Button type="button" variant="outline" className="file-drop" onClick={() => uploadInput.current?.click()}>{uploadImage ? <img src={uploadImage} alt="Image upload preview" /> : <><ImagePlus size={28} /><span>Choose an image</span><span className="file-drop-small">PNG / {uploadType === 'model' ? 'JPEG / ' : ''}WEBP · MAX 2 MB</span></>}</Button>{uploadImage && <><label className="field-label">Image name<input maxLength={80} value={uploadName} onChange={e => setUploadName(e.target.value)} required /></label>{uploadType !== 'model' && <label className="checkbox-label"><input type="checkbox" checked={aligned} onChange={e => setAligned(e.target.checked)} />Full-canvas, pose-aligned garment</label>}</>}<Button className="dialog-submit" type="submit" disabled={!uploadImage || !uploadName.trim() || busy || !key}>{busy ? <Loader2 className="animate-spin" /> : <Plus />} Add to library</Button></form>{message && <p role="status" className="dialog-message">{message}</p>}</DialogContent></Dialog>
    <Dialog open={help} onOpenChange={setHelp}><DialogContent><DialogTitle>Your models. Your garments.</DialogTitle><DialogDescription>Production asset requirements</DialogDescription><div className="help-copy"><p>The ANOMIE model photos IMG_5319.jpeg and IMG_5320.jpeg have not been supplied yet. The studio currently uses clearly labeled sample mannequins and sample garments.</p><p>Each model needs its own transparent clothing images, prepared for that model’s exact pose. Full-canvas garments share the model image’s proportions; cutout uploads can be positioned manually. There is no automatic body fitting.</p><p>Uploads and looks are kept privately for this browser. Clearing browser data removes access to this collection.</p></div><Button onClick={() => { setHelp(false); openUpload('model'); }}><ImagePlus /> Add a model photo</Button></DialogContent></Dialog>
  </div>;
}
