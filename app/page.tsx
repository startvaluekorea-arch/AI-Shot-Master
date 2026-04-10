'use client';

import { useState, useRef, useEffect } from 'react';
import { 
  generateNanoBananaPrompt, 
  CameraAngle, 
  Lighting, 
  Quality, 
  Composition, 
  AspectRatio,
  GenerationMode 
} from '@/lib/prompt-master';
import { supabase } from '@/lib/supabase';

// --- Custom Dropdown Component ---
interface DropdownProps<T extends string> {
  label: string;
  value: T;
  options: T[];
  onChange: (value: T) => void;
  disabled?: boolean;
}

function CustomDropdown<T extends string>({ label, value, options, onChange, disabled }: DropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="space-y-2 relative" ref={dropdownRef}>
      <label className="text-sm font-medium text-zinc-400 ml-1">{label}</label>
      <button
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-4 py-3 rounded-xl glass-input flex justify-between items-center group transition-all text-left ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-zinc-500'}`}
      >
        <span className="text-zinc-100">{value}</span>
        <svg 
          className={`w-4 h-4 text-zinc-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 rounded-xl glass-panel overflow-hidden border border-white/10 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="max-h-60 overflow-y-auto py-1 bg-[#111111]/90 backdrop-blur-xl">
            {options.map((option) => (
              <button
                key={option}
                onClick={() => {
                  onChange(option);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-3 text-left text-sm transition-colors ${
                  value === option 
                    ? 'bg-indigo-600/40 text-white font-medium' 
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [mode, setMode] = useState<GenerationMode>('text-to-image');
  const [subject, setSubject] = useState('');
  const [cameraAngle, setCameraAngle] = useState<CameraAngle>('정면 눈높이');
  const [lighting, setLighting] = useState<Lighting>('따스한 햇살');
  const [quality, setQuality] = useState<Quality>('극사실주의 사진');
  const [composition, setComposition] = useState<Composition>('3분할 법칙');
  const [lensEffect, setLensEffect] = useState<LensEffect>('배경 흐림(보케)');
  const [atmosphere, setAtmosphere] = useState<Atmosphere>('차분하고 정적인');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [strength, setStrength] = useState(0.5);
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  
  // UI States
  const [isGenerating, setIsGenerating] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  const fetchHistory = async () => {
    const { data } = await supabase
      .from('shots')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);
    if (data) setHistory(data);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleGenerate = async () => {
    if (!subject.trim()) {
      alert('핵심 피사체를 입력해 주세요!');
      return;
    }

    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    const prompt = generateNanoBananaPrompt({
      subject,
      cameraAngle,
      lighting,
      quality,
      composition,
      lensEffect,
      atmosphere,
      aspectRatio,
      mode,
      strength,
    });

    setGeneratedPrompt(prompt);
    setIsGenerating(false);

    try {
      await supabase.from('shots').insert({
        original_prompt: subject,
        converted_prompt: prompt,
        style_tag: quality,
        status: 'completed',
        generation_mode: mode,
      });
      fetchHistory();
    } catch (e) {
      console.error('History save error:', e);
    }
  };

  const copyToClipboard = () => {
    if (!generatedPrompt) return;
    navigator.clipboard.writeText(generatedPrompt);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  return (
    <main className="min-h-screen flex flex-col items-center p-6 sm:p-12 overflow-y-auto selection:bg-indigo-500/30 font-sans tracking-tight">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-8 z-[100] animate-in slide-in-from-top-full duration-300">
          <div className="bg-indigo-600/90 backdrop-blur-md text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 border border-white/20">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
            <span className="font-bold text-sm">프롬프트가 복사되었습니다!</span>
          </div>
        </div>
      )}

      <div className="z-10 w-full max-w-4xl space-y-12 my-10 relative">
        {/* Header Section */}
        <div className="text-center space-y-4">
          <div className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] text-indigo-400 font-extrabold tracking-widest uppercase mb-4">
            Pro Prompt Builder
          </div>
          <h1 className="text-5xl font-black tracking-tighter gradient-text leading-tight uppercase">AI Shot Master</h1>
          <p className="text-zinc-500 font-medium text-lg">나노바나나 최적화 서술형 프롬프트 생성 도구</p>
        </div>

        {/* Configuration Card */}
        <div className="glass-panel rounded-[2.5rem] p-10 space-y-10 shadow-3xl border-white/[0.05]">
          <div className="space-y-8">
            {/* Subject Input */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">핵심 피사체 (Core Subject)</label>
              <input
                type="text"
                placeholder="예: 네오 도쿄의 미래지향적 사무라이"
                className="w-full px-6 py-5 rounded-[1.25rem] glass-input placeholder:text-zinc-700 focus:ring-2 focus:ring-indigo-500/30 text-lg font-medium"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            {/* Config Grid - 3 Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <CustomDropdown label="스타일" value={quality} options={['극사실주의 사진', '몽환적인 수채화', '세련된 애니메이션', '거친 유화']} onChange={setQuality} />
              <CustomDropdown label="구도" value={composition} options={['3분할 법칙', '중앙 집중', '황금비율', '광활한 파노라마']} onChange={setComposition} />
              <CustomDropdown label="앵글" value={cameraAngle} options={['정면 눈높이', '아래에서 위로(웅장)', '위에서 아래로', '초근접(접사)']} onChange={setCameraAngle} />
              <CustomDropdown label="조명" value={lighting} options={['따스한 햇살', '스튜디오 조명', '네온 사인', '창가 역광']} onChange={setLighting} />
              <CustomDropdown label="렌즈/효과" value={lensEffect} options={['배경 흐림(보케)', '광각 렌즈', '필름 입자', '어항 렌즈']} onChange={setLensEffect} />
              <CustomDropdown label="분위기" value={atmosphere} options={['차분하고 정적인', '역동적이고 활기찬', '어둡고 신비로운', '밝고 깨끗한']} onChange={setAtmosphere} />

              <div className="space-y-3 md:col-span-2 lg:col-span-3">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">비율 (Aspect Ratio)</label>
                <div className="flex gap-4 p-1.5 rounded-2xl bg-white/[0.02] border border-white/5">
                  {(['1:1', '16:9', '9:16'] as AspectRatio[]).map((ratio) => (
                    <button
                      key={ratio}
                      onClick={() => setAspectRatio(ratio)}
                      className={`flex-1 py-4 rounded-xl transition-all duration-300 font-black text-sm ${
                        aspectRatio === ratio 
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/40' 
                          : 'text-zinc-600 hover:text-zinc-300 hover:bg-white/[0.03]'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button 
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-6 rounded-[1.25rem] font-black text-sm uppercase tracking-[0.2em] text-white btn-primary shadow-2xl shadow-indigo-600/20 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {isGenerating ? '프롬프트 최적화 중...' : '마법의 프롬프트 생성'}
            </button>
          </div>
        </div>

        {/* Result Area */}
        {generatedPrompt && (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-700">
            <div className="glass-panel rounded-[2.5rem] p-10 border-indigo-500/20 shadow-[0_0_50px_-12px_rgba(99,102,241,0.2)] group relative overflow-hidden">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                  <span className="text-xs font-black text-indigo-400 uppercase tracking-widest">생성된 전문 프롬프트</span>
                </div>
                <button 
                  onClick={copyToClipboard}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-indigo-600 text-zinc-300 hover:text-white transition-all duration-300 border border-white/5 text-xs font-bold"
                >
                  복사하기
                </button>
              </div>

              <div className="p-8 rounded-3xl bg-black/40 border border-white/[0.05] text-white text-xl font-medium leading-relaxed selection:bg-indigo-500/50">
                {generatedPrompt}
              </div>
            </div>
          </div>
        )}

        {/* History Section */}
        {history.length > 0 && (
          <div className="space-y-6 pt-8">
            <h2 className="text-xs font-black text-zinc-500 uppercase tracking-[0.4em] text-center">Prompt History</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {history.map((item) => (
                <div key={item.id} className="glass-panel-light rounded-3xl p-6 border-white/[0.02] flex items-center justify-between group hover:border-white/10 transition-all cursor-pointer" onClick={() => setGeneratedPrompt(item.converted_prompt)}>
                  <div className="space-y-1 overflow-hidden pr-4">
                    <p className="text-sm font-bold text-zinc-200 truncate">{item.original_prompt}</p>
                    <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-widest">{new Date(item.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="p-2 rounded-xl bg-white/5 opacity-0 group-hover:opacity-100 transition-all">
                    <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <footer className="pt-20 pb-10 text-center space-y-4">
          <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-[0.5em]">Powered by Google NanoBanana Engine</p>
          <div className="flex justify-center gap-6">
            <span className="text-[10px] text-zinc-700 font-bold border-b border-zinc-800 pb-1">v2.1 KOREAN PIVOT</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
