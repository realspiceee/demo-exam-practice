from fastapi import APIRouter
from db import getConnection
from typing import Literal

router = APIRouter(prefix="/api/products", tags=["products"])


# Получить список всех продуктов
@router.get("/")
async def get_products(
    field: Literal["name", "price"] = "name",
    order: Literal["asc", "desc"] = "asc"
):
    conn = getConnection()
    try:
        cursor = conn.cursor(as_dict=True)

        query = f"""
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
            ORDER BY {field} {order}
        """

        cursor.execute(query)
        return cursor.fetchall()

    finally:
        conn.close()