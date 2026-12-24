
from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from datetime import date
from jose import jwt, JWTError
from db import getConnection

router = APIRouter(prefix="/api/orders", tags=["orders"])

security = HTTPBearer()


# Проверка авторизации и получение роли пользователя
def get_user_role(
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
        """, (login,))

        user = cursor.fetchone()

        if user is None:
            raise HTTPException(
                status_code=401,
                detail="Пользователь не найден"
            )

        return user["role"]

    finally:
        conn.close()


# Доступ для администратора и менеджера
def require_manager_or_admin(
    role: str = Depends(get_user_role)
):
    if role not in ["Администратор", "Менеджер"]:
        raise HTTPException(
            status_code=403,
            detail="Нет доступа к заказам"
        )


# Доступ только для администратора
def require_admin(
    role: str = Depends(get_user_role)
):
    if role != "Администратор":
        raise HTTPException(
            status_code=403,
            detail="Доступ разрешён только администратору"
        )


class OrderRequest(BaseModel):
    order_number: int
    order_date: date
    delivery_date: date | None = None
    dp_id: int | None = None
    client_id: int
    code: int | None = None
    status_id: int


# Справочники для формы заказа
@router.get("/options")
async def get_order_options(
    _: None = Depends(require_manager_or_admin)
):
    conn = getConnection()
    try:
        cursor = conn.cursor(as_dict=True)
        cursor.execute("SELECT id, name FROM status ORDER BY id")
        statuses = cursor.fetchall()
        cursor.execute("SELECT id, address FROM delivery_points ORDER BY id")
        delivery_points = cursor.fetchall()
        cursor.execute("""
            SELECT id, surname, name, patronymic
            FROM users
            WHERE role_id = 3
            ORDER BY surname, name
        """)
        clients = cursor.fetchall()
        return {
            "statuses": statuses,
            "delivery_points": delivery_points,
            "clients": clients
        }
    finally:
        conn.close()


# Получить список заказов
@router.get("/")
async def get_orders(
    _: None = Depends(require_manager_or_admin)
):
    conn = getConnection()
    try:
        cursor = conn.cursor(as_dict=True)

        cursor.execute("""
            SELECT
                o.order_number,
                o.order_date,
                o.delivery_date,
                o.dp_id,
                o.client_id,
                o.code,
                o.status_id,
                s.name AS status,
                dp.address AS delivery_point
            FROM orders o
            JOIN status s ON s.id = o.status_id
            LEFT JOIN delivery_points dp ON dp.id = o.dp_id
            ORDER BY o.order_number
        """)

        return cursor.fetchall()

    finally:
        conn.close()


# Добавить заказ
@router.post("/")
async def create_order(
    body: OrderRequest,
    _: None = Depends(require_admin)
):
    conn = getConnection()
    try:
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO orders (
                order_number,
                order_date,
                delivery_date,
                dp_id,
                client_id,
                code,
                status_id
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, (
            body.order_number,
            body.order_date,
            body.delivery_date,
            body.dp_id,
            body.client_id,
            body.code,
            body.status_id
        ))

        conn.commit()

        return {
            "message": "Заказ успешно добавлен",
            "order_number": body.order_number
        }

    except HTTPException:
        conn.rollback()
        raise

    except Exception:
        conn.rollback()
        raise HTTPException(
            status_code=400,
            detail="Не удалось добавить заказ"
        )

    finally:
        conn.close()


# Изменить заказ
@router.put("/{order_number}")
async def update_order(
    order_number: int,
    body: OrderRequest,
    _: None = Depends(require_admin)
):
    conn = getConnection()
    try:
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE orders
            SET
                order_date = %s,
                delivery_date = %s,
                dp_id = %s,
                client_id = %s,
                code = %s,
                status_id = %s
            WHERE order_number = %s
        """, (
            body.order_date,
            body.delivery_date,
            body.dp_id,
            body.client_id,
            body.code,
            body.status_id,
            order_number
        ))

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Заказ не найден"
            )

        conn.commit()

        return {
            "message": "Заказ успешно обновлён",
            "order_number": order_number
        }

    except HTTPException:
        conn.rollback()
        raise

    except Exception:
        conn.rollback()
        raise HTTPException(
            status_code=400,
            detail="Не удалось обновить заказ"
        )

    finally:
        conn.close()


# Удалить заказ
@router.delete("/{order_number}")
async def delete_order(
    order_number: int,
    _: None = Depends(require_admin)
):
    conn = getConnection()
    try:
        cursor = conn.cursor()

        cursor.execute("""
            DELETE FROM order_items
            WHERE order_number = %s
        """, order_number)

        cursor.execute("""
            DELETE FROM orders
            WHERE order_number = %s
        """, order_number)

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Заказ не найден"
            )

        conn.commit()

        return {"message": "Заказ успешно удалён"}

    except HTTPException:
        conn.rollback()
        raise

    except Exception:
        conn.rollback()
        raise HTTPException(
            status_code=400,
            detail="Не удалось удалить заказ"
        )

    finally:
        conn.close()
