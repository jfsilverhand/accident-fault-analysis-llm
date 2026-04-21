import React, { useState } from 'react';
import {
  ShieldCheck, Loader2, CheckCircle, Scale, MapPin,
  Car, Phone, AlertTriangle, ArrowLeft, User,
  Bell, Zap, Info, Lock
} from 'lucide-react';

const App = () => {
  const [view, setView] = useState('dashboard');
  const [step, setStep] = useState(0);
  const [text, setText] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorType, setErrorType] = useState(null);
  const [isVisible, setIsVisible] = useState(true);

  const navigateTo = (newView) => {
    setIsVisible(false);
    setTimeout(() => {
      setView(newView);
      setIsVisible(true);
    }, 200);
  };

  const policies = [
    { id: 1, type: 'Geniş Kapsamlı Kasko', provider: 'Example Insurer', status: 'AKTİF', plate: '34 ABC 123', expiry: '12/2026' },
    { id: 2, type: 'Zorunlu Trafik Sigortası', provider: 'Example Insurer', status: 'AKTİF', plate: '34 ABC 123', expiry: '06/2026' }
  ];

  const handleAnalyze = async () => {
    if (text.trim().length < 10) {
      setErrorType('validation');
      return;
    }
    if (accessCode.trim() === "") {
      setErrorType('auth');
      return;
    }

    setLoading(true);
    setErrorType(null);

    try {
      // ÖNEMLİ: URL'yi senin Render linkine çevirdim
      const response = await fetch('https://backend.example.com/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text,
          access_code: accessCode.trim().toUpperCase()
        }),
      });

      if (response.status === 401) {
        setErrorType('auth');
        throw new Error('Unauthorized');
      }

      if (!response.ok) throw new Error('API Down');

      const data = await response.json();
      setResult(data);
      setStep(3); // Sonuç ekranına geç
    } catch (err) {
      if (err.message !== 'Unauthorized') {
        setErrorType('connection');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetFlow = () => {
    setStep(0);
    setText('');
    setAccessCode('');
    setResult(null);
    setErrorType(null);
    navigateTo('dashboard');
  };

  const AppHeader = () => (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50 px-6 py-4 flex justify-between items-center shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex flex-col">
          <span className="text-[#2563EB] font-black text-2xl tracking-tighter leading-none font-sans">Accident Fault Analysis</span>
          <span className="text-[9px] font-bold text-gray-400 tracking-[0.2em] mt-0.5 uppercase font-sans">Sigorta</span>
        </div>
      </div>
      <div className="flex items-center gap-5 text-gray-500">
        <Bell className="w-5 h-5 cursor-pointer hover:text-[#2563EB] transition-colors" />
        <div className="h-6 w-[1px] bg-gray-200"></div>
        <div className="flex items-center gap-2 cursor-pointer group">
          <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-red-50 transition-colors">
            <User className="w-4 h-4 group-hover:text-[#2563EB]" />
          </div>
          <span className="text-xs font-bold text-gray-700 hidden sm:block font-sans whitespace-nowrap">Can Yılmaz</span>
        </div>
      </div>
    </header>
  );

  const renderDashboard = () => (
    <div className={`space-y-10 transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <section className="mt-4 text-center sm:text-left">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight leading-tight font-sans">
          Güvenceniz, <br/>
          <span className="text-[#2563EB]">Bizim Önceliğimiz.</span>
        </h1>
        <p className="text-gray-500 mt-3 font-medium font-sans">Siz yolunuza odaklanın, gerisini bize bırakın.</p>
      </section>

      <div
        onClick={() => navigateTo('accident')}
        className="group relative bg-[#2563EB] p-10 rounded-2xl shadow-xl shadow-red-100 cursor-pointer overflow-hidden transition-all hover:-translate-y-1 active:scale-[0.98]"
      >
        <div className="relative z-10 flex items-center justify-between">
          <div className="text-white space-y-2">
            <h2 className="text-3xl font-black tracking-tight font-sans">Kaza Yaptım</h2>
            <p className="text-red-50 opacity-90 text-sm font-medium font-sans">Yapay zeka asistanı ile hızlı dosya oluşturun.</p>
          </div>
          <div className="bg-white/20 p-5 rounded-2xl backdrop-blur-xl border border-white/30 group-hover:scale-110 transition-transform">
            <AlertTriangle className="w-8 h-8 text-white" />
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl transition-all duration-1000"></div>
      </div>

      <section className="space-y-5">
        <div className="flex justify-between items-end px-1">
          <h3 className="text-xl font-extrabold text-gray-900 tracking-tight font-sans">Poliçeleriniz</h3>
          <button className="text-sm font-bold text-[#2563EB] font-sans uppercase tracking-tight hover:underline">Tümünü Yönet</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {policies.map(p => (
            <div key={p.id} className="bg-white p-7 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all cursor-pointer group">
              <div className="flex justify-between items-start mb-6">
                <div className="bg-gray-50 p-3 rounded-xl group-hover:bg-red-50 transition-colors">
                  <ShieldCheck className="text-gray-400 group-hover:text-[#2563EB] w-6 h-6" />
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black text-green-600 bg-green-50 px-2.5 py-1 rounded-md tracking-wider font-sans">AKTİF</span>
                </div>
              </div>
              <h4 className="font-bold text-gray-800 text-lg mb-1 tracking-tight font-sans">{p.type}</h4>
              <div className="flex justify-between items-center text-xs text-gray-400 font-bold uppercase tracking-widest mt-4 font-sans">
                <span>{p.plate}</span>
                <span>{p.expiry}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-10">
        {[
          { label: 'Çekici Çağır', icon: <Car />, color: 'bg-red-50 text-[#2563EB]' },
          { label: 'En Yakın Servis', icon: <MapPin />, color: 'bg-blue-50 text-blue-600' },
          { label: 'Mini Onarım', icon: <Zap />, color: 'bg-amber-50 text-amber-600' },
          { label: 'Yardım Hattı', icon: <Phone />, color: 'bg-green-50 text-green-600' }
        ].map((action, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-gray-50 shadow-sm hover:bg-gray-50 transition-colors cursor-pointer group text-center space-y-3">
            <div className={`mx-auto w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${action.color}`}>
              {React.cloneElement(action.icon, { className: "w-5 h-5" })}
            </div>
            <p className="text-xs font-bold text-gray-700 tracking-tight font-sans">{action.label}</p>
          </div>
        ))}
      </section>
    </div>
  );

  const renderAccidentFlow = () => (
    <div className={`max-w-2xl mx-auto space-y-8 py-6 transition-all duration-500 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'}`}>
      <div className="flex items-center justify-between mb-2">
        <button onClick={resetFlow} className="p-3 bg-white rounded-xl shadow-sm border border-gray-100 hover:bg-gray-50 transition-all">
          <ArrowLeft className="w-5 h-5 text-gray-400" />
        </button>
        <div className="flex gap-2.5">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-700 ${i <= step ? 'w-8 bg-[#2563EB]' : 'w-4 bg-gray-200'}`} />
          ))}
        </div>
        <div className="w-10"></div>
      </div>

      <div className="bg-white p-10 rounded-3xl shadow-2xl shadow-gray-200 border border-gray-50 relative overflow-hidden">
        {step === 0 && (
          <div className="space-y-8 animate-in fade-in duration-700">
            <div className="text-center space-y-4">
              <div className="bg-red-50 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto text-[#2563EB] shadow-inner">
                <ShieldCheck className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight font-sans">Önce Güvenlik</h2>
              <p className="text-gray-500 font-medium leading-relaxed font-sans">Lütfen sakin olun, yanınızdayız. Şu adımları uygulayın:</p>
            </div>
            <div className="space-y-4">
              {["Aracı güvenli bir alana çekin ve dörtlüleri yakın.", "Reflektörü araçtan 30m geriye yerleştirin.", "Yaralı olup olmadığını kontrol edin."].map((t, i) => (
                <div key={i} className="bg-gray-50 p-5 rounded-2xl flex gap-5 items-center border border-gray-100 transition-all hover:bg-white hover:border-red-100">
                  <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-[11px] font-black text-[#2563EB] shadow-sm border border-red-50">{i+1}</div>
                  <p className="font-bold text-gray-700 text-sm leading-tight font-sans">{t}</p>
                </div>
              ))}
            </div>
            <button onClick={() => setStep(1)} className="w-full py-5 bg-[#2563EB] text-white rounded-2xl font-black text-lg shadow-lg shadow-red-100 mt-4 hover:bg-red-700 transition-all active:scale-[0.98] font-sans">
              Güvendeyim, Devam Et
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-8 animate-in fade-in duration-700 text-center">
            <div className="bg-blue-50 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto text-blue-600 shadow-inner">
              <MapPin className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight font-sans">Konum Tespiti</h2>
            <p className="text-gray-500 font-medium font-sans">Kazanın gerçekleştiği nokta belirleniyor.</p>
            <div className="bg-gray-900 p-8 rounded-3xl text-white text-left space-y-3 shadow-2xl relative overflow-hidden">
              <p className="text-[10px] uppercase font-black text-gray-500 tracking-[0.2em] font-sans">Tahmini Adres</p>
              <p className="text-sm font-semibold leading-relaxed font-sans">Levent, Büyükdere Cd. No:123, Beşiktaş / İstanbul</p>
              <MapPin className="absolute -bottom-4 -right-4 w-20 h-20 text-white/5" />
            </div>
            <button onClick={() => setStep(2)} className="w-full py-5 bg-gray-900 text-white rounded-2xl font-black text-lg shadow-xl shadow-gray-200 mt-4 hover:bg-black transition-all active:scale-[0.98] font-sans">
              Adresi Doğrula
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8 animate-in fade-in duration-700">
            <div className="text-center space-y-3">
              <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight font-sans">Olayı Anlatın</h2>
              <p className="text-gray-400 font-medium italic text-sm font-sans">AI Eksperimiz beyanınızı saniyeler içinde analiz edecek.</p>
            </div>
            <textarea
              className="w-full p-8 bg-gray-50 border border-gray-100 rounded-3xl focus:ring-4 focus:ring-red-50 focus:border-[#2563EB] outline-none transition-all min-h-[180px] text-lg leading-relaxed shadow-inner placeholder:text-gray-300 font-medium antialiased font-sans"
              placeholder="Örn: Yağmurlu havada kavşaktan geçerken sol şeritten gelen araç bana vurdu..."
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (e.target.value.length >= 10) setErrorType(null);
              }}
            />

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 px-1 text-gray-400">
                <Lock className="w-3.5 h-3.5" />
                <p className="text-[10px] font-black uppercase tracking-widest font-sans">Erişim Kodu</p>
              </div>
              <input
                type="password"
                className="w-full p-4 bg-white border border-gray-100 rounded-2xl focus:ring-4 focus:ring-red-50 focus:border-[#2563EB] outline-none transition-all text-sm font-bold shadow-sm placeholder:text-gray-300 font-sans"
                placeholder="Kodu buraya giriniz..."
                value={accessCode}
                onChange={(e) => {
                  setAccessCode(e.target.value);
                  if (errorType === 'auth') setErrorType(null);
                }}
              />
            </div>

            {errorType === 'validation' && (
              <div className="p-4 bg-amber-50 text-amber-700 rounded-2xl text-xs font-bold border border-amber-100 flex gap-2 animate-in slide-in-from-top-2 font-sans">
                <AlertTriangle className="w-4 h-4 flex-shrink-0"/> Lütfen kazayı en az birkaç cümleyle açıklayın.
              </div>
            )}

            {errorType === 'auth' && (
              <div className="p-4 bg-red-50 text-[#2563EB] rounded-2xl text-xs font-bold border border-red-100 flex gap-2 animate-in slide-in-from-top-2 font-sans">
                <Lock className="w-4 h-4 flex-shrink-0"/> Geçersiz erişim kodu. Lütfen tekrar deneyin.
              </div>
            )}

            {errorType === 'connection' && (
               <div className="p-6 bg-red-50 text-red-800 rounded-2xl border border-red-100 space-y-5 animate-in slide-in-from-top-4 font-sans">
                  <div className="flex gap-4">
                    <AlertTriangle className="w-6 h-6 flex-shrink-0 text-[#2563EB]"/>
                    <div>
                      <p className="font-black text-sm uppercase mb-1 font-sans">Sistem Hatası</p>
                      <p className="text-xs leading-relaxed opacity-80 font-medium font-sans">Analiz şu an yapılamıyor. Lütfen doğrudan yardım hattımızı arayın.</p>
                    </div>
                  </div>
                  <div className="bg-white p-5 rounded-xl flex justify-between items-center border border-red-100">
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest font-sans">7/24 YARDIM</p>
                      <p className="text-xl font-black text-[#2563EB] font-sans whitespace-nowrap">0000 000 0 000</p>
                    </div>
                    <a href="tel:00000000000" className="bg-[#2563EB] text-white p-3.5 rounded-xl shadow-lg shadow-red-100 hover:scale-105 active:scale-95 transition-all">
                      <Phone className="w-5 h-5 fill-white" />
                    </a>
                  </div>
               </div>
            )}

            <button
              disabled={loading}
              onClick={handleAnalyze}
              className="w-full py-5 bg-[#2563EB] text-white rounded-2xl font-black text-lg shadow-xl shadow-red-100 flex items-center justify-center gap-3 transition-all hover:bg-red-700 active:scale-[0.98] disabled:opacity-30 font-sans"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Analizi Başlat"}
            </button>
          </div>
        )}

        {step === 3 && result && (
          <div className="space-y-8 animate-in zoom-in-95 duration-700">

            {/* CONFIDENCE 0 (ANLAŞILAMAYAN BEYAN) EKRANI */}
            {result.confidence === 0 ? (
              <div className="text-center space-y-6 py-8">
                <div className="bg-amber-50 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-10 h-10 text-amber-500" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight font-sans">
                    Beyan Anlaşılamadı
                  </h2>
                  <p className="text-gray-500 font-medium text-sm leading-relaxed font-sans">
                    Kaza beyanınız analiz edilemedi. Lütfen yaşananları daha açık ve detaylı şekilde anlatın.
                  </p>
                </div>
                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 text-left space-y-3">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest font-sans">İpuçları</p>
                  {[
                    "Nerede ve ne zaman olduğunu belirtin.",
                    "Karşı tarafın ne yaptığını açıklayın.",
                    "Hız ve yön gibi detayları ekleyin."
                  ].map((tip, i) => (
                    <div key={i} className="flex gap-3 items-start text-xs font-bold text-gray-600 font-sans">
                      <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0 mt-0.5" />
                      {tip}
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setStep(2)}
                  className="w-full py-4 bg-[#2563EB] text-white rounded-2xl font-black text-sm shadow-lg shadow-red-100 hover:bg-red-700 transition-all font-sans"
                >
                  Tekrar Anlat
                </button>
                <button onClick={resetFlow} className="w-full py-3 text-gray-400 text-xs font-bold hover:text-[#2563EB] transition-colors tracking-widest font-sans uppercase">
                  Ana Menüye Dön
                </button>
              </div>
            ) : (
              /* NORMAL SONUÇ EKRANI */
              <>
                <div className="flex justify-between items-end border-b border-gray-100 pb-5">
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1 font-sans">HASAR ANALİZİ</p>
                    <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight font-sans">Analiz Sonucu</h2>
                  </div>
                  <div className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-[10px] font-black tracking-widest uppercase border border-blue-100 font-sans">ÖN DEĞERLENDİRME</div>
                </div>

                <div className="bg-gray-900 p-8 rounded-3xl text-white relative overflow-hidden shadow-2xl border-b-8 border-[#2563EB]">
                  <p className="text-[10px] uppercase font-black text-gray-500 mb-8 tracking-[0.3em] text-center font-sans">TRAMER KUSUR ANALİZİ</p>
                  <div className="flex items-center justify-between gap-8 relative z-10">
                    <div className="text-center space-y-2">
                      <p className="text-[10px] text-gray-400 uppercase font-black font-sans">SİZ</p>
                      <p className={`text-4xl font-black font-sans ${result.fault.user === 0 ? 'text-green-400' : 'text-[#2563EB]'}`}>%{result.fault.user}</p>
                    </div>
                    <div className="flex-1 h-3 bg-gray-800 rounded-full overflow-hidden flex shadow-inner">
                      <div className="h-full bg-[#2563EB] shadow-[0_0_15px_rgba(37,99,235,0.5)] transition-all duration-1000" style={{ width: `${result.fault.other}%` }} />
                    </div>
                    <div className="text-center space-y-2">
                      <p className="text-[10px] text-gray-400 uppercase font-black font-sans">KARŞI</p>
                      <p className="text-4xl font-black text-white font-sans">%{result.fault.other}</p>
                    </div>
                  </div>
                  <Scale className="absolute -bottom-8 -left-8 w-32 h-32 text-white/5 opacity-50" />
                </div>

                <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 space-y-3 shadow-inner">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest font-sans flex items-center gap-2">
                    <Info className="w-3.5 h-3.5" /> ANALİZ GEREKÇESİ
                  </h4>
                  <p className="text-sm font-bold text-gray-800 leading-relaxed font-sans border-l-4 border-[#2563EB] pl-4 py-1">
                    {result.justification}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                    <p className="text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest font-sans">Kaza Tipi</p>
                    <p className="text-sm font-extrabold text-gray-800 antialiased font-sans">{result.type}</p>
                  </div>
                  <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                    <p className="text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest font-sans">Aciliyet</p>
                    <p className={`text-sm font-extrabold font-sans ${result.urgency === 'Yüksek' ? 'text-[#2563EB]' : 'text-blue-600'}`}>{result.urgency}</p>
                  </div>
                </div>

                <div className="bg-red-50/20 p-7 rounded-3xl border border-red-50 shadow-sm">
                  <h4 className="text-[10px] font-black text-[#2563EB] uppercase mb-4 tracking-[0.2em] flex items-center gap-2 font-sans">
                    <Scale className="w-3.5 h-3.5" /> EKSPER ÖZETİ
                  </h4>
                  <p className="text-[13px] text-gray-600 leading-relaxed font-semibold italic antialiased font-sans">"{result.summary}"</p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 font-sans">Önerilen Adımlar</h4>
                  {result.recommendedActions.map((a, i) => (
                    <div key={i} className="flex gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm text-xs font-bold text-gray-700 leading-tight transition-all hover:translate-x-1 font-sans">
                      <div className="w-5 h-5 bg-green-50 rounded flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-3 h-3 text-green-500" />
                      </div>
                      {a}
                    </div>
                  ))}
                </div>

                <div className="pt-6 space-y-4">
                  <button onClick={resetFlow} className="w-full py-5 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:bg-black transition-all active:scale-[0.98] font-sans">HASAR DOSYAMI TAKİP ET</button>
                  <button onClick={resetFlow} className="w-full py-4 text-gray-400 text-xs font-bold hover:text-[#2563EB] transition-colors tracking-widest font-sans uppercase">Ana Menüye Dön</button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50/50 font-sans antialiased text-[#333333]">
      <div className="max-w-4xl mx-auto min-h-screen bg-white shadow-[0_0_50px_rgba(0,0,0,0.04)] flex flex-col">
        <AppHeader />
        <main className="flex-1 p-6 md:p-10">
          {view === 'dashboard' ? renderDashboard() : renderAccidentFlow()}
        </main>
        <footer className="p-10 border-t border-gray-50 text-center">
          <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.4em] font-sans">© 2026 Accident Fault Analysis</p>
        </footer>
      </div>
    </div>
  );
};

export default App;