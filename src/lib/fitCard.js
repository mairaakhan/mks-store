// The moving gallery zooms into its pictures, so a "whole" picture gets a margin in its own background colour first.
export function fitCard(src, cover = false) {
  return new Promise((done, fail) => {
    const img = new Image(); img.crossOrigin = 'anonymous'; img.onerror = fail
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = 1200; c.height = 810
      const g = c.getContext('2d'); g.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1)
      const [r, gr, b, a] = g.getImageData(0, 0, 1, 1).data
      g.fillStyle = a < 20 ? '#fff' : `rgb(${r},${gr},${b})`; g.fillRect(0, 0, 1200, 810)
      const k = cover ? Math.max(1200 / img.width, 810 / img.height) : Math.min(760 / img.width, 580 / img.height)
      g.drawImage(img, (1200 - img.width * k) / 2, (810 - img.height * k) / 2, img.width * k, img.height * k)
      done(c.toDataURL('image/jpeg', 0.9))
    }
    img.src = src
  })
}
