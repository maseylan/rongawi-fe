import {
  User,
  Conversation,
  ConversationWithMessages,
  ModelsResponse,
} from '@/types';

// ΓöÇΓöÇΓöÇ Dummy Users ΓöÇΓöÇΓöÇ
export const MOCK_USERS: Record<string, { user: User; password: string }> = {
  'demo@rongawi.ai': {
    user: { id: 'usr_demo01', email: 'demo@rongawi.ai' },
    password: 'password',
  },
  'admin@rongawi.ai': {
    user: { id: 'usr_admin01', email: 'admin@rongawi.ai' },
    password: 'admin123',
  },
};

// ΓöÇΓöÇΓöÇ Default token for mock auth ΓöÇΓöÇΓöÇ
export const MOCK_TOKEN = 'mock_jwt_token_rongawi_demo_2024';

// ΓöÇΓöÇΓöÇ Dummy Models ΓöÇΓöÇΓöÇ
export const MOCK_MODELS: ModelsResponse = {
  models: {
    claude: {
      'claude-sonnet-4-6': 'Claude Sonnet 4 (2026-06-06)',
    },
    gemini: {
      'gemini-3.5-flash': 'Gemini 3.5 Flash',
    },
  },
  defaults: {
    claude: 'claude-sonnet-4-6',
    gemini: 'gemini-3.5-flash',
  },
};

// ΓöÇΓöÇΓöÇ Dummy Conversations ΓöÇΓöÇΓöÇ
export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    _id: 'conv_001',
    title: 'Tentang Potensi Energi Surya di Indonesia',
    model: 'claude',
    modelVersion: 'claude-sonnet-4-6',
    updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 menit lalu
  },
  {
    _id: 'conv_002',
    title: 'Analisis Sentimen Ulasan Produk',
    model: 'gemini',
    modelVersion: 'gemini-3.5-flash',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 jam lalu
  },
  {
    _id: 'conv_003',
    title: 'Panduan Membuat REST API dengan Go',
    model: 'claude',
    modelVersion: 'claude-sonnet-4-6',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // kemarin
  },
];

// ΓöÇΓöÇΓöÇ Dummy Messages per Conversation ΓöÇΓöÇΓöÇ
export const MOCK_MESSAGES: Record<string, ConversationWithMessages> = {
  conv_001: {
    conversation: MOCK_CONVERSATIONS[0],
    messages: [
      {
        _id: 'msg_001a',
        conversationId: 'conv_001',
        role: 'user',
        content: 'Bagaimana potensi energi surya di Indonesia? Jelaskan secara lengkap.',
        createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
      },
      {
        _id: 'msg_001b',
        conversationId: 'conv_001',
        role: 'assistant',
        content: `## Potensi Energi Surya di Indonesia

Indonesia memiliki potensi energi surya yang **sangat besar** karena letak geografisnya yang berada di garis khatulistiwa.

### Fakta Utama:
- **Radiasi matahari rata-rata**: 4.8 kWh/m┬▓/hari
- **Jam sinar matahari**: 2.000 - 2.600 jam/tahun
- **Potensi teknis**: ~207 GW (estasi BRIN)

### Keunggulan Indonesia:
1. **Lokasi strategis** ΓÇö dekat equator, sinar matahari stabil sepanjang tahun
2. **Luas wilayah** ΓÇö 17.000+ pulau, banyak area terbuka
3. **Kebutuhan listrik meningkat** ΓÇö demand energy terus naik

### Tantangan:
- **Cuaca tropis** ΓÇö awan dan hujan bisa mengurangi efisiensi
- **Biaya awal tinggi** ΓÇö meski turun terus, investasi masih besar
- **Infrastruktur** ΓÇö jaringan distribusi belum merata

### Potensi Aplikasi:
| Sektor | Potensi |
|--------|---------|
| Rooftop residential | Sangat besar |
| PLTS skala megawatt | Menjanjikan |
| Energi pedesaan | Solusi off-grid ideal |

> "Indonesia bisa menjadi raksasa energi surya di Asia Tenggara jika didukung kebijakan yang tepat."`,
        createdAt: new Date(Date.now() - 1000 * 60 * 9).toISOString(),
      },
    ],
  },
  conv_002: {
    conversation: MOCK_CONVERSATIONS[1],
    messages: [
      {
        _id: 'msg_002a',
        conversationId: 'conv_002',
        role: 'user',
        content: 'Buatkan kode Python sederhana untuk analisis sentimen ulasan produk.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2 - 1000 * 60 * 5).toISOString(),
      },
      {
        _id: 'msg_002b',
        conversationId: 'conv_002',
        role: 'assistant',
        content: `Berikut contoh analisis sentimen sederhana menggunakan Python:

\`\`\`python
from textblob import TextBlob
import pandas as pd

def analyze_sentiment(text):
    """Analisis sentimen menggunakan TextBlob"""
    analysis = TextBlob(text)
    # polarity: -1 (negatif) s/d 1 (positif)
    # subjectivity: 0 (objektif) s/d 1 (subjektif)
    polarity = analysis.sentiment.polarity
    
    if polarity > 0.1:
        label = "Positif"
    elif polarity < -0.1:
        label = "Negatif"
    else:
        label = "Netral"
    
    return {
        "text": text,
        "label": label,
        "polarity": round(polarity, 3),
        "subjectivity": round(analysis.sentiment.subjectivity, 3)
    }

# Contoh penggunaan
reviews = [
    "Produk ini sangat bagus! Saya puas sekali.",
    "Barangnya jelek, tidak sesuai deskripsi.",
    "Lumayan lah, sesuai harga.",
    "Pengiriman cepat, kualitas oke!",
    "Kecewa banget, rusak pas sampai."
]

results = [analyze_sentiment(r) for r in reviews]
df = pd.DataFrame(results)
print(df.to_string(index=False))
\`\`\`

### Output:
| Label | Polarity | Subjectivity |
|-------|----------|-------------|
| Positif | 0.7 | 0.6 |
| Negatif | -0.6 | 0.8 |
| Netral | 0.0 | 0.0 |
| Positif | 0.6 | 0.5 |
| Negatif | -0.7 | 0.7 |`,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      },
    ],
  },
  conv_003: {
    conversation: MOCK_CONVERSATIONS[2],
    messages: [
      {
        _id: 'msg_003a',
        conversationId: 'conv_003',
        role: 'user',
        content: 'Jelaskan cara membuat REST API sederhana dengan Go dan Gin.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 + 1000 * 60 * 30).toISOString(),
      },
      {
        _id: 'msg_003b',
        conversationId: 'conv_003',
        role: 'assistant',
        content: `## REST API dengan Go dan Gin

### 1. Install Dependencies
\`\`\`bash
go mod init myapi
go get -u github.com/gin-gonic/gin
\`\`\`

### 2. main.go
\`\`\`go
package main

import (
    "net/http"
    "github.com/gin-gonic/gin"
)

type Book struct {
    ID     string \`json:"id"\`
    Title  string \`json:"title"\`
    Author string \`json:"author"\`
}

var books = []Book{
    {ID: "1", Title: "Laut Bercerita", Author: "Leila S. Chudori"},
    {ID: "2", Title: "Bumi", Author: "Tere Liye"},
}

func main() {
    r := gin.Default()

    r.GET("/books", getBooks)
    r.GET("/books/:id", getBookByID)
    r.POST("/books", createBook)

    r.Run(":8080")
}

func getBooks(c *gin.Context) {
    c.JSON(http.StatusOK, books)
}

func getBookByID(c *gin.Context) {
    id := c.Param("id")
    for _, b := range books {
        if b.ID == id {
            c.JSON(http.StatusOK, b)
            return
        }
    }
    c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
}

func createBook(c *gin.Context) {
    var newBook Book
    if err := c.ShouldBindJSON(&newBook); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    books = append(books, newBook)
    c.JSON(http.StatusCreated, newBook)
}
\`\`\`

### 3. Jalankan
\`\`\`bash
go run main.go
# Server berjalan di http://localhost:8080
\`\`\`

### Endpoint:
| Method | Path | Deskripsi |
|--------|------|-----------|
| GET | /books | Ambil semua buku |
| GET | /books/:id | Ambil buku by ID |
| POST | /books | Tambah buku baru |`,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      },
    ],
  },
};

