const paths: Record<string, string> = {
  Necklace: 'M8 6c0 22 8 30 24 30S56 28 56 6M32 36v5M32 41c-4-5-12 0-8 6l8 9 8-9c4-6-4-11-8-6z',
  Bracelet: 'M32 14c15 0 26 7 26 16s-11 16-26 16S6 39 6 30s11-16 26-16zM32 46v6M32 52l-4 4 4 5 4-5z',
  Anklet: 'M6 22c6 20 46 20 52 0M16 33v6M32 37v8M48 33v6M16 43a3 3 0 1 0 .1 0M32 49a3 3 0 1 0 .1 0M48 43a3 3 0 1 0 .1 0',
  Ring: 'M32 24a18 18 0 1 0 .1 0M32 30a12 12 0 1 0 .1 0M24 25l-5-11 7-8h12l7 8-5 11M19 14h26M26 6l6 19 6-19',
  Earrings: 'M18 6c6 0 6 9 0 10v14M18 30c-12 14-8 24 0 24s12-10 0-24zM46 6c6 0 6 9 0 10v14M46 30c-12 14-8 24 0 24s12-10 0-24z',
}
export default function Icon({ name }: { name: string }) {
  return <svg className="type-icon" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.Necklace} /></svg>
}
