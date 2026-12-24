
from fastapi import (
    APIRouter,
    HTTPException,
    Depends,
    UploadFile,
    File
)
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from typing import Literal
from jose import jwt, JWTError
from pathlib import Path
from uuid import uuid4
from db import getConnection


router = APIRouter(prefix="/api/products", tags=["products"])

security = HTTPBearer()

IMAGE_DIR = Path(__file__).parent / "static" / "images"
IMAGE_DIR.mkdir(parents=True, exist_ok=True)


# Проверка токена и роли администратора
def check_admin(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        payload = jwt.decode(
            credentials.credentials,
            "secret",
            algorithms=["HS256"]
        )
        login = payload.get("sub")

        if not login:
            raise HTTPException(
                status_code=401,
                detail="Недействительный токен"
            )

    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Недействительный или просроченный токен"
        )

    conn = getConnection()

    try:
        cursor = conn.cursor(as_dict=True)

        cursor.execute("""
            SELECT roles.name AS role
            FROM users
            JOIN roles ON users.role_id = roles.id
            WHERE users.login = %s
        """, login)

        user = cursor.fetchone()

        if user is None:
            raise HTTPException(
                status_code=401,
                detail="Пользователь не найден"
            )

        if user["role"] != "Администратор":
            raise HTTPException(
                status_code=403,
                detail="Недостаточно прав. Требуется роль администратора"
            )

        return login

    finally:
        conn.close()


# Модель данных товара
class Product(BaseModel):
    article: str
    name: str
    unit_id: int
    price: float = Field(ge=0)
    supplier_id: int
    producer_id: int
    category_id: int
    discount: int = Field(ge=0, le=100)
    amount: int = Field(ge=0)
    description: str
    image: str | None = None


# Справочники для формы добавления и редактирования товара
@router.get("/options")
async def get_product_options():
    conn = getConnection()
    try:
        cursor = conn.cursor(as_dict=True)
        result = {}
        for key, query in {
            "categories": "SELECT id, name FROM category ORDER BY name",
            "producers": "SELECT id, name FROM producer ORDER BY name",
            "suppliers": "SELECT id, name FROM supplier ORDER BY name",
            "units": "SELECT id, value AS name FROM units ORDER BY value"
        }.items():
            cursor.execute(query)
            result[key] = cursor.fetchall()
        return result
    finally:
        conn.close()


# Получение списка товаров с поиском, фильтрацией и сортировкой
@router.get("/")
async def get_products(
    field: Literal["name", "price", "amount"] = "name",
    order: Literal["asc", "desc"] = "asc",
    search: str | None = None,
    supplier: str | None = None
):
    conn = getConnection()

    try:
        cursor = conn.cursor(as_dict=True)

        query = """
            SELECT
                p.article,
                p.unit_id,
                p.supplier_id,
                p.producer_id,
                p.category_id,
                p.image,
                p.name,
                category.name AS category,
                p.price,
                p.description,
                producer.name AS producer,
                supplier.name AS supplier,
                units.value AS unit,
                p.amount,
                p.discount
            FROM products p
            JOIN units ON units.id = p.unit_id
            JOIN supplier ON supplier.id = p.supplier_id
            JOIN producer ON producer.id = p.producer_id
            JOIN category ON category.id = p.category_id
            WHERE 1 = 1
        """

        params = []

        if search:
            search_value = f"%{search}%"

            query += """
                AND (
                    p.name LIKE %s
                    OR p.description LIKE %s
                    OR category.name LIKE %s
                    OR producer.name LIKE %s
                    OR supplier.name LIKE %s
                    OR units.value LIKE %s
                )
            """

            params.extend([search_value] * 6)

        if supplier and supplier != "Все поставщики":
            query += " AND supplier.name = %s"
            params.append(supplier)

        sort_fields = {
            "name": "p.name",
            "price": "p.price",
            "amount": "p.amount"
        }

        query += f" ORDER BY {sort_fields[field]} {order.upper()}"

        cursor.execute(query, tuple(params))

        return cursor.fetchall()

    finally:
        conn.close()


