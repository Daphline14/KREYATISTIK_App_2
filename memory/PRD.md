# KREYATISTIK - PRD

## Vision
Plateforme numérique mobile axée sur le créole haïtien qui connecte les artisans locaux à la diaspora et aux marchés internationaux via une app Expo (iOS/Android).

## MVP Implémenté (v1.0.0)

### Authentification (JWT)
- Inscription multi-étapes (Profil → Type compte buyer/artisan → OTP)
- Connexion email/mot de passe avec gestion d'erreurs en Kreyòl
- Vérification OTP 6 chiffres avec compte à rebours 60s, renvoi
- Boutons Google/Apple OAuth (UI prête, intégration future)
- Mot de passe oublié (lien)

### Marketplace (Acheteur)
- Catalogue produits avec recherche, filtres catégories (Penti, Eskilti, Tekstil, Bijou, Seramik)
- Bannière hero + cartes produits 2-colonnes avec prix HTG/USD
- Page détail produit avec fil d'Ariane, infos artisan, CTA "Achte Kounye a"
- Création de commande, suivi avec statuts colorés

### Tableau de bord Artisan
- 4 KPI cards (CA HTG/USD, total commandes, pendantes, messages)
- Graphique barres ventes 7/30/90 jours
- Top 5 produits avec barres de progression
- Liste commandes récentes avec badges de statut
- Carrousel formations (3 vidéos)

### Atis Nimerik (IA Culturelle) ⭐
- Chat avec **Claude Sonnet 4.5** via Emergent LLM Key
- Système trilingue (Kreyòl/Français/Anglais)
- Système de session persistante
- Suggestions rapides au démarrage

### Profil
- Avatar, infos compte, badge rôle/vérifié
- Menu paramètres (langue, sécurité, notifications)
- Déconnexion

### Identité de marque
- Couleurs: Orange #E67E22 (CTA), Brun #6E4B3A, Noir, Blanc
- Logo officiel KREYATISTIK intégré
- Splash screen avec logo
- Default langue: Kreyòl Ayisyen

## Stack
- **Frontend**: React Native Expo (SDK 54), expo-router (file-based routing)
- **Backend**: FastAPI + Motor (MongoDB async)
- **DB**: MongoDB (collections: users, products, orders, messages, atis_messages)
- **AI**: Claude Sonnet 4.5 (anthropic via Emergent LLM Key)
- **Auth**: JWT (7j expiry) + bcrypt + AsyncStorage

## Données de test
3 comptes seedés (cf. `/app/memory/test_credentials.md`)
6 produits artisanat haïtien avec prix HTG/USD, photos Unsplash

## Innovation business
**Atis Nimerik** = avantage concurrentiel unique. Aucune autre marketplace n'offre un assistant IA culturel natif en Kreyòl. Drive engagement, conversion et différenciation sur la diaspora.

## Roadmap (prochaines itérations)
- Paiements MonCash/Stripe réels
- Chat temps-réel artisan ↔ acheteur (WebSocket)
- Module formations payantes (vidéos)
- Mode hors ligne SQLite + sync
- Gestion produits côté artisan (CRUD + upload photos)
- Sélecteur de langues complet (FR/EN)
- Notifications push
