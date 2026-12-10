import { createContext, useContext, useState } from 'react';

const DICTIONARY = {
  en: {
    brandTagline: 'Empowering Farmers Through Digital Technology',
    navHome: 'Dashboard',
    navFarms: 'Farms',
    navCrops: 'Crops',
    navSoil: 'Soil & Irrigation',
    navPests: 'Pest Alerts',
    navMarket: 'Marketplace',
    navBookings: 'My Bookings',
    navForum: 'Community',
    navExpert: 'Expert Studio',
    navAdmin: 'Admin Console',
    heroTitle: 'Smart Agriculture & Precision Farm Intelligence',
    heroSubtitle:
      'Monitor crop lifecycles, analyze NPK soil health, receive live weather-aware irrigation schedules, and procure verified agricultural resources in one unified platform.',
    getStarted: 'Launch Workspace',
    exploreMarket: 'Browse Marketplace',
    weatherTitle: 'Live Weather & Agro-Irrigation Forecast',
    searchCity: 'Search city (e.g., Hyderabad, Jakarta, Pune)...',
    useGps: 'Use My GPS',
    logout: 'Logout',
    login: 'Sign In',
  },
  id: {
    brandTagline: 'Memberdayakan Petani Melalui Teknologi Digital',
    navHome: 'Beranda',
    navFarms: 'Lahan',
    navCrops: 'Tanaman',
    navSoil: 'Tanah & Irigasi',
    navPests: 'Info Hama',
    navMarket: 'Pasar Tani',
    navBookings: 'Pesanan',
    navForum: 'Komunitas',
    navExpert: 'Studio Ahli',
    navAdmin: 'Panel Admin',
    heroTitle: 'Pertanian Cerdas & Intelijen Lahan Presisi',
    heroSubtitle:
      'Pantau fase tumbuh tanaman, analisis kesehatan tanah NPK, dapatkan jadwal irigasi berbasis cuaca real-time, dan pesan sarana produksi pertanian terverifikasi.',
    getStarted: 'Buka Dashboard',
    exploreMarket: 'Lihat Pasar Tani',
    weatherTitle: 'Prakiraan Cuaca & Rekomendasi Irigasi',
    searchCity: 'Cari kota (mis. Bandung, Surabaya, Hyderabad)...',
    useGps: 'Gunakan GPS',
    logout: 'Keluar',
    login: 'Masuk',
  },
  hi: {
    brandTagline: 'डिजिटल तकनीक से किसानों का सशक्तिकरण',
    navHome: 'डैशबोर्ड',
    navFarms: 'खेत',
    navCrops: 'फसलें',
    navSoil: 'मिट्टी व सिंचाई',
    navPests: 'कीट चेतावनी',
    navMarket: 'कृषि बाज़ार',
    navBookings: 'मेरी बुकिंग',
    navForum: 'समुदाय',
    navExpert: 'विशेषज्ञ केंद्र',
    navAdmin: 'एडमिन पैनल',
    heroTitle: 'स्मार्ट कृषि और सटीक फसल प्रबंधन',
    heroSubtitle:
      'फसल की अवस्था, मिट्टी के NPK स्वास्थ्य, मौसम आधारित सिंचाई योजना और प्रमाणित कृषि संसाधनों का एक ही मंच पर प्रबंधन करें।',
    getStarted: 'डैशबोर्ड खोलें',
    exploreMarket: 'बाज़ार देखें',
    weatherTitle: 'लाइव मौसम और सिंचाई पूर्वानुमान',
    searchCity: 'शहर खोजें (जैसे Hyderabad, Pune, Delhi)...',
    useGps: 'GPS लोकेशन',
    logout: 'लॉग आउट',
    login: 'लॉग इन',
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('agritech_lang') || 'en');

  const changeLang = (next) => {
    if (DICTIONARY[next]) {
      setLang(next);
      localStorage.setItem('agritech_lang', next);
      document.documentElement.lang = next;
    }
  };

  const t = (key) => DICTIONARY[lang]?.[key] || DICTIONARY.en[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, changeLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);

