import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

export const api = axios.create({ baseURL: `${BASE}/api`, timeout: 30000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");
  if (token) {
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function setToken(token: string | null) {
  if (token) await AsyncStorage.setItem("token", token);
  else await AsyncStorage.removeItem("token");
}

// New palette inspired by the demo video — warm parchment/earthy tones
export const COLORS = {
  primary: "#D97A2C",        // warm ocre/orange (CTA)
  primaryDark: "#B85F1F",
  secondary: "#6E4B3A",      // earthy brown
  secondaryDark: "#4E3528",
  accent: "#1F1209",         // deep brown for text
  bg: "#F5EFE4",             // parchment/cream background
  bgAlt: "#EBE2D2",          // slightly darker cream for headers/cards alt
  surface: "#FAF5EA",        // surface card
  text: "#2A1A0F",
  textMuted: "#7A5C45",
  border: "#D9C8B0",
  success: "#3C8C3C",
  successBg: "#D9EAD3",
  error: "#C0392B",
  warning: "#D4A11C",
};

export const LOGO_URL =
  "https://customer-assets.emergentagent.com/job_e835053c-c17b-4f54-ba09-fe68dda6299b/artifacts/y1eea8pz_Logo%20orijinal%20KREYAT.png";

// i18n
export type Lang = "ht" | "fr" | "en";

const T: Record<string, Record<Lang, string>> = {
  welcome_to: { ht: "BYENVINI SOU", fr: "BIENVENUE SUR", en: "WELCOME TO" },
  platform_tag: {
    ht: "Platfòm Nimerik Atizay Kreyativ",
    fr: "Plateforme Numérique d'Artisanat Créatif",
    en: "Creative Digital Craft Platform",
  },
  connect_haitian: {
    ht: "Konekte Kreyatè Ayisyen ak Lemond",
    fr: "Connecter les Créateurs Haïtiens au Monde",
    en: "Connecting Haitian Creators to the World",
  },
  artisan: { ht: "Atis / Atizan", fr: "Artiste / Artisan", en: "Artist / Artisan" },
  buyer: { ht: "Kliyan", fr: "Client", en: "Customer" },
  connect_account: { ht: "KONEKTE AK KONT OU", fr: "CONNEXION À VOTRE COMPTE", en: "SIGN IN TO YOUR ACCOUNT" },
  email: { ht: "Imèl", fr: "E-mail", en: "Email" },
  password: { ht: "Modpas", fr: "Mot de passe", en: "Password" },
  forgot_pw: { ht: "Modpas ou bliye?", fr: "Mot de passe oublié?", en: "Forgot password?" },
  login_btn: { ht: "KONEKSYON", fr: "CONNEXION", en: "LOGIN" },
  no_account: { ht: "Ou pa gen Kont?", fr: "Pas de compte?", en: "No account?" },
  signup_now: { ht: "Enskri kounye a", fr: "Inscrivez-vous", en: "Sign up now" },
  help_text: { ht: "Pou jwenn èd, kontakte:", fr: "Pour de l'aide:", en: "For help:" },
  home_tab: { ht: "Akèy", fr: "Accueil", en: "Home" },
  categories_tab: { ht: "Kategori", fr: "Catégories", en: "Categories" },
  messages_tab: { ht: "Mesaj", fr: "Messages", en: "Messages" },
  cart_tab: { ht: "Panye", fr: "Panier", en: "Cart" },
  profile_tab: { ht: "Pwòfil", fr: "Profil", en: "Profile" },
  products: { ht: "Pwòdwi", fr: "Produits", en: "Products" },
  makers: { ht: "Fabrikan", fr: "Créateurs", en: "Makers" },
  search: { ht: "Chache...", fr: "Rechercher...", en: "Search..." },
  all: { ht: "Tout", fr: "Tout", en: "All" },
  buy_now: { ht: "Achte Kounye a", fr: "Acheter Maintenant", en: "Buy Now" },
  add_cart: { ht: "Ajoute nan panye", fr: "Ajouter au panier", en: "Add to cart" },
  pay: { ht: "PEYE", fr: "PAYER", en: "PAY" },
  validate_purchase: { ht: "Acha w la valide", fr: "Achat validé", en: "Purchase validated" },
  total: { ht: "Total", fr: "Total", en: "Total" },
  payment_method: { ht: "Fason pou peye", fr: "Mode de paiement", en: "Payment method" },
  your_number: { ht: "Nimewo ou", fr: "Votre numéro", en: "Your number" },
  your_pin: { ht: "PIN ou", fr: "Votre PIN", en: "Your PIN" },
  delivery: { ht: "Livrezon", fr: "Livraison", en: "Delivery" },
  my_kreyatistik: { ht: "My Kreyatistik", fr: "Mon Kreyatistik", en: "My Kreyatistik" },
  favorites: { ht: "Favori", fr: "Favoris", en: "Favorites" },
  coupons: { ht: "Koupon", fr: "Coupons", en: "Coupons" },
  history: { ht: "Istorik", fr: "Historique", en: "History" },
  purchases: { ht: "Acha", fr: "Achats", en: "Purchases" },
  delivery_addr: { ht: "Lye livrezon", fr: "Lieu de livraison", en: "Delivery address" },
  language: { ht: "Lang", fr: "Langue", en: "Language" },
  logout: { ht: "Dekonekte", fr: "Déconnexion", en: "Log out" },
  dashboard: { ht: "Tablo Bò", fr: "Tableau de Bord", en: "Dashboard" },
  my_products: { ht: "Pwodwi Mwen", fr: "Mes Produits", en: "My Products" },
  add_product: { ht: "Ajoute Pwodwi", fr: "Ajouter Produit", en: "Add Product" },
  subscribers: { ht: "abòne", fr: "abonnés", en: "subscribers" },
  sales: { ht: "Lavant", fr: "Ventes", en: "Sales" },
  orders: { ht: "Kòmann", fr: "Commandes", en: "Orders" },
  artist_gallery: { ht: "Galri atis la", fr: "Galerie de l'artiste", en: "Artist gallery" },
  collection: { ht: "KOLEKSYON", fr: "COLLECTION", en: "COLLECTION" },
  workshop: { ht: "ATELYE / EVÈNMAN", fr: "ATELIER / ÉVÉNEMENTS", en: "WORKSHOP / EVENTS" },
};

export const t = (key: string, lang: Lang = "ht"): string =>
  T[key]?.[lang] || key;

export async function getLang(): Promise<Lang> {
  const v = await AsyncStorage.getItem("lang");
  return (v as Lang) || "ht";
}

export async function setLang(l: Lang) {
  await AsyncStorage.setItem("lang", l);
}
