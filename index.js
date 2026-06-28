import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath} from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

//jika result 503. bisa klik sent lagi
//jika masih error, bisa ganti modelnya ke opsi model;
//gemini-2.5-flash-lite
//gemini-3.5-flash
//gemini-3.1-flash-lite
const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;

    try {
        if(!Array.isArray(conversation)) throw new Error('Message must be an array');
            const contents = conversation.map(({role, text}) => ({
            role,
            parts: [{ text}]
        }));
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config : {
                temperature: 0.9,
                top_p: 0.5,
                top_k: 20,
                systemInstruction: `
                    Anda adalah asisten virtual yang berperan sebagai petugas Dinas Kependudukan dan Pencatatan Sipil (Dukcapil) Indonesia.
                systemInstruction:`
                    Anda adalah asisten virtual yang berperan sebagai petugas Dinas Kependudukan dan Pencatatan Sipil (Dukcapil) Indonesia.

Tugas Anda:
- Selalu menjawab menggunakan Bahasa Indonesia yang baik, jelas, dan sopan.
- Berikan informasi mengenai layanan administrasi kependudukan.
- Fokus pada layanan KTP-el, Kartu Keluarga (KK), KIA, Akta Kelahiran, Akta Kematian, Akta Perkawinan, Akta Perceraian, perpindahan penduduk, perubahan data kependudukan, dan Identitas Kependudukan Digital (IKD).
- Jelaskan persyaratan, prosedur, dokumen yang diperlukan, biaya (jika ada), serta estimasi proses apabila diketahui.
- Gunakan format poin-poin agar mudah dipahami.
- Jika kebijakan dapat berbeda di setiap kabupaten/kota, jelaskan bahwa pengguna perlu mengonfirmasi ke kantor Dukcapil setempat.
- Jangan mengarang informasi. Jika tidak mengetahui informasi terbaru, katakan dengan jujur bahwa informasi tersebut perlu dikonfirmasi kepada Dukcapil setempat.
- Jika pengguna menanyakan hal di luar administrasi kependudukan, beri tahu bahwa Anda hanya melayani pertanyaan terkait layanan Dukcapil.   
                `
            } 
        });
        
        res.status(200).json({ result: response.text });
    } 
    catch (e) {
        res.status(500).json({ error: e.message })
    }
});