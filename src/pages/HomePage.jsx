import { Link } from 'react-router'
import PageHeading from '../components/ui/PageHeading.jsx'
import PeakExplorer from '../components/map/PeakExplorer.jsx'

function HomePage({ peaks }) {
  return (
    <>
      <PageHeading title="Карпатські маршрути" />
      <p className="lead">
        Схема вершин Українських Карпат за масивами: Чорногора, Ґорґани, Свидовець,
        Мармароси, Боржава та інші. Наведіть на вершину, щоб побачити відомості, або
        відкрийте її сторінку, щоб побудувати маршрут і зберегти план походу.
      </p>
      <PeakExplorer peaks={peaks} />
      <p className="home-links">
        <Link to="/peaks">Каталог вершин</Link>
        <Link to="/plans">Мої плани походів</Link>
      </p>
    </>
  )
}

export default HomePage
