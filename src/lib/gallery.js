import necklace from '../assets/hero-necklaces.jpg'
const stock = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`
export const fallback = necklace
export const DEFAULT_GALLERY = [
  { title: 'Necklaces', caption: 'Fine chains with a stone that feels like yours.', image: necklace },
  { title: 'Rings', caption: 'Simple bands and statement pieces for every day.', image: stock('1605100804763-247f67b3557e') },
  { title: 'Earrings', caption: 'Studs, hoops and drops to finish a look.', image: stock('1535632066927-ab7c9ab60908') },
  { title: 'Bracelets', caption: 'Wear one alone or stack a few together.', image: stock('1611591437281-460bfbe1220a') },
  { title: 'Charms', caption: 'Little details that tell your story.', image: stock('1515562141207-7a88fb7ce338') }]
