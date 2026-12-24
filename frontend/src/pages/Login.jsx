import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import './Login.css'

export default function Login({ onLogin, onGuest }) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const submit = async event => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const response = await axios.post('/api/auth/', { login: login.trim(), password })
      localStorage.setItem('token', response.data.token)
      const profile = await axios.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${response.data.token}` }
      })
      onLogin(profile.data)
      navigate('/products')
    } catch (err) {
      localStorage.removeItem('token')
      setError(err.response?.data?.detail || 'Не удалось подключиться к серверу. Проверьте, запущен ли Backend.')
    } finally {
      setLoading(false)
    }
  }

  const guest = () => {
    onGuest()
    navigate('/products')
  }

  return (
    <div className="login-page">
      <section className="login-visual">
        <div className="visual-label">SHOES STORE / 2026</div>
        <div className="visual-copy">
          <span className="eyebrow">УПРАВЛЕНИЕ МАГАЗИНОМ</span>
          <h1>Всё для<br />удобной работы.</h1>
          <p>Товары, остатки и заказы — в одном пространстве.</p>
        </div>
        <div className="visual-bottom"><span>01</span><span>СИСТЕМА УЧЁТА ТОВАРОВ</span></div>
      </section>
      <section className="login-panel">
        <div className="login-card">
          <div className="login-symbol">S</div>
          <span className="eyebrow">ДОБРО ПОЖАЛОВАТЬ</span>
          <h2>Вход в систему</h2>
          <p className="login-hint">Введите данные своей учётной записи</p>
          <form onSubmit={submit}>
            <label>Логин<input value={login} onChange={e => setLogin(e.target.value)} placeholder="Ваш логин" autoComplete="username" required /></label>
            <label>Пароль<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Ваш пароль" autoComplete="current-password" required /></label>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="button button-primary login-submit" disabled={loading}>{loading ? 'Выполняется вход…' : 'Войти в систему'} <span>→</span></button>
          </form>
          <div className="guest-separator"><span>или</span></div>
          <button className="guest-button" onClick={guest}>Продолжить как гость <span>→</span></button>
          <p className="login-footnote">Гостю доступен только просмотр товаров.</p>
        </div>
      </section>
    </div>
  )
}
