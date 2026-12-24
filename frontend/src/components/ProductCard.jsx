import placeholder from '../assets/picture.png'
import './ProductCard.css'

export default function ProductCard({ product, canEdit, onEdit, onDelete }) {
  const discount = Number(product.discount) || 0
  const price = Number(product.price) || 0
  const finalPrice = price * (1 - discount / 100)
  const noStock = Number(product.amount) <= 0
  const image = product.image ? `/api/images/${encodeURIComponent(product.image)}` : placeholder
  const classes = ['product-card', noStock ? 'no-stock' : discount > 15 ? 'big-discount' : ''].filter(Boolean).join(' ')
  return (
    <article className={classes}>
      <div className="product-photo"><img src={image} alt={product.name} onError={event => { event.currentTarget.src = placeholder }} /></div>
      <div className="product-info">
        <div className="product-overline"><span>{product.category}</span><span>АРТИКУЛ {product.article}</span></div>
        <h3>{product.name}</h3>
        <p className="product-description">{product.description || 'Описание не указано'}</p>
        <div className="product-meta"><span>Производитель: <b>{product.producer}</b></span><span>Поставщик: <b>{product.supplier}</b></span><span>На складе: <b>{product.amount} {product.unit}</b></span></div>
      </div>
      <div className="product-price">
        <span className="discount-label">{discount ? `−${discount}%` : 'Без скидки'}</span>
        {discount > 0 ? <><s>{price.toFixed(2)} ₽</s><strong>{finalPrice.toFixed(2)} ₽</strong></> : <strong>{price.toFixed(2)} ₽</strong>}
        {canEdit && <div className="card-actions"><button onClick={onEdit}>Изменить</button><button className="delete-action" onClick={onDelete}>Удалить</button></div>}
      </div>
    </article>
  )
}
