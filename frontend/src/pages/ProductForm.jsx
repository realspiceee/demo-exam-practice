import { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate, useParams } from 'react-router-dom'
import placeholder from '../assets/picture.png'

const empty = { article: '', name: '', unit_id: '', price: '', supplier_id: '', producer_id: '', category_id: '', discount: 0, amount: 0, description: '', image: null }

async function resizeImage(file) {
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = 300
  canvas.height = 200
  const ctx = canvas.getContext('2d')
  const scale = Math.min(300 / bitmap.width, 200 / bitmap.height)
  const width = bitmap.width * scale
  const height = bitmap.height * scale
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, 300, 200)
  ctx.drawImage(bitmap, (300 - width) / 2, (200 - height) / 2, width, height)
  return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.88))
}

export default function ProductForm() {
  const { article } = useParams()
  const editing = Boolean(article)
  const navigate = useNavigate()
  const [form, setForm] = useState(empty)
  const [options, setOptions] = useState({ categories: [], producers: [], suppliers: [], units: [] })
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` }

  useEffect(() => {
    Promise.all([
      axios.get('/api/products/options'),
      editing ? axios.get('/api/products/') : Promise.resolve({ data: [] })
    ]).then(([lookup, list]) => {
      setOptions(lookup.data)
      if (editing) {
        const found = list.data.find(item => item.article === decodeURIComponent(article))
        if (!found) { setError('Товар не найден.'); return }
        setForm({ ...empty, ...found })
        setPreview(found.image ? `/api/images/${found.image}` : '')
      }
    }).catch(err => setError(err.response?.data?.detail || 'Не удалось загрузить данные формы.'))
  }, [article])

  const change = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }))
  const chooseFile = event => {
    const selected = event.target.files?.[0]
    if (!selected) return
    if (!selected.type.startsWith('image/')) { setError('Выберите файл изображения.'); return }
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
    setError('')
  }

  const submit = async event => {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = {
        ...form,
        article: String(form.article).trim(),
        price: Number(form.price),
        amount: Number(form.amount),
        discount: Number(form.discount),
        unit_id: Number(form.unit_id),
        supplier_id: Number(form.supplier_id),
        producer_id: Number(form.producer_id),
        category_id: Number(form.category_id)
      }
      if (!payload.article || !payload.name.trim()) throw new Error('Заполните артикул и наименование товара.')
      if (payload.price < 0 || payload.amount < 0 || payload.discount < 0 || payload.discount > 100) throw new Error('Цена и количество не могут быть отрицательными, скидка должна быть от 0 до 100%.')
      if (editing) await axios.put(`/api/products/${encodeURIComponent(article)}`, payload, { headers })
      else await axios.post('/api/products/', payload, { headers })
      if (file) {
        const resized = await resizeImage(file)
        const data = new FormData()
        data.append('image', resized, 'product.jpg')
        await axios.post(`/api/products/${encodeURIComponent(payload.article)}/image`, data, { headers })
      }
      navigate('/products')
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Не удалось сохранить товар.')
    } finally {
      setSaving(false)
    }
  }

  return <section>
    <div className="page-heading"><div><span className="eyebrow">КАТАЛОГ / УПРАВЛЕНИЕ</span><h1>{editing ? 'Редактирование товара' : 'Новый товар'}</h1><p>Заполните данные карточки товара</p></div><button className="button button-quiet" onClick={() => navigate('/products')}>← Назад к товарам</button></div>
    {error && <div className="notice notice-error">{error}</div>}
    <form className="editor-form" onSubmit={submit}>
      <div className="editor-photo"><img src={preview || placeholder} alt="Предпросмотр товара" /><label className="button button-quiet">Выбрать фото<input type="file" accept="image/*" onChange={chooseFile} hidden /></label><small>Изображение будет уменьшено до 300 × 200 пикселей.</small></div>
      <div className="editor-fields">
        <label className="field">Артикул<input name="article" value={form.article} onChange={change} required readOnly={editing} /></label>
        <label className="field">Наименование<input name="name" value={form.name} onChange={change} required /></label>
        <label className="field">Категория<select name="category_id" value={form.category_id} onChange={change} required><option value="">Выберите категорию</option>{options.categories.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label className="field">Производитель<select name="producer_id" value={form.producer_id} onChange={change} required><option value="">Выберите производителя</option>{options.producers.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label className="field">Поставщик<select name="supplier_id" value={form.supplier_id} onChange={change} required><option value="">Выберите поставщика</option>{options.suppliers.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label className="field">Единица измерения<select name="unit_id" value={form.unit_id} onChange={change} required><option value="">Выберите единицу</option>{options.units.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label className="field">Цена, ₽<input type="number" min="0" step="0.01" name="price" value={form.price} onChange={change} required /></label>
        <label className="field">Количество на складе<input type="number" min="0" step="1" name="amount" value={form.amount} onChange={change} required /></label>
        <label className="field">Скидка, %<input type="number" min="0" max="100" step="1" name="discount" value={form.discount} onChange={change} required /></label>
        <label className="field field-wide">Описание<textarea name="description" rows="4" value={form.description || ''} onChange={change} /></label>
      </div>
      <div className="editor-actions"><button type="button" className="button button-quiet" onClick={() => navigate('/products')}>Отмена</button><button className="button button-primary" disabled={saving}>{saving ? 'Сохранение…' : 'Сохранить товар'}</button></div>
    </form>
  </section>
}
