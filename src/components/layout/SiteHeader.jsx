import { Link } from 'react-router'
import MainNav from '../navigation/MainNav.jsx'
import useAdmin from '../../hooks/useAdmin.js'

function SiteHeader({ title, links }) {
  const { isAdmin, logout } = useAdmin()
  return (
    <header className="site-header">
      <Link className="site-title" to="/">
        {title}
      </Link>
      <div className="header-right">
        <MainNav links={links} />
        {isAdmin && (
          <span className="admin-chip">
            Адміністратор
            <button type="button" onClick={logout}>
              Вийти
            </button>
          </span>
        )}
      </div>
    </header>
  )
}

export default SiteHeader
