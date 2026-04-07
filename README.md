Uygulama linki: https://app.example.com/

🛡️ Accident Fault Analysis: Yapay Zeka Destekli Akıllı Hasar Asistanı

English Version Below

Accident Fault Analysis, kaza yapan sigortalıların beyanlarını doğal dil işleme (NLP) ile anlık olarak analiz eden, kusur dağılımını TRAMER kurallarına göre hesaplayan ve kullanıcıyı hem hukuki hem de teknik süreçlerde yönlendiren bir Yapay Zeka (AI) Prototipidir.

Bu proje, geleneksel hasar bildirim süreçlerini dijitalleştirerek bir sigorta şirketinin dijital dönüşüm vizyonuna katkı sağlamak amacıyla geliştirilmiştir.

🧠 Ana Odak: Yapay Zeka ve Karar Mekanizması

Projenin kalbinde Groq (Llama 3.1 8B Instant) altyapısı yer almaktadır. Uygulama sadece bir metin kutusu değil, arkada çalışan karmaşık bir hukuk ve eksper mantığı barındırır:

Doğal Dil İşleme (NLP): Kullanıcının "Yağmurlu havada ambulans bana yandan vurdu" gibi serbest metinlerini anlar.

TRAMER & KTK Entegrasyonu: Karayolları Trafik Kanunu Madde 71 ve 84 gibi gerçek mevzuat kurallarını analizlerine temel alır.

Logic Guard (Mantık Muhafızı): Yapay zekanın halüsinasyon görmesini engelleyen, "Vur-Kaç" veya "Arkadan Çarpma" gibi kesin vakalarda %100 doğruluk sağlayan özel bir backend katmanı içerir.

🛠️ Teknolojik Yığın

Backend: FastAPI (Python), Uvicorn, Pydantic

Frontend: React, Tailwind CSS, Lucide Icons

AI: Groq API (Llama 3.1 8B)

Validation: JSON Mode & Regex-based Logic Guards

⚠️ Prototip Durumu Hakkında Not

Bu uygulama bir Kavram Kanıtlama (PoC) çalışmasıdır.

Arayüzde görülen "Poliçeleriniz", "Çekici Çağır" gibi butonlar kurumsal kimlik bütünlüğü için eklenmiş maket (mockup) öğelerdir.

Uygulamanın asıl işlevsel gücü, kaza anlatımını saniyeler içinde profesyonel bir hasar raporuna dönüştüren LLM (Yapay Zeka) Servisidir.

---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

🛡️ Accident Fault Analysis: AI-Powered Smart Claims Assistant

Accident Fault Analysis is an AI Prototype that instantly analyzes accident reports using Natural Language Processing (NLP), calculates fault distribution according to TRAMER (Traffic Insurance Information Center) rules, and guides the user through both legal and technical claim processes.

This project was developed to contribute to Example Insurer's digital transformation vision by digitizing traditional claim notification workflows.

🧠 Core Focus: AI & Decision Engine

At the heart of the project lies the Groq (Llama 3.1 8B Instant) infrastructure. The application is more than just a text box; it houses complex legal and expert logic running in the background:

Natural Language Processing (NLP): Understands free-form user input like "An ambulance hit me from the side while it was raining."

TRAMER & Traffic Law Integration: Bases its analysis on actual regulations such as Articles 71 and 84 of the Turkish Highway Traffic Law.

Logic Guard: A specialized backend layer that prevents AI hallucinations and ensures 100% accuracy in definitive cases like "Hit and Run" or "Rear-end Collisions."

🛠️ Tech Stack

Backend: FastAPI (Python), Uvicorn, Pydantic

Frontend: React, Tailwind CSS, Lucide Icons

AI Engine: Groq Cloud API (Llama 3.1 8B)

Data Integrity: Strict JSON Schema Validation

⚠️ Note on Prototype Status

This application is a Proof of Concept (PoC).

UI elements such as "Policies," "Call Tow Truck," or "Mini Repair" are mockups included to demonstrate corporate UI/UX integrity.

The true functional power of the application lies in its LLM (AI) Service, which transforms raw accident descriptions into professional claim reports within seconds.

🚀 Setup & Installation / Kurulum

Clone the repo: git clone https://github.com/jfsilverhand/accident-fault-analysis-llm.git

Backend:

cd backend

pip install -r requirements.txt

Create .env and add GROQ_API_KEY=your_key

python main.py

Frontend:

cd frontend

npm install

npm run dev

Developed by [Adın Soyadın] for Example Insurer Digital Innovation.
