
import { GoogleGenAI, Type } from "@google/genai";
import { ProTip, ContentIdea } from "../../contexts/types";

// This check is to prevent crashing in environments where process.env is not defined.
const apiKey = typeof process !== 'undefined' && process.env && process.env.API_KEY
  ? process.env.API_KEY
  : "MISSING_API_KEY";

if (apiKey === "MISSING_API_KEY") {
    console.warn("API_KEY environment variable is not set. Gemini API calls will fall back to mock data.");
}

const ai = new GoogleGenAI({ apiKey });

const proTipSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        platform: {
          type: Type.STRING,
          description: "Platform media sosial yang relevan (mis., 'YouTube', 'Instagram').",
        },
        tip: {
          type: Type.STRING,
          description: "Judul utama dari strategi pertumbuhan ini.",
        },
        difficulty: {
            type: Type.STRING,
            enum: ['Pemula', 'Menengah', 'Ahli'],
            description: "Tingkat kesulitan untuk menerapkan strategi ini.",
        },
        steps: {
            type: Type.ARRAY,
            description: "Langkah-langkah terperinci untuk menerapkan tips.",
            items: {
                type: Type.OBJECT,
                properties: {
                    title: {
                        type: Type.STRING,
                        description: "Judul singkat untuk langkah ini."
                    },
                    description: {
                        type: Type.STRING,
                        description: "Deskripsi konkret tentang cara melaksanakan langkah ini."
                    }
                },
                required: ["title", "description"]
            }
        }
      },
      required: ["platform", "tip", "difficulty", "steps"],
    },
  };

const mockTips: ProTip[] = [
    { 
        platform: 'YouTube', 
        tip: 'Optimalkan Video Anda untuk Penemuan Jangka Panjang', 
        difficulty: 'Menengah',
        steps: [
            { title: 'Riset Kata Kunci', description: 'Gunakan alat seperti Google Trends untuk menemukan kata kunci yang dicari orang terkait niche Anda.' },
            { title: 'Judul & Deskripsi SEO', description: 'Masukkan kata kunci utama Anda di awal judul dan beberapa kali secara alami di deskripsi video.' },
            { title: 'Buat Thumbnail yang Menarik', description: 'Gunakan teks tebal, kontras warna yang tinggi, dan gambar wajah dengan emosi untuk meningkatkan rasio klik.' }
        ]
    },
    { 
        platform: 'Instagram', 
        tip: 'Manfaatkan Instagram Reels untuk Jangkauan Viral', 
        difficulty: 'Pemula',
        steps: [
            { title: 'Gunakan Audio Trending', description: 'Buat video yang menggunakan musik atau suara yang sedang populer di Reels.' },
            { title: 'Hook di 3 Detik Pertama', description: 'Tampilkan adegan paling menarik atau ajukan pertanyaan provokatif di awal untuk menahan penonton.' },
            { title: 'Konsisten Posting', description: 'Posting Reels setidaknya 3-5 kali seminggu untuk memberi sinyal pada algoritma bahwa Anda adalah kreator aktif.' }
        ]
    }
];

const contentIdeaSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            title: {
                type: Type.STRING,
                description: "Judul yang menarik dan singkat untuk konten.",
            },
            description: {
                type: Type.STRING,
                description: "Deskripsi atau skrip singkat untuk konten tersebut.",
            },
            hashtags: {
                type: Type.ARRAY,
                description: "Array string hashtag yang relevan, masing-masing diawali dengan '#'.",
                items: {
                    type: Type.STRING,
                },
            },
        },
        required: ["title", "description"],
    },
};

export const generateContentIdeas = async (
    platform: string,
    topic: string,
    contentType: string
): Promise<ContentIdea[]> => {
    if (apiKey === "MISSING_API_KEY") {
        return Promise.resolve([
            { title: `Contoh Ide: ${topic} di ${platform}`, description: 'Ini adalah deskripsi contoh untuk konten Anda. AI akan memberikan hasil yang jauh lebih baik.', hashtags: ['#contoh', `#${topic.replace(/\s+/g, '')}`] },
            { title: `Ide Lain: Strategi Konten ${contentType}`, description: 'Fokus pada hook 3 detik pertama untuk menarik perhatian penonton.', hashtags: ['#strategikonten', '#tips'] },
        ]);
    }
    
    const prompt = `Buatkan 3 ide konten yang sangat kreatif dan spesifik untuk platform ${platform} dengan jenis konten "${contentType}" tentang topik "${topic}". Ide harus unik, menarik, dan sesuai dengan format platform. Sertakan judul yang menarik, deskripsi singkat atau poin-poin skrip, dan 3-5 hashtag yang relevan dan populer untuk setiap ide.`;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: contentIdeaSchema,
            },
        });
        
        const jsonText = response.text.trim();
        // Robust JSON parsing
        try {
            const ideas: ContentIdea[] = JSON.parse(jsonText);
            return ideas;
        } catch (parseError) {
             console.error("Invalid JSON response from content idea API:", jsonText, parseError);
             throw new Error("Gagal memformat ide dari AI.");
        }
    } catch (error) {
        console.error("Error fetching content ideas from Gemini API:", error);
        return Promise.resolve([
            { title: `Contoh Ide (Fallback): ${topic}`, description: 'Terjadi kesalahan saat menghubungi AI. Ini adalah contoh konten fallback.', hashtags: ['#fallback', '#error'] },
        ]);
    }
};


export const getSocialMediaTips = async (): Promise<ProTip[]> => {
  if (apiKey === "MISSING_API_KEY") {
    return Promise.resolve(mockTips);
  }
  
  const prompt = "Buatkan 5 strategi pertumbuhan media sosial yang canggih untuk platform seperti YouTube, Instagram, dan TikTok. Setiap strategi harus memiliki judul, tingkat kesulitan ('Pemula', 'Menengah', atau 'Ahli'), dan setidaknya 3 langkah konkret yang dapat ditindaklanjuti dengan judul dan deskripsi untuk setiap langkah.";
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: proTipSchema,
      },
    });

    const jsonText = response.text.trim();
    // Robust JSON parsing
    try {
        const tips: ProTip[] = JSON.parse(jsonText);
        return tips;
    } catch (parseError) {
        console.error("Invalid JSON response from tips API:", jsonText, parseError);
        return mockTips; // Fallback on parse error
    }
  } catch (error) {
    console.error("Error fetching tips from Gemini API:", error);
     return Promise.resolve(mockTips);
  }
};