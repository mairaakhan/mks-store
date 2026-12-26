export const PLACEMENTS = ['Homepage', 'Special Picks for You', 'New Arrivals', 'Best Sellers', 'Necklace Collection', 'Bracelet Collection', 'Earrings Collection', 'Sale Section', 'Customization']
export const SECTIONS = [['hero', 'Hero'], ['statement', 'Jewelry that adapts to you.'], ['marquee', 'Made to be yours ✦ Cash on delivery ✦ Engraving ✦ Birthstones'], ['gallery', 'Explore the collection.'], ['cards', 'Find your sparkle'], ['birth', 'Find your birthstone'], ['wrap', 'Wrapped with care.'], ['picks', 'Picked for you ♡'], ['featured', 'Featured'], ['new', 'New Arrivals'], ['best', 'Best Sellers'], ['sale', 'Sale']]
  .map(([key, title]) => ({ key, title, visible: true }))
export const COLLECTIONS = { Necklaces: 'Necklace Collection', Bracelets: 'Bracelet Collection', Earrings: 'Earrings Collection' }
export const TEXT = { wrapText: 'Every order is packed by hand in an MKS box, ready to keep on your dresser or to give as a gift.', heroTitle: 'MAIRA KHAN STORE', heroText: 'Jewelry that feels like a little dream.', statementText: 'Pick a chain, choose your charms and make it personal.',
  about: 'Maira Khan Store is a modern jewellery brand built around individuality, creativity and personal expression.', footer: 'Jewelry that feels like you. Made to be personal.' }
// Saved order wins; sections added in newer versions slot into their default place.
export function mergeSections(saved = []) {
  const list = [...saved]
  SECTIONS.forEach((s, i) => { if (!list.some(x => x.key === s.key)) list.splice(i, 0, s) })
  return list
}
