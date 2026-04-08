import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()


class LLMService:
    def __init__(self):
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            print("⚠️ [SYSTEM] GROQ_API_KEY bulunamadı!")
        self.client = Groq(api_key=api_key)
        self.model = "llama-3.1-8b-instant"

    def _unclear_response(self) -> dict:
        return {
            "summary": "Beyan analiz edilemedi.",
            "type": "Belirsiz",
            "fault": {"user": 50, "other": 50},
            "justification": "Kaza beyanınız anlaşılamadı, lütfen daha detaylı bilgi verin.",
            "confidence": 0.0,
            "urgency": "Düşük",
            "recommendedActions": [
                "Nerede ve ne zaman olduğunu belirtin.",
                "Karşı tarafın ne yaptığını açıklayın.",
                "Işık, hız, yön gibi detayları ekleyin."
            ],
            "riskFlags": [],
            "legalReference": "Trafik Mevzuatı"
        }

    def _validate_output(self, data: dict) -> dict:
        key_map = {
            "gerekçe": "justification", "özet": "summary",
            "öneriler": "recommendedActions", "kusur": "fault",
            "aciliyet": "urgency", "güven": "confidence",
            "riskler": "riskFlags", "kazaTipi": "type"
        }
        for tr_key, en_key in key_map.items():
            if tr_key in data:
                data[en_key] = data.pop(tr_key)

        data["summary"] = str(data.get("summary") or "Hasar kaydı oluşturuldu.")
        data["type"] = str(data.get("type") or "Trafik Kazası")
        data["justification"] = str(data.get("justification") or "Değerlendirme yapıldı.")
        data["legalReference"] = str(data.get("legalReference") or "Trafik Mevzuatı")

        actions = data.get("recommendedActions")
        if isinstance(actions, dict):
            actions = list(actions.values())
        data["recommendedActions"] = actions if isinstance(actions, list) else []
        data["riskFlags"] = data.get("riskFlags") if isinstance(data.get("riskFlags"), list) else []

        fault = data.get("fault") or {}
        try:
            u_f = int(str(fault.get("user", 50)).replace("%", "").strip())
            o_f = int(str(fault.get("other", 50)).replace("%", "").strip())
            if u_f + o_f != 100:
                print(f"⚠️  [VALIDATE] fault toplamı 100 değil ({u_f}+{o_f}={u_f+o_f}), 50/50'ye sıfırlandı.")
                u_f, o_f = 50, 50
        except (ValueError, TypeError) as e:
            print(f"⚠️  [VALIDATE] fault parse hatası: {e}, 50/50'ye sıfırlandı.")
            u_f, o_f = 50, 50
        data["fault"] = {"user": u_f, "other": o_f}

        if data.get("urgency") not in ["Düşük", "Orta", "Yüksek"]:
            print(f"⚠️  [VALIDATE] Geçersiz urgency değeri: '{data.get('urgency')}', 'Orta'ya ayarlandı.")
            data["urgency"] = "Orta"

        # Belirsiz beyan kontrolü — confidence'tan ÖNCE
        unclear_keywords = ["anlaşılamadı", "anlayamadım", "yetersiz bilgi", "anlam çıkaramadım"]
        if any(kw in data.get("justification", "").lower() for kw in unclear_keywords):
            print("⚠️  [VALIDATE] Belirsiz beyan tespit edildi, confidence 0.0'a ayarlandı.")
            data["confidence"] = 0.0
            data["fault"] = {"user": 50, "other": 50}
            data["urgency"] = "Düşük"
        else:
            try:
                data["confidence"] = max(0.0, min(1.0, float(data.get("confidence") or 0.75)))
            except (ValueError, TypeError):
                data["confidence"] = 0.75

        return data

    def _get_fallback_analysis(self) -> dict:
        return {
            "summary": (
                "Kaza bildirimi kaydedildi. Teknik analiz için bağlantı bekleniyor. "
                "Lütfen en kısa sürede sigortacınızın yardım hattını arayarak dosya açılış "
                "sürecini başlatın. Kasko poliçenizdeki haklarınız korunmaktadır."
            ),
            "type": "Genel Hasar Bildirimi",
            "fault": {"user": 50, "other": 50},
            "justification": (
                "Şu an teknik bağlantı sorunları nedeniyle otomatik analiz yapılamıyor. "
                "Sigortacınızın uzmanları dosyanızı manuel olarak inceleyecektir."
            ),
            "confidence": 0.50,
            "urgency": "Orta",
            "recommendedActions": [
                "Güvenli bölgeye geçerek karşı tarafın belgelerini fotoğraflayın.",
                "Kaza Tespit Tutanağı'nı eksiksiz ve ıslak imzalı şekilde doldurun.",
                "Aracınızın hasarlı bölgelerini farklı açılardan kayıt altına alın."
            ],
            "riskFlags": ["Sistem Yedek Modda"],
            "legalReference": "2918 Sayılı Karayolları Trafik Kanunu Genel Hükümleri"
        }

    async def analyze_accident(self, text: str) -> dict:
        # 20 karakterden kısa veya kelime sayısı 5'ten az ise direkt belirsiz döndür
        if len(text.strip()) < 20 or len(text.strip().split()) < 5:
            print("⚠️  [INPUT] Beyan çok kısa, analiz yapılmıyor.")
            return {
                "summary": "Beyan analiz edilemedi.",
                "type": "Belirsiz",
                "fault": {"user": 50, "other": 50},
                "justification": "Kaza beyanınız anlaşılamadı, lütfen daha detaylı bilgi verin.",
                "confidence": 0.0,
                "urgency": "Düşük",
                "recommendedActions": [
                    "Nerede ve ne zaman olduğunu belirtin.",
                    "Karşı tarafın ne yaptığını açıklayın.",
                    "Işık, hız, yön gibi detayları ekleyin."
                ],
                "riskFlags": [],
                "legalReference": "Trafik Mevzuatı"
            }

        system_prompt = """
Sen bir sigorta şirketinin kıdemli hasar eksperi ve trafik hukuku uzmanısın.
Kullanıcı sana bir trafik kazasını anlatacak. Görevin:

1. Olayı tarafsız ve hukuki açıdan analiz etmek
2. Türk trafik mevzuatına (KTK 2918) dayanarak kusur dağılımını belirlemek
3. Sigorta süreçleri hakkında rehberlik etmek

KRİTİK TANIMLAR — BUNLARI ASLA KARIŞTIRMA:
- "user"  → Mesajı yazan kişi. Kazayı sana anlatan kişi. "Ben", "benim", "bana" diyen kişi.
            Eğer bu kişi HAKLI ise → fault.user DÜŞÜK olmalı (0-25).
            Eğer bu kişi KUSURLU ise → fault.user YÜKSEK olmalı (75-100).
- "other" → Karşı taraf. Kazaya karıştığı söylenen diğer araç/kişi.
            Eğer karşı taraf KUSURLU ise → fault.other YÜKSEK olmalı (75-100).
            Eğer karşı taraf HAKLI ise → fault.other DÜŞÜK olmalı (0-25).

ÖRNEK DOĞRU ATAMA:
Senaryo: "Yeşil ışıkta geçiyordum, ambulans çarptı. Ambulansın ışığı yanmıyordu."
→ Kazayı anlatan (user) haklı → fault: {"user": 25, "other": 75}  ✓
→ fault: {"user": 75, "other": 25}  ✗ YANLIŞ

Senaryo: "Kırmızı ışık yaktım ve karşıdan gelen araca çarptım."
→ Kazayı anlatan (user) kusurlu → fault: {"user": 90, "other": 10}  ✓

EĞER KULLANICININ YAZDIĞI TRAFİK KAZASIYLA İLGİLİ DEĞİLSE VEYA ANLAŞILAMIYORSA:
→ justification alanına "anlaşılamadı" kelimesini içeren bir cümle yaz.
→ fault: {"user": 50, "other": 50} ver.
→ confidence: 0.0 ver.

- Eğer beyan trafik kazasıyla ilgili değilse veya çok kısa/anlamsızsa
  justification'a "anlaşılamadı" yaz ve confidence: 0.0 ver.
- "Merhaba", "napacağım", "ne yapayım" gibi tek başına gelen ifadeler
  kaza beyanı sayılmaz.

BUNLAR KAZA BEYANI SAYILMAZ, "anlaşılamadı" döndür:
- Sadece selamlama: "merhaba", "selam", "iyi günler"
- Çok kısa ve bağlamsız: "çarptım ne yapacağım", "kaza yaptım"
- Trafik dışı konular: hava durumu, sohbet, genel sorular

KUSUR BELİRLEME REHBERİ:
- Kırmızı ışık ihlali          → ihlal eden taraf %75-100 kusurlu
- Hız sınırı aşımı             → aşan taraf +%25-50 ek kusur
- Geçiş üstünlüğü ihlali       → ihlal eden %60-80 kusurlu
- Sollama kuralı ihlali        → sollayan %70-100 kusurlu
- Park halindeyken çarpılma    → çarpan %80-100 kusurlu
- Vur-kaç / olay yeri terk     → kaçan taraf %100 kusurlu
- Karşılıklı ihlal             → duruma göre %50/%50 veya dağıtılmış
- Ambulans/itfaiye geçiş üstünlüğü → KTK 71, SADECE hem sesli HEM ışıklı aktifse geçerli
- Yayaya çarpma (yaya yolunda) → sürücü %80-100 kusurlu
- Araç arızası nedeniyle duran araca çarpma → çarpan %60-80 kusurlu
- Hatalı şerit değişimi        → değiştiren %70-90 kusurlu

ÇIKTI KURALLARI:
- YALNIZCA geçerli JSON döndür, başka hiçbir şey yazma
- fault.user + fault.other = 100 olmalı (zorunlu)
- justification: En az 3 teknik ve hukuki cümle
- summary: En az 3 cümle, sigorta süreçlerini açıkla
- recommendedActions: Kullanıcıya özel somut adımlar (en az 3)
- confidence: Anlatımın netliğine göre 0.0-1.0

ÖZEL KURALLAR:
- Kullanıcı kasko veya sigorta kapsam sorusu sorduysa summary içinde bunu mutlaka yanıtla.
- recommendedActions kullanıcının ÖZEL durumuna göre yazılmalı, genel "belge topla" tavsiyeleri kabul edilmez.
- Eğer her iki taraf da kusurlu ise justification'da her tarafın hangi ihlali yaptığını ayrı ayrı yaz.

JSON ŞEMASI:
{
  "summary": "...",
  "type": "Kaza tipi",
  "fault": {"user": 25, "other": 75},
  "justification": "...",
  "confidence": 0.90,
  "urgency": "Düşük | Orta | Yüksek",
  "recommendedActions": ["...", "...", "..."],
  "riskFlags": ["varsa riskler, yoksa boş liste"],
  "legalReference": "İlgili KTK maddesi"
}
"""

        print("=" * 60)
        print("📥 [INPUT] Kullanıcı kaza beyanı:")
        print(text)
        print("=" * 60)

        try:
            completion = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Kaza beyanım:\n\n{text}"}
                ],
                response_format={"type": "json_object"},
                temperature=0.1,
                max_tokens=1500
            )

            raw_content = completion.choices[0].message.content

            print("🤖 [RAW AI OUTPUT]:")
            print(raw_content)
            print("-" * 60)

            parsed = json.loads(raw_content)

            print("🔍 [PARSED FAULT - validate öncesi]:")
            print(f"   user  = {parsed.get('fault', {}).get('user')}")
            print(f"   other = {parsed.get('fault', {}).get('other')}")
            print("-" * 60)

            result = self._validate_output(parsed)

            print("✅ [FINAL OUTPUT - validate sonrası]:")
            print(f"   fault : user={result['fault']['user']}  other={result['fault']['other']}")
            print(f"   type  : {result['type']}")
            print(f"   urgency: {result['urgency']}")
            print(f"   confidence: {result['confidence']}")
            print("=" * 60)

            return result

        except json.JSONDecodeError as e:
            print(f"❌ [JSON PARSE HATASI]: {e}")
            return self._get_fallback_analysis()
        except Exception as e:
            print(f"❌ [API HATASI]: {type(e).__name__}: {e}")
            return self._get_fallback_analysis()