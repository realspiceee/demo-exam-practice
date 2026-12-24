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
      <div className="product-photo">
        <img src={image} alt={product.name} onError={event => { event.currentTarget.src = placeholder }} />
      </div>

      <div className="product-info">
        <h3 className="product-title">
          <span>{product.category || 'Категория не указана'}</span>
          <span className="title-separator">|</span>
          <span>{product.name}</span>
        </h3>
        <div className="product-details">
          <p>Описание товара: {product.description || 'Описание не указано'}</p>
          <p>Производитель: {product.producer || '—'}</p>
          <p>Поставщик: {product.supplier || '—'}</p>
          <p>Цена: {discount > 0
            ? <><s>{price.toFixed(2)} ₽</s> <strong>{finalPrice.toFixed(2)} ₽</strong></>
            : <strong>{price.toFixed(2)} ₽</strong>}</p>
          <p>Единица измерения: {product.unit || '—'}</p>
          <p>Количество на складе: {product.amount ?? 0}</p>
        </div>
        {canEdit && (
          <div className="card-actions">
            <button onClick={onEdit}>Изменить</button>
            <button className="delete-action" onClick={onDelete}>Удалить</button>
          </div>
        )}
      </div>

      <div className="product-discount">
        <strong>Действующая скидка</strong>
        <span>{discount > 0 ? `${discount}%` : 'Нет скидки'}</span>
      </div>
    </article>
  )
}
