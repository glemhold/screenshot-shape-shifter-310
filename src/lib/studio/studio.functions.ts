import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { collectionKeySchema, outfitSchema, imageSchema, modelSchema } from './outfit';
import type { SavedOutfit, UploadedAsset } from './outfit';
const keyInput = z.object({ key: collectionKeySchema });
// A cryptographically random 256-bit possession key authorizes only its private
// collection. Never accept a collection hash or row ID as authorization.
async function hashKey(key: string) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(collectionKeySchema.parse(key)));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}
export const loadStudio = createServerFn({ method: 'POST' }).inputValidator(keyInput).handler(async ({ data }) => {
  const hash = await hashKey(data.key);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const [outfits, assets] = await Promise.all([
    supabaseAdmin.from('studio_outfits').select('id,name,outfit,created_at').eq('collection_hash', hash).order('created_at', { ascending: false }).limit(50),
    supabaseAdmin.from('studio_assets').select('id,name,model,category,image').eq('collection_hash', hash).order('created_at', { ascending: false }).limit(100),
  ]);
  if (outfits.error || assets.error) throw new Error('Your studio could not be loaded. Please try again.');
  return {
    outfits: (outfits.data ?? []).map(row => ({ ...row, outfit: outfitSchema.parse(row.outfit) })) satisfies SavedOutfit[],
    assets: (assets.data ?? []).map(row => ({ ...row, model: modelSchema.parse(row.model), category: z.enum(['shirts', 'pants', 'shoes', 'model']).parse(row.category), aligned: false })) satisfies UploadedAsset[],
  };
});
export const saveStudioOutfit = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ key: collectionKeySchema, name: z.string().trim().min(1).max(80), outfit: outfitSchema }))
  .handler(async ({ data }) => {
    const hash = await hashKey(data.key);
    if (JSON.stringify(data.outfit).length > 10_000_000) throw new Error('This outfit has too much image data. Use smaller images.');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const count = await supabaseAdmin.from('studio_outfits').select('id', { count: 'exact', head: true }).eq('collection_hash', hash);
    if (count.error) throw new Error('Could not check your saved outfits.');
    if ((count.count ?? 0) >= 50) throw new Error('Your gallery is full. Delete a look before saving another.');
    const result = await supabaseAdmin.from('studio_outfits').insert({ collection_hash: hash, name: data.name, outfit: data.outfit }).select('id,name,outfit,created_at').single();
    if (result.error) throw new Error('Your outfit could not be saved. Please try again.');
    return { ...result.data, outfit: outfitSchema.parse(result.data.outfit) } satisfies SavedOutfit;
  });
export const deleteStudioOutfit = createServerFn({ method: 'POST' }).inputValidator(keyInput.extend({ id: z.string().uuid() })).handler(async ({ data }) => {
  const hash = await hashKey(data.key);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const result = await supabaseAdmin.from('studio_outfits').delete().eq('collection_hash', hash).eq('id', data.id);
  if (result.error) throw new Error('Your outfit could not be deleted.');
  return { ok: true };
});
export const uploadStudioAsset = createServerFn({ method: 'POST' })
  .inputValidator(keyInput.extend({ name: z.string().trim().min(1).max(80), model: modelSchema, category: z.enum(['shirts', 'pants', 'shoes', 'model']), image: imageSchema }))
  .handler(async ({ data }) => {
    const hash = await hashKey(data.key);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const count = await supabaseAdmin.from('studio_assets').select('id', { count: 'exact', head: true }).eq('collection_hash', hash);
    if (count.error) throw new Error('Could not check your images.');
    if ((count.count ?? 0) >= 100) throw new Error('Your image library is full.');
    const result = await supabaseAdmin.from('studio_assets').insert({ collection_hash: hash, name: data.name, model: data.model, category: data.category, image: data.image }).select('id,name,model,category,image').single();
    if (result.error) throw new Error('Your image could not be uploaded. Please try again.');
    return { ...result.data, model: data.model, category: data.category, aligned: false } satisfies UploadedAsset;
  });
