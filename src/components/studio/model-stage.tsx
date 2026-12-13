import { useRef, type PointerEvent } from 'react';
import { ImageOff } from 'lucide-react';
import { modelPlaceholders } from '@/lib/studio/catalog';
import type { Outfit, Category, Position } from '@/lib/studio/outfit';

export function ModelStage({ outfit, active, onPosition, onDragStart, compact = false }: { outfit: Outfit; active?: Category; onPosition?: (position: Position) => void; onDragStart?: () => void; compact?: boolean }) {
  const scene = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; initial: Position } | null>(null);
  const look = outfit.looks[outfit.model];
  const image = outfit.modelImages[outfit.model] ?? modelPlaceholders[outfit.model];
  const start = (event: PointerEvent<HTMLDivElement>) => {
    if (!active || !look[active].item || !onPosition || !scene.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, initial: look[active].position };
    onDragStart?.();
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = scene.current?.getBoundingClientRect();
    if (!drag.current || !bounds || !onPosition) return;
    onPosition({ ...drag.current.initial, x: Math.max(-100, Math.min(100, drag.current.initial.x + (event.clientX - drag.current.x) / bounds.width * 100)), y: Math.max(-100, Math.min(100, drag.current.initial.y + (event.clientY - drag.current.y) / bounds.height * 100)) });
  };
  return <div className={`model-stage ${compact ? 'compact-stage' : ''}`}>
    {!compact && <><span className="stage-corner top-left" /><span className="stage-corner top-right" /><span className="stage-corner bottom-left" /><span className="stage-corner bottom-right" /><div className="stage-wordmark" aria-hidden="true">ANOMIE</div></>}
    <div ref={scene} className={`model-scene ${active && look[active].item ? 'is-editable' : ''}`} onPointerDown={start} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
      <img className="base-model" src={image} alt={`${outfit.model === 'male' ? 'Male' : 'Female'} ${outfit.modelImages[outfit.model] ? 'ANOMIE model' : 'sample mannequin — model photo pending'}`} draggable={false} onError={event => { if (event.currentTarget.src !== new URL(modelPlaceholders[outfit.model], window.location.origin).href) event.currentTarget.src = modelPlaceholders[outfit.model]; }} />
      {(['pants', 'shirts', 'shoes'] as const).map(category => {
        const layer = look[category];
        if (!layer.item) return null;
        const p = layer.position;
        return <div key={`${category}-${layer.item.id}`} className={`clothing-layer ${category} ${layer.item.aligned ? 'aligned-layer' : 'cutout-layer'}`} data-layer={category} data-item={layer.item.id} style={{ transform: `translate(${p.x}%, ${p.y}%) scale(${p.scale}) rotate(${p.rotation}deg)` }}>
          <img src={layer.item.image} alt={layer.item.name} draggable={false} onError={event => { event.currentTarget.hidden = true; event.currentTarget.parentElement?.classList.add('missing-layer'); }} />
          <span className="layer-error"><ImageOff size={18} /> Image unavailable</span>
        </div>;
      })}
    </div>
    {!compact && <div className="stage-caption"><span className="small-cross">+</span><span>{outfit.modelImages[outfit.model] ? 'ANOMIE_ENT MODEL' : 'SAMPLE MANNEQUIN · PHOTO PENDING'}</span><span className="small-cross">+</span></div>}
  </div>;
}
