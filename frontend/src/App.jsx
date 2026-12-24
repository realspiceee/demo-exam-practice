import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom'
import axios from 'axios'
import Login from './pages/Login'
import Products from './pages/Products'
import Orders from './pages/Orders'
import ProductForm from './pages/ProductForm'
import logo from './assets/Icon.png'
import './App.css'

axios.defaults.baseURL = ''

function Workspace({ user, setUser, guest = false }) {
  const navigate = useNavigate()
  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    navigate('/login')
  }
  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => navigate('/products')}>
          <img className="brand-logo" src={logo} alt="Логотип магазина обуви" />
          <span><strong>Магазин обуви</strong><small>Система учёта товаров и заказов</small></span>
        </button>
        <nav>
          <button className="nav-link active" onClick={() => navigate('/products')}>Товары</button>
          {!guest && ['Менеджер', 'Администратор'].includes(user?.role) &&
            <button className="nav-link" onClick={() => navigate('/orders')}>Заказы</button>}
        </nav>
        <div className="account">
          <div className="account-info">
            <strong>{guest ? 'Гостевой режим' : [user?.surname, user?.name, user?.patronymic].filter(Boolean).join(' ')}</strong>
            <span>{guest ? 'Гость' : user?.role}</span>
          </div>
          <button className="button button-quiet" onClick={logout}>{guest ? 'Ко входу' : 'Выйти'}</button>
        </div>
      </header>
      <main className="main-content"><Outlet /></main>
      <footer className="footer">Магазин обуви <span>Система учёта товаров и заказов</span></footer>
    </div>
  )
}

function AppRoutes() {
  const [user, setUser] = useState(null)
  const [guest, setGuest] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setChecking(false)
      return
    }
    axios.get('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(response => setUser(response.data))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setChecking(false))
  }, [])

  if (checking) return <div className="loading-screen">Загрузка…</div>

  return (
    <Routes>
      <Route path="/login" element={<Login onLogin={value => { setUser(value); setGuest(false) }} onGuest={() => setGuest(true)} />} />
      <Route path="/" element={user || guest
        ? <Workspace user={user} setUser={setUser} guest={guest} />
        : <Navigate to="/login" replace />}>
        <Route index element={<Navigate to="/products" replace />} />
        <Route path="products" element={<Products user={user} guest={guest} />} />
        <Route path="products/new" element={user?.role === 'Администратор' ? <ProductForm /> : <Navigate to="/products" />} />
        <Route path="products/:article/edit" element={user?.role === 'Администратор' ? <ProductForm /> : <Navigate to="/products" />} />
        <Route path="orders" element={!guest && ['Менеджер', 'Администратор'].includes(user?.role) ? <Orders user={user} /> : <Navigate to="/products" />} />
      </Route>
      <Route path="*" element={<Navigate to={user || guest ? '/products' : '/login'} replace />} />
    </Routes>
  )
}

export default function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>
}