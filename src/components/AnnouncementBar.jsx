import { useStore } from '../context/StoreContext'
import { isDemo } from '../lib/supabase'
export default function AnnouncementBar() {
  const { settings } = useStore()
  return <div className="bar">{settings.banner || (isDemo ? 'Preview with sample data. Nothing is really ordered.' : '')}</div>
}
