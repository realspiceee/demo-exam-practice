import { useEffect, useState } from 'react'
import axios from 'axios'

const blank = { order_number: '', order_date: new Date().toISOString().slice(0,10), delivery_date: '', dp_id: '', client_id: '', code: '', status_id: '' }
export default function Orders({ user }) {
  const admin = user?.role === 'Администратор'
  const [orders, setOrders] = useState([])
  const [options, setOptions] = useState({ statuses: [], delivery_points: [], clients: [] })
  const [form, setForm] = useState(blank)
  const [editing, setEditing] = useState(false)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` }

  const load = async () => {
    setLoading(true)
    try {
      const [list, lookup] = await Promise.all([
        axios.get('/api/orders/', { headers }),
        axios.get('/api/orders/options', { headers })
      ])
      setOrders(list.data)
      setOptions(lookup.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.detail || 'Не удалось загрузить заказы.')
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const startEdit = order => {
    setForm({
      order_number: order.order_number,
      order_date: String(order.order_date).slice(0,10),
      delivery_date: order.delivery_date ? String(order.delivery_date).slice(0,10) : '',
      dp_id: order.dp_id ?? '',
      client_id: order.client_id,
      code: order.code ?? '',
      status_id: order.status_id
    })
    setEditing(true); setOpen(true); setError('')
  }
  const startNew = () => { setForm(blank); setEditing(false); setOpen(true); setError('') }
  const submit = async event => {
    event.preventDefault(); setError('')
    const payload = {
      order_number: Number(form.order_number),
      order_date: form.order_date,
      delivery_date: form.delivery_date || null,
      dp_id: form.dp_id === '' ? null : Number(form.dp_id),
      client_id: Number(form.client_id),
      code: form.code === '' ? null : Number(form.code),
      status_id: Number(form.status_id)
    }
    try {
      if (editing) await axios.put(`/api/orders/${form.order_number}`, payload, { headers })
      else await axios.post('/api/orders/', payload, { headers })
      setOpen(false); await load()
    } catch (err) { setError(err.response?.data?.detail || 'Не удалось сохранить заказ.') }
  }
  const remove = async number => {
    if (!window.confirm(`Удалить заказ №${number} и его позиции?`)) return
    try { await axios.delete(`/api/orders/${number}`, { headers }); await load() }
    catch (err) { setError(err.response?.data?.detail || 'Не удалось удалить заказ.') }
  }

  return <section>
    <div className="page-heading"><div><span className="eyebrow">УПРАВЛЕНИЕ / ЗАКАЗЫ</span><h1>Заказы</h1><p>Список заказов и информация о выдаче</p></div>{admin && <button className="button button-primary" onClick={startNew}>＋ Добавить заказ</button>}</div>
    {error && <div className="notice notice-error">{error}</div>}
    {open && admin && <form className="order-form" onSubmit={submit}>
      <div className="form-title"><h2>{editing ? 'Редактирование заказа' : 'Новый заказ'}</h2><button type="button" className="icon-button" onClick={() => setOpen(false)}>×</button></div>
      <div className="editor-fields">
        <label className="field">Номер заказа<input type="number" min="1" value={form.order_number} onChange={e => setForm({...form,order_number:e.target.value})} required readOnly={editing} /></label>
        <label className="field">Статус<select value={form.status_id} onChange={e => setForm({...form,status_id:e.target.value})} required><option value="">Выберите статус</option>{options.statuses.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label className="field">Пункт выдачи<select value={form.dp_id} onChange={e => setForm({...form,dp_id:e.target.value})}><option value="">Не выбран</option>{options.delivery_points.map(x=><option key={x.id} value={x.id}>{x.address}</option>)}</select></label>
        <label className="field">Дата заказа<input type="date" value={form.order_date} onChange={e => setForm({...form,order_date:e.target.value})} required /></label>
        <label className="field">Дата выдачи<input type="date" value={form.delivery_date} onChange={e => setForm({...form,delivery_date:e.target.value})} /></label>
        <label className="field">Клиент<select value={form.client_id} onChange={e => setForm({...form,client_id:e.target.value})} required><option value="">Выберите клиента</option>{options.clients.map(x=><option key={x.id} value={x.id}>{x.surname} {x.name} {x.patronymic || ''}</option>)}</select></label>
        <label className="field">Код заказа<input type="number" value={form.code} onChange={e => setForm({...form,code:e.target.value})} /></label>
      </div>
      <div className="editor-actions"><button type="button" className="button button-quiet" onClick={() => setOpen(false)}>Отмена</button><button className="button button-primary">{editing ? 'Сохранить' : 'Добавить заказ'}</button></div>
    </form>}
    {loading ? <div className="empty-state">Загружаем заказы…</div> : orders.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>№ заказа</th><th>Дата заказа</th><th>Дата выдачи</th><th>Пункт выдачи</th><th>Статус</th>{admin && <th>Действия</th>}</tr></thead><tbody>{orders.map(order=><tr key={order.order_number}><td><strong>#{order.order_number}</strong></td><td>{String(order.order_date).slice(0,10)}</td><td>{order.delivery_date ? String(order.delivery_date).slice(0,10) : '—'}</td><td>{order.delivery_point || '—'}</td><td><span className="status-pill">{order.status}</span></td>{admin && <td><div className="table-actions"><button onClick={()=>startEdit(order)}>Изменить</button><button className="delete-action" onClick={()=>remove(order.order_number)}>Удалить</button></div></td>}</tr>)}</tbody></table></div> : <div className="empty-state">Заказов пока нет.</div>}
  </section>
}
