import { z } from 'zod';
export const modelSchema = z.enum(['male', 'female']);
export const categorySchema = z.enum(['shirts', 'pants', 'shoes']);
export type Model = z.infer<typeof modelSchema>;
export type Category = z.infer<typeof categorySchema>;
export const imageSchema = z.string().max(3_000_000).refine(value => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value) || value.startsWith('/__l5e/assets-v1/'), 'Use a PNG, JPEG, or WebP image.');
export const garmentSchema = z.object({ id: z.string().max(100), name: z.string().min(1).max(80), model: modelSchema, category: categorySchema, image: imageSchema, sample: z.boolean(), aligned: z.boolean() });
export type Garment = z.infer<typeof garmentSchema>;
export const positionSchema = z.object({ x: z.number().min(-100).max(100), y: z.number().min(-100).max(100), scale: z.number().min(.2).max(2.5), rotation: z.number().min(-180).max(180) });
export type Position = z.infer<typeof positionSchema>;
export const defaultPosition = (): Position => ({ x: 0, y: 0, scale: 1, rotation: 0 });
const layerSchema = z.object({ item: garmentSchema.nullable(), position: positionSchema });
const lookSchema = z.object({ shirts: layerSchema, pants: layerSchema, shoes: layerSchema });
export const outfitSchema = z.object({ model: modelSchema, looks: z.object({ male: lookSchema, female: lookSchema }), modelImages: z.object({ male: imageSchema.nullable(), female: imageSchema.nullable() }) });
export type Outfit = z.infer<typeof outfitSchema>;
const emptyLook = () => ({ shirts: { item: null, position: defaultPosition() }, pants: { item: null, position: defaultPosition() }, shoes: { item: null, position: defaultPosition() } });
export const emptyOutfit = (): Outfit => ({ model: 'male', looks: { male: emptyLook(), female: emptyLook() }, modelImages: { male: null, female: null } });
export function selectGarment(outfit: Outfit, category: Category, item: Garment | null): Outfit {
  if (item && (item.category !== category || item.model !== outfit.model)) return outfit;
  return { ...outfit, looks: { ...outfit.looks, [outfit.model]: { ...outfit.looks[outfit.model], [category]: { item, position: defaultPosition() } } } };
}
export function positionGarment(outfit: Outfit, category: Category, position: Position): Outfit {
  return { ...outfit, looks: { ...outfit.looks, [outfit.model]: { ...outfit.looks[outfit.model], [category]: { ...outfit.looks[outfit.model][category], position } } } };
}
export function clearLook(outfit: Outfit): Outfit {
  return { ...outfit, looks: { ...outfit.looks, [outfit.model]: emptyLook() } };
}
export const collectionKeySchema = z.string().regex(/^[a-f0-9]{64}$/);
export type SavedOutfit = { id: string; name: string; outfit: Outfit; created_at: string };
export type UploadedAsset = { id: string; name: string; model: Model; category: Category | 'model'; image: string; aligned: boolean };
