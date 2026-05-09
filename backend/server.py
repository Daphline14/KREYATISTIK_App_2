from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import logging
import uuid
import random
import bcrypt
import jwt as pyjwt
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Literal

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr

from emergentintegrations.llm.chat import LlmChat, UserMessage


# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALGO = "HS256"
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")

app = FastAPI(title="KREYATISTIK API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("kreyatistik")


# ---------------- Helpers ----------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def create_access_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "access",
    }
    return pyjwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


async def get_current_user(request: Request) -> dict:
    auth = request.headers.get("Authorization", "")
    token = auth[7:] if auth.startswith("Bearer ") else request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="Non otantifye")
    try:
        payload = pyjwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
    except pyjwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token ekspire")
    except pyjwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token envalid")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Itilizatè pa egziste")
    return user


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


# ---------------- Models ----------------
class RegisterIn(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    phone: str
    password: str
    role: Literal["buyer", "artisan"] = "buyer"
    shop_name: Optional[str] = None
    craft_category: Optional[str] = None
    city: Optional[str] = None
    shop_description: Optional[str] = None


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class OtpVerifyIn(BaseModel):
    email: EmailStr
    code: str


class ProductIn(BaseModel):
    title: str
    description: str
    price_htg: float
    price_usd: float
    category: str
    image_base64: Optional[str] = None
    stock: int = 1


class OrderIn(BaseModel):
    product_id: str
    quantity: int = 1
    shipping_city: str
    shipping_country: str = "Haiti"


class ChatIn(BaseModel):
    message: str
    session_id: Optional[str] = None
    lang: Literal["ht", "fr", "en"] = "ht"


class FavToggle(BaseModel):
    product_id: str


class CheckoutIn(BaseModel):
    items: List[dict]  # [{product_id, quantity}]
    payment_method: Literal["moncash", "natcash", "stripe"] = "moncash"
    phone: str
    pin: str
    delivery_address: str
    delivery_city: str = "Pòtoprens"


class ProductUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price_htg: Optional[float] = None
    price_usd: Optional[float] = None
    category: Optional[str] = None
    image_base64: Optional[str] = None
    stock: Optional[int] = None
    discount_pct: Optional[int] = None


# ---------------- Auth Routes ----------------
@api_router.post("/auth/register")
async def register(data: RegisterIn, response: Response):
    email = data.email.lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Imèl la egziste deja")

    user_id = str(uuid.uuid4())
    otp_code = f"{random.randint(100000, 999999)}"
    user_doc = {
        "id": user_id,
        "email": email,
        "password_hash": hash_password(data.password),
        "first_name": data.first_name,
        "last_name": data.last_name,
        "phone": data.phone,
        "role": data.role,
        "shop_name": data.shop_name,
        "craft_category": data.craft_category,
        "city": data.city,
        "shop_description": data.shop_description,
        "is_verified": False,
        "otp_code": otp_code,
        "otp_expires": (datetime.now(timezone.utc) + timedelta(minutes=10)).isoformat(),
        "created_at": now_iso(),
        "avatar_url": None,
    }
    await db.users.insert_one(user_doc)
    logger.info(f"[OTP] {email} -> {otp_code}")  # mock OTP delivery

    token = create_access_token(user_id, email, data.role)
    response.set_cookie("access_token", token, httponly=True, samesite="lax", max_age=7 * 86400, path="/")
    user_doc.pop("_id", None)
    user_doc.pop("password_hash", None)
    user_doc.pop("otp_code", None)
    return {"token": token, "user": user_doc, "otp_dev": otp_code}


@api_router.post("/auth/verify-otp")
async def verify_otp(data: OtpVerifyIn):
    user = await db.users.find_one({"email": data.email.lower()})
    if not user:
        raise HTTPException(status_code=404, detail="Itilizatè pa jwenn")
    if user.get("otp_code") != data.code:
        raise HTTPException(status_code=400, detail="Kòd OTP la pa kòrèk")
    await db.users.update_one({"id": user["id"]}, {"$set": {"is_verified": True, "otp_code": None}})
    return {"ok": True, "message": "Kont ou verifye"}


@api_router.post("/auth/resend-otp")
async def resend_otp(payload: dict):
    email = (payload.get("email") or "").lower()
    user = await db.users.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=404, detail="Itilizatè pa jwenn")
    code = f"{random.randint(100000, 999999)}"
    await db.users.update_one({"id": user["id"]}, {"$set": {
        "otp_code": code,
        "otp_expires": (datetime.now(timezone.utc) + timedelta(minutes=10)).isoformat(),
    }})
    logger.info(f"[OTP-RESEND] {email} -> {code}")
    return {"ok": True, "otp_dev": code}


