# Contoh Schema & Soal - questions.json

## Schema JSON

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

## Contoh Soal 1: MCQ (Pilihan Ganda)

```json
{
  "id": 1,
  "type": "mcq",
  "question": "Titik $A(3, -2)$ ditranslasikan oleh $T = (-5, 4)$. Koordinat bayangan titik $A$ adalah...",
  "options": [
    "$(8, 2)$",
    "$(-2, 2)$",
    "$(-2, -6)$",
    "$(8, -6)$",
    "$(-8, 2)$"
  ],
  "correctAnswer": "B",
  "explanation": "Translasi: $(x', y') = (x + a, y + b)$. Jadi $(3 + (-5), -2 + 4) = (-2, 2)$"
}
```

**Penilaian:**
- Jawaban benar (B): **1 poin**
- Jawaban salah: **0 poin**

---

## Contoh Soal 2: MCQ Multi (Pilihan Ganda Kompleks)

```json
{
  "id": 31,
  "type": "mcq_multi",
  "question": "Perhatikan titik $A(4, -2)$. Manakah pernyataan berikut yang **BENAR**?",
  "options": [
    "Jika dicerminkan terhadap sumbu X, bayangannya $(4, 2)$",
    "Jika dicerminkan terhadap sumbu Y, bayangannya $(-4, 2)$",
    "Jika dirotasi $180^\\circ$, bayangannya $(-4, 2)$",
    "Jika ditranslasi $(1, 1)$, bayangannya $(5, -1)$"
  ],
  "correctAnswer": ["A", "C", "D"],
  "explanation": "A benar: $(4, -2) \\to (4, 2)$. B salah: harusnya $(-4, -2)$. C benar: $(4, -2) \\to (-4, 2)$. D benar: $(4+1, -2+1) = (5, -1)$"
}
```

**Penilaian (Partial Credit):**

Formula: `Score = max(0, (correct_selected - incorrect_selected) / total_correct)`

Contoh dengan soal di atas (3 jawaban benar: A, C, D):

| Jawaban User | Correct Selected | Incorrect Selected | Perhitungan | Skor |
|--------------|------------------|-------------------|-------------|------|
| A, C, D | 3 | 0 | (3-0)/3 | **1.00** ✅ |
| A, C | 2 | 0 | (2-0)/3 | **0.67** ⚠️ |
| A, C, B | 2 | 1 | (2-1)/3 | **0.33** ⚠️ |
| A, B | 1 | 1 | (1-1)/3 | **0.00** ❌ |
| B | 0 | 1 | (0-1)/3 = -0.33 → 0 | **0.00** ❌ |

---

## Contoh Soal 3: True/False (Benar/Salah)

```json
{
  "id": 41,
  "type": "tf",
  "question": "Jika sebuah bangun didilatasi dengan faktor skala $k=1$, maka bangun tersebut tidak mengalami perubahan posisi maupun ukuran.",
  "options": ["Benar", "Salah"],
  "correctAnswer": "A",
  "explanation": "Benar. Dilatasi dengan $k=1$ tidak mengubah apapun"
}
```

**Penilaian:**
- Jawaban benar (A = Benar): **1 poin**
- Jawaban salah (B = Salah): **0 poin**

---

## Tipe Soal dalam Bank (50 Total)

| Tipe | Jumlah | Rentang ID | Penilaian |
|------|--------|------------|-----------|
| **MCQ** | 30 soal | 1-30 | 1 poin (benar) / 0 poin (salah) |
| **MCQ Multi** | 10 soal | 31-40 | Partial credit (0.00 - 1.00) |
| **True/False** | 10 soal | 41-50 | 1 poin (benar) / 0 poin (salah) |

## LaTeX Formula

Semua rumus matematika menggunakan delimiter `$...$` untuk inline atau `$$...$$` untuk display:

**Inline:** `$A(3, -2)$` → $A(3, -2)$

**Display:** `$$y = a + bx$$` → $$y = a + bx$$

**Matriks:**
```
$\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$
```

## Topik yang Dicakup

### Transformasi Geometri (40 soal)
- Translasi (Translation)
- Refleksi (Reflection) - terhadap sumbu X, Y, garis y=x, y=-x, x=k, y=k
- Rotasi (Rotation) - 90°, 180°, 270°, -90°
- Dilatasi (Dilation) - dengan berbagai faktor skala
- Komposisi Transformasi
- Matriks Transformasi

### Regresi Linear (10 soal)
- Persamaan regresi $y = a + bx$
- Koefisien korelasi Pearson ($r$)
- Variabel bebas dan terikat
- Residual ($e_i = y_i - \hat{y}_i$)
- Interpretasi diagram pencar
- Interpolasi vs Ekstrapolasi

## Catatan Penting

1. **Setiap ujian**: 30 soal dipilih acak dari 50
2. **Opsi jawaban**: Diacak untuk setiap soal
3. **Waktu**: 90 menit dengan auto-submit
4. **Skor maksimal**: 30 poin
5. **Mode Practice**: Feedback langsung setelah menjawab
6. **Mode Exam**: Feedback setelah submit semua jawaban
