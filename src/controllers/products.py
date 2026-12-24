from fastapi import APIRouter
from db import getConnection
from typing import Literal

router = APIRouter(prefix="/api/products", tags=["products"])


# Получить список товаров с поиском, фильтрацией и сортировкой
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
                p.image,
                p.name,
                category.name AS category,
                p.price,
                p.description,
                producer.name AS producer,
                supplier.name AS supplier,
                units.value,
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
