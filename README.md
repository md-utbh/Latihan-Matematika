# 📐 Website Latihan Soal Matematika

Website ujian latihan matematika interaktif dengan 50 soal tentang **Transformasi Geometri** dan **Regresi Linear**.

## ✨ Fitur Utama

- 🎲 **Random Selection**: 30 soal dipilih acak dari bank 50 soal setiap ujian
- 🔀 **Answer Shuffling**: Opsi jawaban diacak untuk setiap soal
- ⏱️ **Timer 90 Menit**: Countdown timer dengan auto-submit saat waktu habis
- 💾 **LocalStorage**: Simpan progress dan lanjutkan ujian kapan saja
- 📊 **Scoring System**: Sistem penilaian otomatis dengan partial credit untuk soal multi-jawaban
- 🎯 **Dua Mode**:
  - **Simulasi Ujian**: Pembahasan ditampilkan setelah submit
  - **Mode Latihan**: Feedback langsung setelah menjawab setiap soal
- 📱 **Responsive Design**: Tampilan optimal di desktop, tablet, dan mobile
- 🎨 **Modern UI**: Dark mode dengan gradients dan animasi smooth
- 🧮 **LaTeX Support**: Render rumus matematika dengan KaTeX

## 📋 Tipe Soal

1. **Pilihan Ganda (MCQ)**: 1 jawaban benar - 1 poin
2. **Pilihan Ganda Kompleks (MCQ Multi)**: >1 jawaban benar - partial credit
3. **Benar/Salah (True/False)**: 1 poin benar, 0 salah

## 🚀 Cara Menjalankan

### Metode 1: Langsung Buka File
1. Download/extract semua file proyek
2. Buka file `index.html` di browser modern (Chrome, Firefox, Edge)
3. Pastikan koneksi internet aktif (untuk load KaTeX dari CDN)

### Metode 2: Local Server (Opsional)
Jika ingin menggunakan local server:

```bash
# Menggunakan Python
python -m http.server 8000

# Menggunakan Node.js (npx)
npx http-server

# Menggunakan PHP
php -S localhost:8000
```

Lalu buka `http://localhost:8000` di browser.

## 📁 Struktur Proyek

```
Web Latihan Soal/
│
├── index.html          # Halaman utama aplikasi
├── styles.css          # Styling dengan dark theme modern
├── app.js              # Logic aplikasi (timer, scoring, dll)
├── README.md           # Dokumentasi ini
│
└── data/
    └── questions.json  # Bank 50 soal dalam format JSON
```

## 📝 Format Data (questions.json)

### Schema JSON

```json
{
  "questions": [
    {
      "id": 1,
      "type": "mcq | mcq_multi | tf",
      "question": "Teks soal dengan $LaTeX$ formula",
      "options": ["Opsi A", "Opsi B", "Opsi C", "Opsi D"],
      "correctAnswer": "A" atau ["A", "C"] untuk multi,
      "explanation": "Penjelasan singkat jawaban",
      "image": "assets/q1_img1.png" (opsional)
    }
  ]
}
```

### Tipe Soal

- **`mcq`**: Pilihan ganda biasa (1 jawaban benar)
  - `correctAnswer`: String (contoh: `"B"`)
  
- **`mcq_multi`**: Pilihan ganda kompleks (>1 jawaban benar)
  - `correctAnswer`: Array (contoh: `["A", "C", "D"]`)
  
- **`tf`**: Benar/Salah
  - `options`: `["Benar", "Salah"]`
  - `correctAnswer`: `"A"` (Benar) atau `"B"` (Salah)

### LaTeX Formula

Gunakan delimiter `$...$` untuk inline math atau `$$...$$` untuk display math:

```json
{
  "question": "Titik $A(3, -2)$ ditranslasikan oleh $T = (-5, 4)$..."
}
```

## 🎯 Sistem Penilaian

### MCQ & True/False
- **Benar**: 1 poin
- **Salah**: 0 poin
- **Tidak dijawab**: 0 poin

### MCQ Multi (Pilihan Ganda Kompleks)

Menggunakan formula partial credit:

```
Score = max(0, (correct_selected - incorrect_selected) / total_correct_answers)
```