// ΓöÇΓöÇΓöÇ Simulated AI Responses for Mock SSE ΓöÇΓöÇΓöÇ
export const MOCK_AI_RESPONSES: string[] = [
  `Halo! Saya adalah **Rongawi AI**, asisten virtual yang siap membantu Anda. 

Saya bisa membantu Anda dengan:
- **Analisis data** dan visualisasi
- **Penulisan kode** dalam berbagai bahasa pemrograman
- **Ringkasan dokumen** dan artikel
- **Terjemahan** bahasa
- **Brainstorming** ide dan solusi

Silakan tanyakan apa saja!`,

  `## Jawaban dari Rongawi AI

Berdasarkan pertanyaan Anda, berikut analisis lengkapnya:

### Poin Utama:
1. **Kompleksitas masalah** ΓÇö Setiap masalah perlu didekati dari beberapa sudut pandang
2. **Solusi berbasis data** ΓÇö Keputusan terbaik didukung oleh data yang valid
3. **Eksekusi bertahap** ΓÇö Implementasi harus dilakukan secara incremental

### Rekomendasi:
> Mulai dari solusi sederhana, lalu iterasi berdasarkan feedback.

### Kesimpulan:
Pendekatan yang pragmatis dan terukur akan menghasilkan outcome yang lebih baik daripada solusi yang terlalu ambisius sejak awal.`,

  `Berikut adalah contoh kode yang Anda minta:

\`\`\`javascript
// Contoh function sederhana
function fibonacci(n) {
  if (n <= 1) return n;
  
  let a = 0, b = 1;
  for (let i = 2; i <= n; i++) {
    [a, b] = [b, a + b];
  }
  return b;
}

// Testing
console.log(fibonacci(10)); // 55
console.log(fibonacci(20)); // 6765
\`\`\`

Fungsi ini menggunakan **iteratif** approach yang lebih efisien dibanding recursive, dengan time complexity **O(n)** dan space complexity **O(1)**.`,
];

// ΓöÇΓöÇΓöÇ Helper: random delay for simulating network ΓöÇΓöÇΓöÇ
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ΓöÇΓöÇΓöÇ Helper: simulate token-by-token streaming ΓöÇΓöÇΓöÇ
export async function* streamText(
  text: string,
  tokensPerChunk: number = 3,
  delayMs: number = 30
): AsyncGenerator<string> {
  const words = text.split(' ');
  for (let i = 0; i < words.length; i += tokensPerChunk) {
    const chunk = words.slice(i, i + tokensPerChunk).join(' ') + ' ';
    await delay(delayMs);
    yield chunk;
  }
}
