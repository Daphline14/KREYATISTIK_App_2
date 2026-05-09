"""Backend API tests for KREYATISTIK"""
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("EXPO_PUBLIC_BACKEND_URL", "https://diaspora-connect-37.preview.emergentagent.com").rstrip("/")


# ---------------- Health ----------------
class TestHealth:
    def test_root(self, api):
        r = api.get(f"{BASE_URL}/api/")
        assert r.status_code == 200
        body = r.json()
        assert body.get("status") == "ok"


# ---------------- Auth ----------------
class TestAuth:
    def test_login_buyer(self, api):
        r = api.post(f"{BASE_URL}/api/auth/login", json={
            "email": "buyer@kreyatistik.com", "password": "Buyer123!"
        })
        assert r.status_code == 200
        d = r.json()
        assert "token" in d and d["user"]["role"] == "buyer"
        assert d["user"]["email"] == "buyer@kreyatistik.com"
        assert "_id" not in d["user"]
        assert "password_hash" not in d["user"]

    def test_login_artisan(self, api):
        r = api.post(f"{BASE_URL}/api/auth/login", json={
            "email": "marie@kreyatistik.com", "password": "Marie123!"
        })
        assert r.status_code == 200
        assert r.json()["user"]["role"] == "artisan"

    def test_login_admin(self, api):
        r = api.post(f"{BASE_URL}/api/auth/login", json={
            "email": "admin@kreyatistik.com", "password": "Admin123!"
        })
        assert r.status_code == 200

    def test_login_invalid(self, api):
        r = api.post(f"{BASE_URL}/api/auth/login", json={
            "email": "buyer@kreyatistik.com", "password": "wrong"
        })
        assert r.status_code == 401

    def test_me_requires_auth(self, api):
        r = api.get(f"{BASE_URL}/api/auth/me")
        assert r.status_code == 401

    def test_me_with_token(self, buyer_session, api):
        r = api.get(f"{BASE_URL}/api/auth/me")
        assert r.status_code == 200
        assert r.json()["email"] == "buyer@kreyatistik.com"

    def test_register_and_otp_dev(self, api):
        email = f"TEST_user_{uuid.uuid4().hex[:8]}@example.com"
        r = api.post(f"{BASE_URL}/api/auth/register", json={
            "first_name": "Test", "last_name": "User", "email": email,
            "phone": "+50912345678", "password": "Pass123!", "role": "buyer",
        })
        assert r.status_code == 200, r.text
        d = r.json()
        assert "otp_dev" in d and len(d["otp_dev"]) == 6
        # verify OTP
        r2 = api.post(f"{BASE_URL}/api/auth/verify-otp", json={"email": email, "code": d["otp_dev"]})
        assert r2.status_code == 200


# ---------------- Products ----------------
class TestProducts:
    def test_list_products(self, api):
        r = api.get(f"{BASE_URL}/api/products")
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list) and len(items) >= 5
        p = items[0]
        for k in ("id", "title", "price_htg", "price_usd", "category", "artisan_id", "artisan_name"):
            assert k in p, f"missing {k} in product"
        assert "_id" not in p

    def test_filter_by_category(self, api):
        r = api.get(f"{BASE_URL}/api/products", params={"category": "Penti"})
        assert r.status_code == 200
        items = r.json()
        assert all(x["category"] == "Penti" for x in items)

    def test_get_single_product(self, api):
        items = api.get(f"{BASE_URL}/api/products").json()
        pid = items[0]["id"]
        r = api.get(f"{BASE_URL}/api/products/{pid}")
        assert r.status_code == 200
        assert r.json()["id"] == pid

    def test_get_missing_product(self, api):
        r = api.get(f"{BASE_URL}/api/products/does-not-exist")
        assert r.status_code == 404

    def test_buyer_cannot_create_product(self, api, buyer_session):
        r = api.post(f"{BASE_URL}/api/products", json={
            "title": "TEST_prod", "description": "x", "price_htg": 100,
            "price_usd": 1, "category": "Penti", "stock": 1,
        })
        assert r.status_code == 403

    def test_artisan_can_create_update_delete(self, api, artisan_session):
        # Create
        payload = {
            "title": "TEST_KrejP1", "description": "Test product",
            "price_htg": 1000, "price_usd": 10, "category": "Penti", "stock": 5,
        }
        r = api.post(f"{BASE_URL}/api/products", json=payload)
        assert r.status_code == 200, r.text
        prod = r.json()
        pid = prod["id"]
        assert prod["title"] == "TEST_KrejP1"
        assert prod["artisan_id"]

        # GET to verify persisted
        r2 = api.get(f"{BASE_URL}/api/products/{pid}")
        assert r2.status_code == 200
        assert r2.json()["title"] == "TEST_KrejP1"

        # Update
        r3 = api.put(f"{BASE_URL}/api/products/{pid}", json={"price_htg": 2000})
        assert r3.status_code == 200
        r4 = api.get(f"{BASE_URL}/api/products/{pid}")
        assert r4.json()["price_htg"] == 2000

        # Delete
        r5 = api.delete(f"{BASE_URL}/api/products/{pid}")
        assert r5.status_code == 200
        r6 = api.get(f"{BASE_URL}/api/products/{pid}")
        assert r6.status_code == 404


