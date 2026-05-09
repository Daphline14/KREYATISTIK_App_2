# KREYATISTIK — PRD v2.0

## Vision
Plateforme numérique mobile axée sur le créole haïtien qui connecte les artisans locaux à la diaspora et aux marchés internationaux via une app Expo (iOS/Android).

## v2.0 — Refonte complète UI/UX (style parchemin/artisanal)

### Design System
- **Palette parchemin/terre**: fond beige #F5EFE4, primary orange #D97A2C, secondary brun #6E4B3A, accent noir, surface crème #FAF5EA
- Boutons ovales (border-radius 999) avec ombres douces
- Logo officiel KREYATISTIK omniprésent
- Typographie 900 weight pour les titres, lettering espacé

### Flow utilisateur complet
1. **Splash** logo K + KREYATISTIK
2. **Welcome** — choix de rôle Atis/Atizan vs Kliyan
3. **Login** distinct par rôle (avec preset email pré-rempli)
4. **Inscription** dédiée:
   - Buyer: 1 page avec bloc bienvenue + mission
   - Artisan: 4 sections (Info perso + bio, Atelye/biznis + catégorie, Verifikasyon, Sekirite)
5. **OTP** 6 chiffres + countdown 60s
6. **Tabs (5)**: Akèy / Kategori / Mesaj / Panye / Pwòfil — barre brune en bas

### Écrans nouveaux (vs v1)
- **Home** redesign 3-col grid avec onglets Pwòdwi/Fabrikan + filtres catégories (Tout/Valiz-Sandal/Rad-Bijou/Penti/Eskilti/Enstriman) + badges RABÈ
- **Catégories** grille 2-col avec aperçu image
- **Messages** liste conversations (mock pour MVP)
- **Panier** avec checkboxes, qté, total, bouton vert PEYE
- **Checkout** — choix MonCash/NatCash/Stripe + phone + PIN + adresse + récap détaillé
- **Order Success** — animation ressort + check vert + transaction ID
- **Artisan public profile** style DARLLA — avatar, abonnés, stats Pwòdwi/Lavant/Kòmann, galerie collection
- **My Kreyatistik** profil avec menu (Favori/Koupon/Istorik/Acha/Lye livrezon/Atis IA/Paramèt)
- **Settings** sélecteur Kreyòl 🇭🇹 / Français 🇫🇷 / English 🇬🇧
- **My Products** (artisan) — CRUD complet ajouter/modifier/supprimer

### Backend ajouts
- `POST /api/checkout` — paiement MonCash mocké multi-articles avec validation PIN, retourne `MC###` transaction ID
- `GET /api/artisans` — liste publique des artisans avec stats
- `GET /api/artisans/{id}` — profil public + galerie + stats subscribers/sales
- `POST /api/favorites/toggle` — favoris persistés DB
- `GET /api/favorites` — liste favoris user
- `PUT/DELETE /api/products/{id}` — édition/suppression sécurisée artisan
- 4 artisans seedés (Boutik Demo, Atelye Marie, Atelye Darlla, Bwa Patrick)
- 10 produits réalistes catégorisés Valiz/Sandal, Rad/Bijou, Penti, Eskilti, Enstriman, avec discount_pct

### Atis Nimerik IA (gardé)
- Chat **Claude Sonnet 4.5** via Emergent LLM Key
- Trilingue (Kreyòl par défaut)
- Sessions persistantes
- Bouton flottant + accessible via /atis depuis profil & home header

### Cart local (AsyncStorage)
- État géré par `CartProvider`
- Multi-articles, quantités, sélection
- Persiste entre sessions

## Tests
- 26/26 backend pytest passing (login, register, products, orders, dashboard, atis, checkout, favorites, artisans public)
- Frontend e2e validé: welcome→login→home→product→cart→checkout→success ✓
- Bug fixé: `db.users.insert_one` mutait le dict avec `_id` ObjectId → ajout `pop('_id')`

## MOCKED
- OTP delivery (logs + `otp_dev` field)
- MonCash/NatCash/Stripe payment (validation PIN length, mock txid)
- Messages tab (3 conversations statiques)
- Photos artisan/produits (URLs Unsplash)

## Stack
- Expo Router file-based + Stack/Tabs
- React Native + StyleSheet
- AsyncStorage pour token + lang + cart
- FastAPI + Motor MongoDB + bcrypt + JWT 7j
- emergentintegrations.LlmChat + Claude Sonnet 4.5

## Roadmap
1. WebSocket chat temps-réel artisan↔acheteur (remplacer mock messages)
2. Upload photos via expo-image-picker (au lieu URL)
3. MonCash réel (partnership requis)
4. Mode hors-ligne SQLite + queue sync
5. Notifications push Expo
6. Coupons + promo codes au checkout
7. Pages "Atelye/Evènman" sur profil artisan public
