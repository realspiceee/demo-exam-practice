from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from passlib.context import CryptContext
from pydantic import BaseModel
from db import getConnection

router = APIRouter(prefix="/api/auth", tags=["auth"])
security = HTTPBearer(auto_error=False)
context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = "secret"


class LoginRequest(BaseModel):
    login: str
    password: str


class TokenRequest(BaseModel):
    token: str


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    if credentials is None:
        raise HTTPException(status_code=401, detail="Необходима авторизация")

    try:
        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=["HS256"]
        )
        login = payload.get("sub")
        if not login:
            raise HTTPException(status_code=401, detail="Недействительный токен")
    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Недействительный или просроченный токен"
        )

    conn = getConnection()
    try:
        cursor = conn.cursor(as_dict=True)
        cursor.execute("""
            SELECT
                users.login,
                users.surname,
                users.name,
                users.patronymic,
                roles.name AS role
            FROM users
            JOIN roles ON users.role_id = roles.id
            WHERE users.login = %s
        """, (login,))
        user = cursor.fetchone()
        if user is None:
            raise HTTPException(status_code=401, detail="Пользователь не найден")
        return user
    finally:
        conn.close()


@router.post("/")
async def login(body: LoginRequest):
    conn = getConnection()
    try:
        cursor = conn.cursor(as_dict=True)
        cursor.execute("""
            SELECT login, pass, surname, name, patronymic
            FROM users
            WHERE login = %s
        """, (body.login,))
        user = cursor.fetchone()

        if user is None or not context.verify(body.password, user["pass"]):
            raise HTTPException(status_code=401, detail="Неверный логин или пароль")

        token = jwt.encode(
            {
                "sub": user["login"],
                "exp": datetime.utcnow() + timedelta(minutes=60)
            },
            SECRET_KEY,
            algorithm="HS256"
        )
        return {
            "surname": user["surname"],
            "name": user["name"],
            "partonymic": user["patronymic"],
            "token": token
        }
    finally:
        conn.close()


@router.get("/me")
async def current_user(user: dict = Depends(get_current_user)):
    return {
        "login": user["login"],
        "surname": user["surname"],
        "name": user["name"],
        "patronymic": user["patronymic"],
        "role": user["role"]
    }


@router.post("/checktoken")
async def check_token(body: TokenRequest):
    try:
        payload = jwt.decode(body.token, SECRET_KEY, algorithms=["HS256"])
        login = payload.get("sub")
        if not login:
            raise HTTPException(status_code=401, detail="Недействительный токен")
    except JWTError:
        raise HTTPException(status_code=401, detail="Недействительный или просроченный токен")

    conn = getConnection()
    try:
        cursor = conn.cursor(as_dict=True)
        cursor.execute("""
            SELECT users.login, users.surname, users.name,
                   users.patronymic, roles.name AS role
            FROM users
            JOIN roles ON users.role_id = roles.id
            WHERE users.login = %s
        """, (login,))
        user = cursor.fetchone()
        if user is None:
            raise HTTPException(status_code=401, detail="Пользователь не найден")
        return user
    finally:
        conn.close()