# ---------------- Artisans ----------------
class TestArtisans:
    def test_list_artisans(self, api):
        r = api.get(f"{BASE_URL}/api/artisans")
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list) and len(items) >= 1
        a = items[0]
        assert "products_count" in a
        assert "password_hash" not in a

    def test_public_artisan_profile(self, api):
        artisans = api.get(f"{BASE_URL}/api/artisans").json()
        aid = artisans[0]["id"]
        r = api.get(f"{BASE_URL}/api/artisans/{aid}")
        assert r.status_code == 200
        d = r.json()
        assert "user" in d and "products" in d and "stats" in d
        assert "password_hash" not in d["user"]


# ---------------- Favorites ----------------
class TestFavorites:
    def test_toggle_favorite(self, api, buyer_session):
        items = api.get(f"{BASE_URL}/api/products").json()
        pid = items[0]["id"]
        # toggle on
        r = api.post(f"{BASE_URL}/api/favorites/toggle", json={"product_id": pid})
        assert r.status_code == 200
        first_state = r.json()["favorited"]
        # toggle off
        r2 = api.post(f"{BASE_URL}/api/favorites/toggle", json={"product_id": pid})
        assert r2.json()["favorited"] != first_state

    def test_favorites_requires_auth(self, api):
        r = api.get(f"{BASE_URL}/api/favorites")
        assert r.status_code == 401


# ---------------- Checkout ----------------
class TestCheckout:
    def test_checkout_moncash(self, api, buyer_session):
        items = api.get(f"{BASE_URL}/api/products").json()
        pid = items[0]["id"]
        r = api.post(f"{BASE_URL}/api/checkout", json={
            "items": [{"product_id": pid, "quantity": 2}],
            "payment_method": "moncash",
            "phone": "+50912345678",
            "pin": "1234",
            "delivery_address": "TEST 12 Rue Capois",
            "delivery_city": "Pòtoprens",
        })
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["ok"] is True
        assert d["transaction_id"].startswith("MC")
        assert len(d["order_ids"]) == 1
        assert d["total_htg"] > 0

    def test_checkout_invalid_pin(self, api, buyer_session):
        items = api.get(f"{BASE_URL}/api/products").json()
        r = api.post(f"{BASE_URL}/api/checkout", json={
            "items": [{"product_id": items[0]["id"], "quantity": 1}],
            "payment_method": "moncash", "phone": "+509", "pin": "12",
            "delivery_address": "x", "delivery_city": "x",
        })
        assert r.status_code == 400

    def test_checkout_empty_items(self, api, buyer_session):
        r = api.post(f"{BASE_URL}/api/checkout", json={
            "items": [], "payment_method": "moncash", "phone": "+509",
            "pin": "1234", "delivery_address": "x", "delivery_city": "x",
        })
        assert r.status_code == 400


# ---------------- Orders ----------------
class TestOrders:
    def test_my_orders_buyer(self, api, buyer_session):
        r = api.get(f"{BASE_URL}/api/orders/mine")
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ---------------- Dashboard ----------------
class TestDashboard:
    def test_artisan_dashboard(self, api, artisan_session):
        r = api.get(f"{BASE_URL}/api/dashboard/artisan")
        assert r.status_code == 200
        d = r.json()
        for k in ("revenue_htg", "orders_count", "weekly_sales", "top_products", "recent_orders", "categories"):
            assert k in d
        assert len(d["weekly_sales"]) == 7

    def test_buyer_cannot_access_artisan_dashboard(self, api, buyer_session):
        r = api.get(f"{BASE_URL}/api/dashboard/artisan")
        assert r.status_code == 403


# ---------------- Atis AI ----------------
class TestAtis:
    def test_atis_chat_returns_reply(self, api, buyer_session):
        r = api.post(f"{BASE_URL}/api/atis/chat", json={
            "message": "Bonjou", "lang": "ht"
        }, timeout=60)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d.get("reply") and len(d["reply"]) > 0
        assert d.get("session_id")


# ---------------- Training ----------------
class TestTraining:
    def test_videos(self, api):
        r = api.get(f"{BASE_URL}/api/training/videos")
        assert r.status_code == 200
        assert len(r.json()) >= 1
