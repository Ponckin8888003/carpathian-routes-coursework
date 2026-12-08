import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import AdminContext from '../context/AdminContext.js'

// Навчальний режим адміністратора. Облікові дані перевіряються в браузері,
// тому це не захист даних, а лише розмежування інтерфейсу: звичайний
// користувач бачить і створює бронювання, а редагування та видалення
// доступні після входу. Стан входу тримається до закриття вкладки.
const storageKey = 'carpathian.admin'
const adminLogin = 'admin'
const adminPassword = '123'

function readStored() {
  try {
    return sessionStorage.getItem(storageKey) === '1'
  } catch {
    return false
  }
}

function writeStored(value) {
  try {
    if (value) sessionStorage.setItem(storageKey, '1')
    else sessionStorage.removeItem(storageKey)
  } catch {
    // Без сховища режим діє до перезавантаження сторінки.
  }
}

function AdminProvider({ children }) {
  const navigate = useNavigate()
  const [isAdmin, setIsAdmin] = useState(readStored)

  // Таємна комбінація Ctrl + Shift + A відкриває сторінку входу.
  useEffect(() => {
    function handleKey(event) {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'a') {
        event.preventDefault()
        navigate('/admin')
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [navigate])

  function login(name, password) {
    const ok = name.trim() === adminLogin && password === adminPassword
    if (ok) {
      writeStored(true)
      setIsAdmin(true)
    }
    return ok
  }

  function logout() {
    writeStored(false)
    setIsAdmin(false)
  }

  return (
    <AdminContext.Provider value={{ isAdmin, login, logout }}>
      {children}
    </AdminContext.Provider>
  )
}

export default AdminProvider
