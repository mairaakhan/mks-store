import { useState } from 'react'
export function Confirm({ onYes, children = 'Delete' }) {
  const [ask, setAsk] = useState(false)
  return <button type="button" onClick={() => ask ? onYes() : setAsk(true)} onBlur={() => setAsk(false)}>{ask ? 'Confirm?' : children}</button>
}
export const Field = ({ label, children }) => <label className="field"><span>{label}</span>{children}</label>
export const Check = ({ label, ...p }) => <label className="tick"><input type="checkbox" {...p} /> {label}</label>