@api_router.post("/auth/login")
async def login(data: LoginIn, response: Response):
    user = await db.users.find_one({"email": data.email.lower()})
    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Imèl oswa modpas la pa kòrèk")
    token = create_access_token(user["id"], user["email"], user["role"])
    response.set_cookie("access_token", token, httponly=True, samesite="lax", max_age=7 * 86400, path="/")
    safe_user = {k: v for k, v in user.items() if k not in ("_id", "password_hash", "otp_code")}
    return {"token": token, "user": safe_user}


@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}


@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    user.pop("otp_code", None)
    return user


@api_router.post("/auth/forgot-password")
async def forgot_password(payload: dict):
    email = (payload.get("email") or "").lower()
    user = await db.users.find_one({"email": email})
    if user:
        token = str(uuid.uuid4())
        await db.password_resets.insert_one({
            "token": token, "user_id": user["id"],
            "expires_at": (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat(),
            "used": False,
        })
        logger.info(f"[RESET] {email} -> {token}")
    return {"ok": True, "message": "Si imèl la egziste, w ap resevwa yon lyen"}


# ---------------- Products ----------------
@api_router.get("/products")
async def list_products(category: Optional[str] = None, q: Optional[str] = None):
    query = {}
    if category and category != "all":
        query["category"] = category
    if q:
        query["title"] = {"$regex": q, "$options": "i"}
    items = await db.products.find(query, {"_id": 0}).to_list(200)
    return items


@api_router.get("/products/{product_id}")
async def get_product(product_id: str):
    p = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not p:
        raise HTTPException(status_code=404, detail="Pwodwi pa jwenn")
    return p


@api_router.post("/products")
async def create_product(data: ProductIn, user: dict = Depends(get_current_user)):
    if user["role"] != "artisan":
        raise HTTPException(status_code=403, detail="Sèlman atizan ka kreye pwodwi")
    pid = str(uuid.uuid4())
    doc = data.dict()
    doc.update({
        "id": pid,
        "artisan_id": user["id"],
        "artisan_name": user.get("shop_name") or f"{user['first_name']} {user['last_name']}",
        "city": user.get("city", "Pòtoprens"),
        "rating": 4.7,
        "sales": 0,
        "created_at": now_iso(),
    })
    await db.products.insert_one(doc)
    doc.pop("_id", None)
    return doc


# ---------------- Orders ----------------
@api_router.post("/orders")
async def create_order(data: OrderIn, user: dict = Depends(get_current_user)):
    product = await db.products.find_one({"id": data.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Pwodwi pa jwenn")
    oid = str(uuid.uuid4())
    total_htg = product["price_htg"] * data.quantity
    total_usd = product["price_usd"] * data.quantity
    order = {
        "id": oid,
        "buyer_id": user["id"],
        "buyer_name": f"{user['first_name']} {user['last_name']}",
        "artisan_id": product["artisan_id"],
        "product_id": data.product_id,
        "product_title": product["title"],
        "product_image": product.get("image_base64"),
        "quantity": data.quantity,
        "total_htg": total_htg,
        "total_usd": total_usd,
        "shipping_city": data.shipping_city,
        "shipping_country": data.shipping_country,
        "status": "new",  # new, preparing, shipped, delivered, cancelled
        "created_at": now_iso(),
    }
    await db.orders.insert_one(order)
    await db.products.update_one({"id": data.product_id}, {"$inc": {"sales": data.quantity}})
    order.pop("_id", None)
    return order


@api_router.get("/artisans")
async def list_artisans():
    items = await db.users.find({"role": "artisan"}, {"_id": 0, "password_hash": 0, "otp_code": 0}).to_list(50)
    out = []
    for u in items:
        prod_count = await db.products.count_documents({"artisan_id": u["id"]})
        u["products_count"] = prod_count
        u["subscribers"] = 1200 + prod_count * 250
        out.append(u)
    return out


@api_router.put("/products/{pid}")
async def update_product(pid: str, data: ProductUpdate, user: dict = Depends(get_current_user)):
    p = await db.products.find_one({"id": pid}, {"_id": 0})
    if not p:
        raise HTTPException(status_code=404, detail="Pwodwi pa jwenn")
    if p["artisan_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Pa pwodwi ou")
    update = {k: v for k, v in data.dict().items() if v is not None}
    await db.products.update_one({"id": pid}, {"$set": update})
    return {**p, **update}


@api_router.delete("/products/{pid}")
async def delete_product(pid: str, user: dict = Depends(get_current_user)):
    p = await db.products.find_one({"id": pid}, {"_id": 0})
    if not p or p["artisan_id"] != user["id"]:
        raise HTTPException(status_code=404, detail="Pa jwenn")
    await db.products.delete_one({"id": pid})
    return {"ok": True}


# Public artisan profile
@api_router.get("/artisans/{aid}")
async def public_artisan(aid: str):
    user = await db.users.find_one({"id": aid, "role": "artisan"}, {"_id": 0, "password_hash": 0, "otp_code": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Atizan pa jwenn")
    products = await db.products.find({"artisan_id": aid}, {"_id": 0}).to_list(50)
    orders = await db.orders.find({"artisan_id": aid}, {"_id": 0}).to_list(500)
    total_sales = sum(o["total_usd"] for o in orders)
    return {
        "user": user,
        "products": products,
        "stats": {
            "products_count": len(products),
            "sales_total": total_sales,
            "orders_count": len(orders),
            "subscribers": 6500 + len(products) * 137,  # mock follower count
        },
    }


# Favorites
@api_router.post("/favorites/toggle")
async def toggle_fav(data: FavToggle, user: dict = Depends(get_current_user)):
    existing = await db.favorites.find_one({"user_id": user["id"], "product_id": data.product_id})
    if existing:
        await db.favorites.delete_one({"_id": existing["_id"]})
        return {"favorited": False}
    await db.favorites.insert_one({"user_id": user["id"], "product_id": data.product_id, "created_at": now_iso()})
    return {"favorited": True}


@api_router.get("/favorites")
async def list_favorites(user: dict = Depends(get_current_user)):
    favs = await db.favorites.find({"user_id": user["id"]}, {"_id": 0}).to_list(200)
    pids = [f["product_id"] for f in favs]
    products = await db.products.find({"id": {"$in": pids}}, {"_id": 0}).to_list(200)
    return products


# Checkout (MonCash mock)
@api_router.post("/checkout")
async def checkout(data: CheckoutIn, user: dict = Depends(get_current_user)):
    if not data.items:
        raise HTTPException(status_code=400, detail="Panye vid")
    if len(data.pin) < 4:
        raise HTTPException(status_code=400, detail="PIN pa valid")
    order_ids = []
    total_htg = 0.0
    total_usd = 0.0
    for it in data.items:
        product = await db.products.find_one({"id": it["product_id"]}, {"_id": 0})
        if not product:
            continue
        qty = int(it.get("quantity", 1))
        oid = str(uuid.uuid4())
        thtg = product["price_htg"] * qty
        tusd = product["price_usd"] * qty
        total_htg += thtg
        total_usd += tusd
        await db.orders.insert_one({
            "id": oid,
            "buyer_id": user["id"],
            "buyer_name": f"{user['first_name']} {user['last_name']}",
            "artisan_id": product["artisan_id"],
            "product_id": product["id"],
            "product_title": product["title"],
            "product_image": product.get("image_base64"),
            "quantity": qty,
            "total_htg": thtg,
            "total_usd": tusd,
            "shipping_city": data.delivery_city,
            "shipping_country": "Haiti",
            "shipping_address": data.delivery_address,
            "payment_method": data.payment_method,
            "status": "new",
            "created_at": now_iso(),
        })
        await db.products.update_one({"id": product["id"]}, {"$inc": {"sales": qty}})
        order_ids.append(oid)
    txid = f"MC{uuid.uuid4().hex[:10].upper()}"
    return {
        "ok": True,
        "transaction_id": txid,
        "order_ids": order_ids,
        "total_htg": total_htg,
        "total_usd": total_usd,
        "payment_method": data.payment_method,
        "message": "Acha w la valide",
    }


@api_router.get("/orders/mine")
async def my_orders(user: dict = Depends(get_current_user)):
    field = "artisan_id" if user["role"] == "artisan" else "buyer_id"
    items = await db.orders.find({field: user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return items


# ---------------- Dashboard (artisan) ----------------
@api_router.get("/dashboard/artisan")
async def artisan_dashboard(user: dict = Depends(get_current_user)):
    if user["role"] != "artisan":
        raise HTTPException(status_code=403, detail="Sèlman atizan")
    orders = await db.orders.find({"artisan_id": user["id"]}, {"_id": 0}).to_list(500)
    total_htg = sum(o["total_htg"] for o in orders)
    total_usd = sum(o["total_usd"] for o in orders)
    pending = sum(1 for o in orders if o["status"] in ("new", "preparing"))
    # weekly sales (last 7 days bins)
    today = datetime.now(timezone.utc).date()
    weekly = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        day_total = sum(
            o["total_htg"] for o in orders
            if datetime.fromisoformat(o["created_at"]).date() == d
        )
        weekly.append({"day": d.strftime("%a"), "total": day_total})
    # top products
    products = await db.products.find({"artisan_id": user["id"]}, {"_id": 0}).sort("sales", -1).to_list(5)
    # category breakdown
    cat_map: dict = {}
    for o in orders:
        prod = next((p for p in products if p["id"] == o["product_id"]), None)
        cat = prod["category"] if prod else "Lòt"
        cat_map[cat] = cat_map.get(cat, 0) + o["total_htg"]
    categories = [{"name": k, "value": v} for k, v in cat_map.items()]
    unread = await db.messages.count_documents({"to_user": user["id"], "read": False})
    return {
        "revenue_htg": total_htg,
        "revenue_usd": total_usd,
        "orders_count": len(orders),
        "pending_orders": pending,
        "unread_messages": unread,
        "weekly_sales": weekly,
        "top_products": products,
        "categories": categories,
        "recent_orders": sorted(orders, key=lambda o: o["created_at"], reverse=True)[:8],
    }


# ---------------- Messages (mock) ----------------
@api_router.get("/messages")
async def list_messages(user: dict = Depends(get_current_user)):
    items = await db.messages.find(
        {"$or": [{"to_user": user["id"]}, {"from_user": user["id"]}]}, {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    return items


# ---------------- Training videos ----------------
@api_router.get("/training/videos")
async def training_videos():
    return [
        {"id": "v1", "title": "Kòman pou pran bèl foto pwodwi", "duration": "5:42",
         "thumbnail": "https://images.unsplash.com/photo-1542166498816-dcf3df2db47e?w=400",
         "lang": "ht"},
        {"id": "v2", "title": "Maketing dijital pou atizan", "duration": "8:15",
         "thumbnail": "https://images.unsplash.com/photo-1542166498816-dcf3df2db47e?w=400",
         "lang": "ht"},
        {"id": "v3", "title": "Jere kòmand ou byen", "duration": "6:30",
         "thumbnail": "https://images.unsplash.com/photo-1542166498816-dcf3df2db47e?w=400",
         "lang": "ht"},
    ]


# ---------------- Atis Nimerik (AI Assistant) ----------------
SYSTEM_PROMPTS = {
    "ht": "Ou se Atis Nimerik, yon asistan kiltirèl ayisyen ki ede atizan ak achtè sou platfòm KREYATISTIK. Ou pale Kreyòl Ayisyen ak chalè, fyète, e ou konnen kilti, ladobann, atizana ayisyen. Reponn an Kreyòl pa default. Ede moun ak konsèy sou pwodwi atizana, lavant, ak kilti.",
    "fr": "Tu es Atis Nimerik, un assistant culturel haïtien qui aide les artisans et les acheteurs sur la plateforme KREYATISTIK. Tu connais profondément la culture, l'art et l'artisanat haïtiens. Réponds en français avec chaleur et fierté culturelle.",
    "en": "You are Atis Nimerik, a Haitian cultural assistant helping artisans and buyers on the KREYATISTIK platform. You know Haitian culture, art and craftsmanship deeply. Respond in English with warmth and cultural pride.",
}


@api_router.post("/atis/chat")
async def atis_chat(data: ChatIn, user: dict = Depends(get_current_user)):
    session_id = data.session_id or f"{user['id']}-{uuid.uuid4()}"
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=session_id,
        system_message=SYSTEM_PROMPTS.get(data.lang, SYSTEM_PROMPTS["ht"]),
    ).with_model("anthropic", "claude-sonnet-4-5-20250929")
    try:
        reply = await chat.send_message(UserMessage(text=data.message))
    except Exception as e:
        logger.error(f"Atis error: {e}")
        raise HTTPException(status_code=500, detail=f"Atis pa ka reponn: {e}")
    await db.atis_messages.insert_one({
        "session_id": session_id, "user_id": user["id"],
        "user_msg": data.message, "bot_msg": reply, "lang": data.lang,
        "created_at": now_iso(),
    })
    return {"session_id": session_id, "reply": reply}


@api_router.get("/atis/history/{session_id}")
async def atis_history(session_id: str, user: dict = Depends(get_current_user)):
    items = await db.atis_messages.find(
        {"session_id": session_id, "user_id": user["id"]}, {"_id": 0}
    ).sort("created_at", 1).to_list(100)
    return items


# ---------------- Health ----------------
@api_router.get("/")
async def root():
    return {"service": "KREYATISTIK API", "status": "ok"}


# ---------------- Seed data ----------------
async def seed():
    await db.users.create_index("email", unique=True)
    await db.products.create_index("id", unique=True)

    admin_email = os.environ.get("ADMIN_EMAIL", "admin@kreyatistik.com")
    admin_pw = os.environ.get("ADMIN_PASSWORD", "Admin123!")
    if not await db.users.find_one({"email": admin_email}):
        await db.users.insert_one({
            "id": str(uuid.uuid4()), "email": admin_email,
            "password_hash": hash_password(admin_pw),
            "first_name": "Admin", "last_name": "KREYATISTIK", "phone": "+50900000000",
            "role": "artisan", "shop_name": "Boutik Demo",
            "craft_category": "Penti", "city": "Pòtoprens",
            "shop_description": "Boutik demonstrasyon ofisyèl",
            "is_verified": True, "created_at": now_iso(),
        })

    # Demo artisan
    artisan = await db.users.find_one({"email": "marie@kreyatistik.com"})
    if not artisan:
        aid = str(uuid.uuid4())
        await db.users.insert_one({
            "id": aid, "email": "marie@kreyatistik.com",
            "password_hash": hash_password("Marie123!"),
            "first_name": "Marie", "last_name": "Joseph", "phone": "+50934567890",
            "role": "artisan", "shop_name": "Atelye Marie",
            "craft_category": "Penti", "city": "Jakmèl",
            "shop_description": "Penti tradisyonèl ayisyen",
            "is_verified": True, "created_at": now_iso(),
        })
        artisan = await db.users.find_one({"id": aid})

    # Demo buyer
    if not await db.users.find_one({"email": "buyer@kreyatistik.com"}):
        await db.users.insert_one({
            "id": str(uuid.uuid4()), "email": "buyer@kreyatistik.com",
            "password_hash": hash_password("Buyer123!"),
            "first_name": "Jean", "last_name": "Pierre", "phone": "+13055551234",
            "role": "buyer", "city": "Miami",
            "is_verified": True, "created_at": now_iso(),
        })

    # Seed products
    if await db.products.count_documents({}) == 0:
        sample = [
            {"title": "Sandal Fanm Kwi", "description": "Sandal fanm fèt alamen ak kwi natirèl.",
             "price_htg": 4500, "price_usd": 35.0, "category": "Valiz/Sandal", "discount_pct": 10,
             "image_base64": "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600", "stock": 8},
            {"title": "Sandal Gason Bwa", "description": "Sandal gason klasik tradisyon ayisyen.",
             "price_htg": 4000, "price_usd": 30.0, "category": "Valiz/Sandal",
             "image_base64": "https://images.unsplash.com/photo-1603487742131-4160ec999306?w=600", "stock": 12},
            {"title": "Valiz Vèvè Tradisyonèl", "description": "Valiz dekore ak vèvè ayisyen.",
             "price_htg": 10000, "price_usd": 75.0, "category": "Valiz/Sandal", "discount_pct": 15,
             "image_base64": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600", "stock": 5},
            {"title": "Rad Fanm Kreyòl", "description": "Rad tradisyonèl fanm ayisyen, koulè vivan.",
             "price_htg": 6500, "price_usd": 50.0, "category": "Rad/Bijou", "discount_pct": 25,
             "image_base64": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600", "stock": 10},
            {"title": "Rad Gason Tradisyonèl", "description": "Chemiz gason ak modèl ayisyen.",
             "price_htg": 5000, "price_usd": 38.0, "category": "Rad/Bijou",
             "image_base64": "https://images.unsplash.com/photo-1602810316693-3667c854239a?w=600", "stock": 15},
            {"title": "Bijou Kolye Koray", "description": "Kolye fèt alamen ak koray ak pèl natirèl.",
             "price_htg": 4200, "price_usd": 32.0, "category": "Rad/Bijou", "discount_pct": 30,
             "image_base64": "https://images.unsplash.com/photo-1673041246809-163852417b21?w=600", "stock": 8},
            {"title": "Tablo \"Mache Ayisyen\"", "description": "Penti orijinal mache popilè ayisyen.",
             "price_htg": 12500, "price_usd": 95.0, "category": "Penti",
             "image_base64": "https://images.unsplash.com/photo-1742648592366-b8b0c847fa00?w=600", "stock": 1},
            {"title": "Tablo Vodou Karayibeyen", "description": "Penti senbolik kilti vodou.",
             "price_htg": 18000, "price_usd": 140.0, "category": "Penti", "discount_pct": 10,
             "image_base64": "https://images.unsplash.com/photo-1728827895956-ef24b6c4f2b5?w=600", "stock": 1},
            {"title": "Tanbou Vodou Tradisyonèl", "description": "Tanbou fèt alamen pou seremoni.",
             "price_htg": 15000, "price_usd": 115.0, "category": "Enstriman",
             "image_base64": "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=600", "stock": 3},
            {"title": "Akseswa Gason Bag Kwi", "description": "Akseswa gason kalite siperyè.",
             "price_htg": 3200, "price_usd": 25.0, "category": "Rad/Bijou",
             "image_base64": "https://images.unsplash.com/photo-1547949003-9792a18a2601?w=600", "stock": 20},
        ]
        # Seed extra artisans
        extra_artisans = [
            {"email": "darlla@kreyatistik.com", "first_name": "Darlla", "last_name": "Elisabeth",
             "shop_name": "Atelye Darlla", "craft_category": "Rad/Bijou", "city": "Petyonvil",
             "shop_description": "Estilis ayisyen, kreyatè rad ak bijou kreyòl"},
            {"email": "patrick@kreyatistik.com", "first_name": "Patrick", "last_name": "Joseph",
             "shop_name": "Bwa Patrick", "craft_category": "Eskilti", "city": "Kafou",
             "shop_description": "Eskiltè bwa mahogany"},
        ]
        for ea in extra_artisans:
            if not await db.users.find_one({"email": ea["email"]}):
                await db.users.insert_one({
                    "id": str(uuid.uuid4()), "email": ea["email"],
                    "password_hash": hash_password("Demo123!"),
                    "phone": "+50934000000", "role": "artisan",
                    "is_verified": True, "created_at": now_iso(),
                    **ea,
                })
        all_artisans = await db.users.find({"role": "artisan"}, {"_id": 0}).to_list(20)
        for i, p in enumerate(sample):
            chosen = all_artisans[i % len(all_artisans)]
            p.update({
                "id": str(uuid.uuid4()),
                "artisan_id": chosen["id"],
                "artisan_name": chosen.get("shop_name") or f"{chosen['first_name']} {chosen['last_name']}",
                "city": chosen.get("city", "Pòtoprens"),
                "rating": round(4.3 + random.random() * 0.7, 1),
                "sales": random.randint(0, 25),
                "discount_pct": p.get("discount_pct", 0),
                "created_at": now_iso(),
            })
            await db.products.insert_one(p)


@app.on_event("startup")
async def startup():
    try:
        await seed()
        logger.info("Seed terminé")
    except Exception as e:
        logger.error(f"Seed err: {e}")


@app.on_event("shutdown")
async def shutdown():
    client.close()


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