# Добавление товара
@router.post("/")
async def create_product(
    product: Product,
    admin: str = Depends(check_admin)
):
    conn = getConnection()

    try:
        cursor = conn.cursor(as_dict=True)

        cursor.execute(
            "SELECT article FROM products WHERE article = %s",
            product.article
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=400,
                detail="Товар с таким артикулом уже существует"
            )

        cursor.execute("""
            INSERT INTO products (
                article,
                name,
                unit_id,
                price,
                supplier_id,
                producer_id,
                category_id,
                discount,
                amount,
                description,
                image
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            product.article,
            product.name,
            product.unit_id,
            product.price,
            product.supplier_id,
            product.producer_id,
            product.category_id,
            product.discount,
            product.amount,
            product.description,
            product.image
        ))

        conn.commit()

        return {
            "message": "Товар успешно добавлен",
            "article": product.article
        }

    except HTTPException:
        raise

    except Exception:
        conn.rollback()
        raise HTTPException(
            status_code=400,
            detail="Не удалось добавить товар. Проверьте введённые данные"
        )

    finally:
        conn.close()


# Редактирование товара
@router.put("/{article}")
async def update_product(
    article: str,
    product: Product,
    admin: str = Depends(check_admin)
):
    conn = getConnection()

    try:
        cursor = conn.cursor(as_dict=True)

        cursor.execute(
            "SELECT article FROM products WHERE article = %s",
            article
        )

        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Товар не найден"
            )

        if product.article != article:
            cursor.execute(
                "SELECT article FROM products WHERE article = %s",
                product.article
            )

            if cursor.fetchone():
                raise HTTPException(
                    status_code=400,
                    detail="Товар с таким артикулом уже существует"
                )

        cursor.execute("""
            UPDATE products
            SET
                article = %s,
                name = %s,
                unit_id = %s,
                price = %s,
                supplier_id = %s,
                producer_id = %s,
                category_id = %s,
                discount = %s,
                amount = %s,
                description = %s
            WHERE article = %s
        """, (
            product.article,
            product.name,
            product.unit_id,
            product.price,
            product.supplier_id,
            product.producer_id,
            product.category_id,
            product.discount,
            product.amount,
            product.description,
            article
        ))

        conn.commit()

        return {
            "message": "Товар успешно обновлён",
            "article": product.article
        }

    except HTTPException:
        raise

    except Exception:
        conn.rollback()
        raise HTTPException(
            status_code=400,
            detail="Не удалось обновить товар"
        )

    finally:
        conn.close()


# Удаление товара
@router.delete("/{article}")
async def delete_product(
    article: str,
    admin: str = Depends(check_admin)
):
    conn = getConnection()

    try:
        cursor = conn.cursor(as_dict=True)

        cursor.execute(
            "SELECT article FROM products WHERE article = %s",
            article
        )

        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Товар не найден"
            )

        # Проверяем, используется ли товар в заказах
        cursor.execute("""
            SELECT TOP 1 article
            FROM order_items
            WHERE article = %s
        """, article)

        if cursor.fetchone():
            raise HTTPException(
                status_code=400,
                detail="Нельзя удалить товар, который присутствует в заказе"
            )

        cursor.execute(
            "DELETE FROM products WHERE article = %s",
            article
        )

        conn.commit()

        return {
            "message": "Товар успешно удалён"
        }

    except HTTPException:
        raise

    except Exception:
        conn.rollback()
        raise HTTPException(
            status_code=400,
            detail="Не удалось удалить товар"
        )

    finally:
        conn.close()


# Загрузка или замена изображения товара
@router.post("/{article}/image")
async def upload_product_image(
    article: str,
    image: UploadFile = File(...),
    admin: str = Depends(check_admin)
):
    conn = getConnection()

    try:
        cursor = conn.cursor(as_dict=True)

        cursor.execute(
            "SELECT image FROM products WHERE article = %s",
            article
        )

        product = cursor.fetchone()

        if not product:
            raise HTTPException(
                status_code=404,
                detail="Товар не найден"
            )

        if image.content_type not in [
            "image/jpeg",
            "image/png",
            "image/webp"
        ]:
            raise HTTPException(
                status_code=400,
                detail="Разрешены только JPG, PNG и WEBP изображения"
            )

        extension = {
            "image/jpeg": ".jpg",
            "image/png": ".png",
            "image/webp": ".webp"
        }[image.content_type]

        filename = f"{uuid4().hex}{extension}"
        file_path = IMAGE_DIR / filename

        content = await image.read()

        if not content:
            raise HTTPException(
                status_code=400,
                detail="Файл пустой"
            )

        if len(content) > 5 * 1024 * 1024:
            raise HTTPException(
                status_code=400,
                detail="Размер изображения не должен превышать 5 МБ"
            )

        with open(file_path, "wb") as file:
            file.write(content)

        old_image = product["image"]
        cursor.execute("""
            UPDATE products
            SET image = %s
            WHERE article = %s
        """, (filename, article))

        conn.commit()

        # Удаляем предыдущее пользовательское изображение после успешного обновления БД.
        if old_image and old_image not in {
            "101.jpg", "102.jpg", "103.jpg", "104.jpg", "105.jpg",
            "106.jpg", "107.jpg", "108.jpg", "109.jpg", "110.jpg"
        }:
            old_path = IMAGE_DIR / Path(old_image).name
            if old_path.is_file() and old_path != file_path:
                try:
                    old_path.unlink()
                except OSError:
                    pass

        return {
            "message": "Изображение успешно загружено",
            "image": filename,
            "url": f"/api/images/{filename}"
        }

    except HTTPException:
        raise

    except Exception:
        conn.rollback()
        if "file_path" in locals() and file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=400,
            detail="Не удалось загрузить изображение"
        )

    finally:
        conn.close()
