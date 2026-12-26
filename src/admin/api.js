import { db } from '../lib/supabase'
export const check = async q => { const { error } = await q; if (error) throw error }
async function shrink(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(img.width, img.height))
  const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  const blob = await new Promise(done => c.toBlob(done, 'image/webp', 0.85))
  return blob ? new File([blob], 'photo.' + blob.type.split('/')[1], { type: blob.type }) : file
}
export async function upload(original) {
  const file = await shrink(original)
  const path = crypto.randomUUID() + '.' + file.name.split('.').pop()
  await check(db.storage.from('products').upload(path, file))
  return db.storage.from('products').getPublicUrl(path).data.publicUrl
}
// A product placed in Customization is mirrored into the designer as a charm.
export async function saveProduct(p, isNew) {
  const { id, created_at, ...row } = p
  await check(isNew ? db.from('products').insert({ id, ...row }) : db.from('products').update(row).eq('id', id))
  await check(db.from('parts').delete().eq('id', id))
  if (p.placements?.includes('Customization')) await check(db.from('parts').insert({ id, kind: 'charm', name: p.name, price: p.sale_price || p.price, glyph: '♡',
    category: '', sizes: '', color: '', images: [p.charm_only || p.cutout || p.images?.[0]].filter(Boolean), active: p.active && p.available && p.stock > 0 }))
}
export async function removeProduct(id) { await check(db.from('parts').delete().eq('id', id)); await check(db.from('products').delete().eq('id', id)) }
