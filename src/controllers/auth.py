
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
from db import getConnection


class LoginRequest(BaseModel):
    login: str
    password: str


class TokenRequest(BaseModel):
    token: str


class LoginResponse(BaseModel):
    surname: str
    name: str
    partonymic: str
    token: str


router = APIRouter(prefix="/api/auth", tags=["auth"])

context = CryptContext(schemes=["bcrypt"], deprecated="auto")


@router.post("/", response_model=LoginResponse)
async def login(body: LoginRequest):
    return checkPass(body)


@router.post("/checktoken")
async def check_token(body: TokenRequest):
    return checkToken(body.token)


def checkPass(body: LoginRequest):
    conn = getConnection()
    try:
        cursor = conn.cursor(as_dict=True)

        cursor.execute(
            "SELECT login, pass, surname, name, patronymic "
            "FROM users WHERE login = %s",
            body.login
        )

        user = cursor.fetchone()

        if user is None:
            raise HTTPException(
                status_code=401,
                detail="Пользователь не найден"
            )

        if not context.verify(body.password, user["pass"]):
            raise HTTPException(
                status_code=401,
                detail="Неверный пароль"
            )

        return LoginResponse(
            surname=user["surname"],
            name=user["name"],
            partonymic=user["patronymic"],
            token=createToken(user["login"])
        )

    finally:
        conn.close()


def createToken(login: str):
    expired = datetime.utcnow() + timedelta(minutes=60)

    body = {
        "sub": login,
        "exp": expired
    }

    return jwt.encode(body, "secret", algorithm="HS256")


def checkToken(token: str):
    payload = jwt.decode(
        token=token,
        key="secret",
        algorithms=["HS256"]
    )

    login = payload.get("sub")

    conn = getConnection()
    try:
        cursor = conn.cursor(as_dict=True)

        cursor.execute("""
            SELECT login, roles.name
            FROM users
            JOIN roles ON users.role_id = roles.id
            WHERE login = %s
        """, login)

        return cursor.fetchone()

    finally:
        conn.close()
