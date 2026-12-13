import type { Garment, Model } from './outfit';
import male_essential_tee from '@/assets/male-essential-tee.png.asset.json';
import male_bone_tee from '@/assets/male-bone-tee.png.asset.json';
import male_studio_hoodie from '@/assets/male-studio-hoodie.png.asset.json';
import male_ink_hoodie from '@/assets/male-ink-hoodie.png.asset.json';
import male_wide_denim from '@/assets/male-wide-denim.png.asset.json';
import male_cargo_pant from '@/assets/male-cargo-pant.png.asset.json';
import male_court_low from '@/assets/male-court-low.png.asset.json';
import male_runner_black from '@/assets/male-runner-black.png.asset.json';
import male_model from '@/assets/male-mannequin.png.asset.json';
import female_essential_tee from '@/assets/female-essential-tee.png.asset.json';
import female_bone_tee from '@/assets/female-bone-tee.png.asset.json';
import female_studio_hoodie from '@/assets/female-studio-hoodie.png.asset.json';
import female_ink_hoodie from '@/assets/female-ink-hoodie.png.asset.json';
import female_wide_denim from '@/assets/female-wide-denim.png.asset.json';
import female_cargo_pant from '@/assets/female-cargo-pant.png.asset.json';
import female_court_low from '@/assets/female-court-low.png.asset.json';
import female_runner_black from '@/assets/female-runner-black.png.asset.json';
import female_model from '@/assets/female-mannequin.png.asset.json';
export const modelPlaceholders: Record<Model, string> = { male: male_model.url, female: female_model.url };
export const sampleCatalog: (Garment & { color: string })[] = [
{ id: 'male-essential-tee', name: 'Essential tee', category: 'shirts', model: 'male', image: male_essential_tee.url, sample: true, aligned: true, color: 'Washed black' },
{ id: 'male-bone-tee', name: 'Essential tee', category: 'shirts', model: 'male', image: male_bone_tee.url, sample: true, aligned: true, color: 'Bone' },
{ id: 'male-studio-hoodie', name: 'Studio hoodie', category: 'shirts', model: 'male', image: male_studio_hoodie.url, sample: true, aligned: true, color: 'Dusty olive' },
{ id: 'male-ink-hoodie', name: 'Studio hoodie', category: 'shirts', model: 'male', image: male_ink_hoodie.url, sample: true, aligned: true, color: 'Ink' },
{ id: 'male-wide-denim', name: 'Wide-leg denim', category: 'pants', model: 'male', image: male_wide_denim.url, sample: true, aligned: true, color: 'Washed charcoal' },
{ id: 'male-cargo-pant', name: 'Utility cargo', category: 'pants', model: 'male', image: male_cargo_pant.url, sample: true, aligned: true, color: 'Olive' },
{ id: 'male-court-low', name: 'Court low', category: 'shoes', model: 'male', image: male_court_low.url, sample: true, aligned: true, color: 'Chalk' },
{ id: 'male-runner-black', name: 'Studio runner', category: 'shoes', model: 'male', image: male_runner_black.url, sample: true, aligned: true, color: 'Black' },
{ id: 'female-essential-tee', name: 'Essential tee', category: 'shirts', model: 'female', image: female_essential_tee.url, sample: true, aligned: true, color: 'Washed black' },
{ id: 'female-bone-tee', name: 'Essential tee', category: 'shirts', model: 'female', image: female_bone_tee.url, sample: true, aligned: true, color: 'Bone' },
{ id: 'female-studio-hoodie', name: 'Studio hoodie', category: 'shirts', model: 'female', image: female_studio_hoodie.url, sample: true, aligned: true, color: 'Dusty olive' },
{ id: 'female-ink-hoodie', name: 'Studio hoodie', category: 'shirts', model: 'female', image: female_ink_hoodie.url, sample: true, aligned: true, color: 'Ink' },
{ id: 'female-wide-denim', name: 'Wide-leg denim', category: 'pants', model: 'female', image: female_wide_denim.url, sample: true, aligned: true, color: 'Washed charcoal' },
{ id: 'female-cargo-pant', name: 'Utility cargo', category: 'pants', model: 'female', image: female_cargo_pant.url, sample: true, aligned: true, color: 'Olive' },
{ id: 'female-court-low', name: 'Court low', category: 'shoes', model: 'female', image: female_court_low.url, sample: true, aligned: true, color: 'Chalk' },
{ id: 'female-runner-black', name: 'Studio runner', category: 'shoes', model: 'female', image: female_runner_black.url, sample: true, aligned: true, color: 'Black' },
];
