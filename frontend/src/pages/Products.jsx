import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import ProductCard from '../components/ProductCard'

export default function Products({ user, guest }) {
  const [products, setProducts] = useState([])
  const [supplierNames, setSupplierNames] = useState([])
  const [search, setSearch] = useState('')
  const [supplier, setSupplier] = useState('')
  const [sort, setSort] = useState('asc')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const canManage = user?.role === 'Администратор'
  const canFilter = ['Менеджер', 'Администратор'].includes(user?.role)

  const loadProducts = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await axios.get('/api/products/', {
        params: canFilter
          ? { search: search || undefined, supplier: supplier || undefined, field: 'amount', order: sort }
          : {}
      })
      setProducts(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Не удалось загрузить список товаров.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(loadProducts, 250)
    return () => clearTimeout(timer)
  }, [search, supplier, sort, user?.role, guest])

  useEffect(() => {
    if (!canFilter) return
    axios.get('/api/products/options')
      .then(response => setSupplierNames(response.data.suppliers.map(item => item.name)))
      .catch(() => setSupplierNames([]))
  }, [canFilter])

  const total = products.length
  const lowStock = products.filter(item => Number(item.amount) <= 0).length

  return (
    <section>
      <div className="page-heading">
        <div>
          <span className="eyebrow">КАТАЛОГ / СКЛАД</span>
          <h1>Товары</h1>
          <p>Актуальные позиции и остатки на складе</p>
        </div>
        {canManage && <button className="button button-primary" onClick={() => navigate('/products/new')}>＋ Добавить товар</button>}
      </div>
      <div className="stat-row">
        <div className="stat-card"><span>Всего позиций</span><strong>{total}</strong></div>
        <div className="stat-card"><span>Нет на складе</span><strong>{lowStock}</strong></div>
        <div className="stat-card"><span>Роль пользователя</span><strong className="stat-role">{guest ? 'Гость' : user?.role}</strong></div>
      </div>
      {canFilter && <div className="toolbar">
        <label className="search-box"><span>⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Поиск по товарам, описанию, категории…" /></label>
        <select value={supplier} onChange={event => setSupplier(event.target.value)}>
          <option value="">Все поставщики</option>
          {supplierNames.map(name => <option key={name} value={name}>{name}</option>)}
        </select>
        <select value={sort} onChange={event => setSort(event.target.value)} aria-label="Сортировка по количеству">
          <option value="asc">Количество: по возрастанию</option>
          <option value="desc">Количество: по убыванию</option>
        </select>
      </div>}
      {error && <div className="notice notice-error">{error} <button onClick={loadProducts}>Повторить</button></div>}
      {loading ? <div className="empty-state">Загружаем товары…</div> :
        products.length ? <div className="product-list">{products.map(product =>
          <ProductCard
            key={product.article}
            product={product}
            canEdit={canManage}
            onEdit={() => navigate(`/products/${encodeURIComponent(product.article)}/edit`)}
            onDelete={async () => {
              if (!window.confirm(`Удалить товар «${product.name}»?`)) return
              try {
                await axios.delete(`/api/products/${encodeURIComponent(product.article)}`, {
                  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                })
                loadProducts()
              } catch (err) {
                window.alert(err.response?.data?.detail || 'Не удалось удалить товар.')
              }
            }}
          />
        )}</div> : <div className="empty-state">По заданным условиям товары не найдены.</div>}
    </section>
  )
}