**Contoh:**
- Soal memiliki 3 jawaban benar: A, C, D
- User memilih: A, C, D → Score = (3 - 0) / 3 = **1.00** ✅
- User memilih: A, C → Score = (2 - 0) / 3 = **0.67** ⚠️
- User memilih: A, C, B → Score = (2 - 1) / 3 = **0.33** ⚠️
- User memilih: B, E → Score = (0 - 2) / 3 = **0.00** ❌

### Total Skor

Skor akhir adalah jumlah dari semua skor soal (maksimal 30 poin).

## 🔧 Dependencies

### External Libraries (via CDN)

- **KaTeX v0.16.9**: Untuk rendering LaTeX formula matematika
  - CSS: `https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css`
  - JS: `https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js`
  - Auto-render: `https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js`

**Catatan**: Memerlukan koneksi internet untuk load KaTeX. Jika ingin offline, download KaTeX dan ubah path di `index.html`.

## 💾 LocalStorage

Aplikasi menggunakan browser localStorage untuk:

1. **Menyimpan Progress Ujian**:
   - Soal yang dipilih (30 soal acak)
   - Jawaban user
   - Waktu tersisa
   - Posisi soal saat ini
   - Mode ujian (exam/practice)

2. **Key**: `examProgress`

3. **Cara Kerja**:
   - Klik "💾 Simpan Progress" untuk save manual
   - Refresh browser → akan ditanya untuk melanjutkan
   - Submit/Reset → progress dihapus otomatis

## 🎨 Customization

### Mengubah Warna Theme

Edit variabel CSS di `styles.css`:

```css
:root {
    --primary: hsl(250, 85%, 60%);
    --secondary: hsl(200, 90%, 55%);
    --success: hsl(142, 71%, 45%);
    /* ... */
}
```

### Mengubah Waktu Ujian

Edit di `app.js`:

```javascript
let timeRemaining = 90 * 60; // 90 menit dalam detik
```

### Mengubah Jumlah Soal

Edit di `app.js` fungsi `startExam()`:

```javascript
examQuestions = selectRandomQuestions(allQuestions, 30); // Ubah 30
```

## 🌐 Browser Compatibility

Aplikasi telah ditest dan kompatibel dengan:

- ✅ Google Chrome (v90+)
- ✅ Mozilla Firefox (v88+)
- ✅ Microsoft Edge (v90+)
- ✅ Safari (v14+)

**Fitur yang digunakan:**
- ES6+ JavaScript (Arrow functions, async/await, spread operator)
- CSS Grid & Flexbox
- CSS Custom Properties (Variables)
- LocalStorage API
- Fetch API

## 📱 Responsive Breakpoints

- **Desktop**: > 768px
- **Tablet**: 481px - 768px
- **Mobile**: ≤ 480px

## 🐛 Troubleshooting

### Soal tidak muncul
- Pastikan file `data/questions.json` ada dan formatnya benar
- Buka Developer Console (F12) untuk cek error
- Pastikan menggunakan browser modern

### LaTeX tidak render
- Pastikan koneksi internet aktif (KaTeX load dari CDN)
- Cek console untuk error loading KaTeX
- Pastikan formula LaTeX valid

### Progress tidak tersimpan
- Pastikan browser mengizinkan localStorage
- Jangan gunakan mode Incognito/Private
- Cek quota localStorage browser (biasanya 5-10MB)

### Timer tidak akurat
- Pastikan tab browser tidak di-minimize terlalu lama
- Browser mungkin throttle timer saat tab tidak aktif

## 📄 Lisensi

Proyek ini dibuat untuk tujuan edukasi. Bebas digunakan dan dimodifikasi.

## 👨‍💻 Pengembangan Lebih Lanjut

Ide untuk pengembangan:

1. **Export Results**: Download hasil ujian sebagai PDF
2. **Question Bank Management**: UI untuk tambah/edit soal
3. **Analytics**: Statistik performa per topik
4. **Multiplayer**: Mode kompetisi dengan teman
5. **Offline Mode**: Service Worker untuk PWA
6. **Dark/Light Theme Toggle**: Pilihan tema
7. **Question Bookmarking**: Tandai soal sulit untuk review
8. **Detailed Statistics**: Grafik performa per tipe soal

## 📞 Support

Jika menemukan bug atau punya saran, silakan buat issue atau hubungi developer.

---

**Selamat Belajar! 📚✨**
