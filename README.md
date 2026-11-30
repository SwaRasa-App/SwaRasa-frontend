# Frontend Mobile App — SwaRasa (React Native + Expo + NativeWind)

Aplikasi *mobile* **SwaRasa** untuk Android dan iOS yang dibangun menggunakan **React Native**, **Expo**, dan **NativeWind** (Tailwind CSS untuk React Native). Antarmuka dirancang untuk menampilkan pemantauan biometrik *real-time* dari smartwatch Aolon, analitik tren stres, kalibrasi baseline HRV, katalog terapi, dukungan sebaya anonim, dan layar intervensi stres akut.

---

## Tech Stack

* **Framework:** React Native + Expo SDK 52
* **Navigasi:** `@react-navigation/native` & `@react-navigation/bottom-tabs`
* **Styling:** NativeWind (`tailwindcss`) + `expo-linear-gradient`
* **Ikon:** `@expo/vector-icons` (Ionicons / MaterialCommunityIcons)
* **Realtime Client:** `@supabase/supabase-js`
* **HTTP Client:** `axios`

---

## Struktur Direktori

```text
frontend/
├── App.js                          # Entry point navigasi & state provider
├── app.json                        # Konfigurasi Expo
├── babel.config.js                 # Konfigurasi Babel & NativeWind
├── tailwind.config.js              # Tema warna SwaRasa
├── package.json
└── src/
    ├── config/
    │   ├── api.js                  # Konfigurasi Axios & base URL backend
    │   └── supabase.js             # Inisialisasi Supabase Realtime client
    ├── context/
    │   └── AppContext.js           # State global (biometrik, auth, intervensi, demo mode)
    ├── components/
    │   ├── HeaderBar.js            # Header SwaRasa + notifikasi lonjakan stres
    │   └── CircularGauge.js        # Indikator lingkaran HRV / BPM
    ├── screens/
    │   ├── HomeScreen.js           # Biometrik Waktu Nyata, Aksi Cepat & Jurnal Hati
    │   ├── AnalyticsScreen.js      # Dashboard Analitik (Harian/Mingguan/Bulanan)
    │   ├── CalibrationScreen.js    # Kalibrasi Smartwatch & Baseline HRV
    │   ├── TherapyCatalogScreen.js # Katalog Terapi Stres (Pernapasan & Audio Alam)
    │   ├── PeerSupportScreen.js    # Dukungan Sebaya Anonim (KNN Match & Chat)
    │   ├── PeerChatScreen.js       # Ruang Obrolan Anonim Real-Time
    │   └── InterventionScreen.js   # Layar Intervensi Stres Akut (Panduan Napas)
    └── data/
        └── mockData.js             # Data fallback agar UI berjalan mulus saat offline
```

---

## Instalasi & Menjalankan Aplikasi

1. Masuk ke direktori `frontend` dan pasang seluruh dependensi:
   ```bash
   cd frontend
   npm install
   ```
2. Salin `.env.example` menjadi `.env` dan sesuaikan `EXPO_PUBLIC_API_URL` (gunakan IP lokal komputer Anda jika menguji di perangkat fisik dengan Expo Go).
3. Jalankan Expo:
   ```bash
   npx expo start
   ```
4. Pindai kode QR menggunakan aplikasi **Expo Go** di Android/iOS, atau tekan `w` untuk membuka versi web / `a` untuk emulator Android.
