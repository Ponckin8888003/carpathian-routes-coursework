import { Link, Outlet } from 'react-router'
import SiteHeader from './SiteHeader.jsx'
import PeakSelectionProvider from '../../providers/PeakSelectionProvider.jsx'
import PlansProvider from '../../providers/PlansProvider.jsx'
import AdminProvider from '../../providers/AdminProvider.jsx'

const navigationLinks = [
  { to: '/', label: 'Головна', end: true },
  { to: '/peaks', label: 'Вершини' },
  { to: '/plans', label: 'Мої походи' },
]

// Спільна оболонка. Сторінки показуються в Outlet.
// Провайдери розташовані тут, тому вибір вершини й колекція планів
// переживають переходи між сторінками.
function AppLayout({ peaks }) {
  return (
    <AdminProvider>
      <a className="skip-link" href="#main-content">
        Перейти до вмісту
      </a>
      <SiteHeader title="Карпатські маршрути" links={navigationLinks} />
      <main id="main-content" tabIndex={-1}>
        <PeakSelectionProvider peaks={peaks}>
          <PlansProvider>
            <Outlet />
          </PlansProvider>
        </PeakSelectionProvider>
      </main>
      <footer className="footer">
        <span>Карти й маршрути: Mapy.com</span>
        <Link to="/admin">Вхід для адміністратора</Link>
      </footer>
    </AdminProvider>
  )
}

export default AppLayout
