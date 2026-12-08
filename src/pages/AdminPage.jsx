import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import PageHeading from '../components/ui/PageHeading.jsx'
import FormField from '../components/ui/FormField.jsx'
import AppButton from '../components/ui/AppButton.jsx'
import useAdmin from '../hooks/useAdmin.js'

// /admin — вхід у режим адміністратора й вихід із нього.
function AdminPage() {
  const { isAdmin, login, logout } = useAdmin()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (login(name, password)) {
      navigate('/plans')
    } else {
      setError('Неправильний логін або пароль.')
    }
  }

  if (isAdmin) {
    return (
      <>
        <PageHeading title="Режим адміністратора" />
        <p>Ви в режимі адміністратора: у списку походів доступні редагування й видалення.</p>
        <div className="form-actions">
          <Link className="app-button app-button-primary link-button" to="/plans">
            До списку походів
          </Link>
          <AppButton variant="secondary" onClick={logout}>
            Вийти
          </AppButton>
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeading title="Вхід для адміністратора" />
      <p>Режим потрібен для редагування й видалення бронювань.</p>
      <form className="admin-form" onSubmit={handleSubmit} noValidate>
        <FormField id="admin-name" label="Логін">
          <input
            id="admin-name"
            name="name"
            autoComplete="username"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </FormField>
        <FormField id="admin-password" label="Пароль" error={error}>
          <input
            id="admin-password"
            name="password"
            type="password"
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? 'admin-password-error' : undefined}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </FormField>
        <AppButton type="submit">Увійти</AppButton>
      </form>
    </>
  )
}

export default AdminPage
