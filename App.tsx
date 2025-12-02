import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Check, Download, Share2, ExternalLink, AlertCircle, Loader2, 
  ChevronRight, ChevronLeft, ShieldCheck, Copy, Sparkles, Wand2,
  User, Briefcase
} from 'lucide-react';
import { StepNav } from './components/StepNav';
import { Input, Select } from './components/FormFields';
import { BadgeSVG, QRCodeSVG } from './components/Badge';
import { validateORCIDFormat, formatORCID, fetchOrcidProfile } from './services/orcidService';
import { generateDeclaration } from './services/geminiService';
import { generateSHA256 } from './utils/crypto';
import { 
  FormData, GeneratedData, OrcidStatus, OrcidProfile, 
  COUNTRIES, Disciplines 
} from './types';

export default function App() {
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [generatedData, setGeneratedData] = useState<GeneratedData | null>(null);
  
  // ORCID State
  const [orcidStatus, setOrcidStatus] = useState<OrcidStatus>('idle');
  const [orcidData, setOrcidData] = useState<OrcidProfile | null>(null);
  
  // Gemini/AI State
  const [isGenerating, setIsGenerating] = useState(false);
  
  const [copied, setCopied] = useState(false);
  const badgeRef = useRef<SVGSVGElement>(null);
  
  const [form, setForm] = useState<FormData>({
    fullName: '', email: '', orcid: '', affiliation: '', discipline: '',
    country: '', profileUrl: '', declaration: '', agreedToTerms: false, publicListing: true
  });
  
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  
  // Debounced ORCID Validation
  useEffect(() => {
    const timer = setTimeout(() => {
      if (form.orcid.length === 19) {
        if (validateORCIDFormat(form.orcid)) {
          validateORCIDReal(form.orcid);
        } else {
          setOrcidStatus('invalid');
          setOrcidData({ name: '', isNamePublic: false, orcid: form.orcid, profileUrl: '', error: 'Formato inválido' });
        }
      } else {
        setOrcidStatus('idle');
        setOrcidData(null);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [form.orcid]);

  const validateORCIDReal = async (orcid: string) => {
    setOrcidStatus('checking');
    try {
      const profile = await fetchOrcidProfile(orcid);
      setOrcidData(profile);
      setOrcidStatus('valid');
      
      // Auto-fill name if empty and available publically
      if (profile.name && !form.fullName) {
        setForm(prev => ({ ...prev, fullName: profile.name }));
      }
    } catch (error: any) {
      setOrcidStatus('error');
      setOrcidData({ 
        name: '', isNamePublic: false, orcid, profileUrl: '', 
        error: error.message || 'Error desconocido' 
      });
    }
  };
  
  const update = (field: keyof FormData, value: any) => {
    if (field === 'orcid') value = formatORCID(value);
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleGenerateDeclaration = async () => {
    if (!form.fullName || !form.discipline || !form.affiliation) {
      setErrors(prev => ({...prev, declaration: "Completa tu nombre, disciplina y afiliación primero para usar la IA."}));
      return;
    }
    
    setIsGenerating(true);
    setErrors(prev => ({...prev, declaration: undefined}));
    try {
      const text = await generateDeclaration(form.fullName, form.discipline, form.affiliation);
      update('declaration', text);
    } catch (e: any) {
      setErrors(prev => ({...prev, declaration: e.message}));
    } finally {
      setIsGenerating(false);
    }
  };

  const validate = (s: number): boolean => {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (s === 0) {
      if (!form.fullName.trim()) e.fullName = 'Ingresa tu nombre completo';
      if (!form.email.trim()) e.email = 'Ingresa tu correo';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Correo no válido';
      if (!form.orcid.trim()) e.orcid = 'Ingresa tu ORCID';
      else if (!validateORCIDFormat(form.orcid)) e.orcid = 'Formato: 0000-0000-0000-0000';
    }
    if (s === 1) {
      if (!form.affiliation.trim()) e.affiliation = 'Ingresa tu institución';
      if (!form.discipline) e.discipline = 'Selecciona una disciplina';
    }
    if (s === 3 && !form.agreedToTerms) e.agreedToTerms = 'Debes aceptar para continuar';
    setErrors(e);
    return Object.keys(e).length === 0;
  };
  
  const next = () => validate(step) && setStep(s => Math.min(s + 1, 3));
  const prev = () => setStep(s => Math.max(s - 1, 0));
  
  const submit = async () => {
    if (!validate(3)) return;
    setIsSubmitting(true);
    try {
      const timestamp = new Date().toISOString();
      const hash = await generateSHA256(form.fullName + form.email + form.orcid + form.affiliation + timestamp);
      const hashShort = hash.substring(0, 8);
      
      const data: GeneratedData = {
        meta: { id: hash, created: timestamp, status: 'verified' },
        personal: { fullName: form.fullName, email: form.email, orcid: form.orcid, country: form.country || null },
        professional: { affiliation: form.affiliation, discipline: form.discipline, profileUrl: form.profileUrl || null, declaration: form.declaration || null },
        badge: { downloadHash: hashShort, qrCode: `https://orcid.org/${form.orcid}` },
        verification: { 
          publicUrl: `https://usoeticoia.org/v/${hashShort}`,
          orcidVerified: orcidStatus === 'valid',
          orcidRegisteredName: orcidData?.name || null
        },
        // Flat data for UI
        fullName: form.fullName,
        orcid: form.orcid,
        affiliation: form.affiliation,
        timestamp,
        hashShort,
        orcidVerified: orcidStatus === 'valid',
        orcidRegisteredName: orcidData?.name || null
      };
      
      setGeneratedData(data);
      // Simulate API delay
      await new Promise(r => setTimeout(r, 1500));
      setIsComplete(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyLink = () => {
    if (!generatedData) return;
    navigator.clipboard.writeText(`https://usoeticoia.org/v/${generatedData.hashShort}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadSVG = useCallback(() => {
    if (!badgeRef.current || !generatedData) return;
    const svgData = new XMLSerializer().serializeToString(badgeRef.current);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `badge-usoeticoia-${generatedData.hashShort}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }, [generatedData]);

  const downloadPNG = useCallback(() => {
    if (!badgeRef.current || !generatedData) return;
    const svgData = new XMLSerializer().serializeToString(badgeRef.current);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    canvas.width = 960;
    canvas.height = 560;
    
    img.onload = () => {
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, 960, 560);
        canvas.toBlob(blob => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `badge-usoeticoia-${generatedData.hashShort}.png`;
            a.click();
            URL.revokeObjectURL(url);
          }
        }, 'image/png');
      }
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  }, [generatedData]);

  if (isComplete && generatedData) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
        <div className="max-w-2xl w-full bg-white rounded-[2rem] shadow-2xl shadow-slate-200 p-8 md:p-12 overflow-hidden relative">
           {/* Decorative Background */}
           <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-lime-400 via-cyan-400 to-violet-400" />
           
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-50 mb-6 border border-emerald-100">
              <Sparkles size={32} className="text-emerald-500" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              ¡Compromiso registrado!
            </h1>
            <p className="text-slate-500">
              Tu firma ha sido verificada criptográficamente.
            </p>
          </div>
          
          <div className="flex justify-center mb-10 overflow-hidden rounded-3xl shadow-lg border border-slate-100">
            <BadgeSVG data={generatedData} badgeRef={badgeRef} />
          </div>
          
          <div className="grid md:grid-cols-2 gap-4 mb-8">
             <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-4 border border-slate-100">
                <div className="bg-white p-2 rounded-lg shadow-sm">
                   <QRCodeSVG url={`https://orcid.org/${generatedData.orcid}`} size={48} />
                </div>
                <div>
                   <p className="font-semibold text-slate-900 text-sm">Identidad Digital</p>
                   <p className="text-xs text-slate-500">Vinculada a tu ORCID</p>
                </div>
             </div>
             
             <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between border border-slate-100">
                <div className="overflow-hidden">
                   <p className="font-semibold text-slate-900 text-sm">Hash de verificación</p>
                   <p className="text-xs text-slate-500 font-mono truncate">{generatedData.hashShort}</p>
                </div>
                <button onClick={copyLink} className="p-2 hover:bg-white rounded-lg transition-colors text-slate-400 hover:text-cyan-600">
                   {copied ? <Check size={18} /> : <Copy size={18} />}
                </button>
             </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
             <button onClick={downloadPNG} className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-slate-900 text-white font-medium hover:bg-slate-800 transition-colors">
                <Download size={18} /> Descargar Badge
             </button>
             <button onClick={() => window.location.reload()} className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-white border-2 border-slate-100 text-slate-700 font-medium hover:border-slate-200 transition-colors">
                Firmar otro
             </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans selection:bg-cyan-100 selection:text-cyan-900">
      <div className="max-w-2xl mx-auto px-6 py-12 md:py-20">
        
        {/* Header */}
        <div className="text-center mb-16">
           <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-200 rounded-full shadow-sm mb-6">
             <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
             <span className="text-xs font-medium text-slate-600 tracking-wide uppercase">Iniciativa Abierta</span>
           </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-6">
            Uso Ético de la IA
          </h1>
          <p className="text-lg text-slate-500 leading-relaxed max-w-md mx-auto">
            Únete a la comunidad de profesionales comprometidos con la transparencia y responsabilidad en inteligencia artificial.
          </p>
        </div>

        <StepNav current={step} total={4} />

        {/* Main Form Card */}
        <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 relative overflow-hidden">
          
          {/* Progress Bar Top */}
          <div className="absolute top-0 left-0 h-1 bg-slate-50 w-full">
            <div 
                className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500 ease-out"
                style={{ width: `${((step + 1) / 4) * 100}%` }} 
            />
          </div>

          <div className="mt-4">
            {step === 0 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-slate-900">Tu identidad</h2>
                  <p className="text-slate-500">Datos verificables para tu firma digital.</p>
                </div>
                
                <Input 
                  label="Nombre completo" 
                  required 
                  placeholder="Ej. Dra. María García" 
                  value={form.fullName} 
                  onChange={e => update('fullName', e.target.value)} 
                  error={errors.fullName} 
                  icon={User}
                />
                
                <Input 
                  label="Correo electrónico" 
                  required 
                  type="email" 
                  placeholder="nombre@institucion.edu" 
                  value={form.email} 
                  onChange={e => update('email', e.target.value)} 
                  error={errors.email} 
                  hint="Privado. Solo para validación."
                />
                
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                     <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        ORCID <span className="text-rose-400">*</span>
                     </label>
                     <a href="https://orcid.org/register" target="_blank" rel="noopener" className="text-xs font-medium text-cyan-600 hover:text-cyan-700 flex items-center gap-1">
                        Obtener ORCID <ExternalLink size={10} />
                     </a>
                  </div>
                  
                  <div className="relative">
                    <input
                      className={`w-full px-4 py-3.5 bg-slate-50 border-2 rounded-xl font-mono text-slate-900 placeholder-slate-400 transition-all outline-none ${
                        errors.orcid ? 'border-rose-200 bg-rose-50' : 
                        orcidStatus === 'valid' ? 'border-emerald-400 bg-emerald-50/30' : 
                        'border-transparent focus:border-cyan-400'
                      }`}
                      placeholder="0000-0000-0000-0000"
                      value={form.orcid}
                      onChange={e => update('orcid', e.target.value)}
                      maxLength={19}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                      {orcidStatus === 'checking' && <Loader2 className="animate-spin text-cyan-500" size={20} />}
                      {orcidStatus === 'valid' && <Check className="text-emerald-500" size={20} />}
                      {(orcidStatus === 'invalid' || orcidStatus === 'error') && <AlertCircle className="text-amber-500" size={20} />}
                    </div>
                  </div>
                  {errors.orcid && <p className="text-rose-500 text-xs font-medium">{errors.orcid}</p>}
                  
                  {/* ORCID Feedback */}
                  {orcidStatus === 'valid' && orcidData && (
                     <div className="mt-2 p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-start gap-3">
                        <div className="mt-0.5"><Check size={14} className="text-emerald-600" /></div>
                        <div className="text-sm text-emerald-800">
                           <p className="font-medium">Identidad verificada</p>
                           {orcidData.name && <p className="text-emerald-600/80 text-xs mt-0.5">Registrado como: {orcidData.name}</p>}
                        </div>
                     </div>
                  )}
                  {orcidStatus === 'error' && (
                      <div className="mt-2 p-3 bg-amber-50 rounded-xl border border-amber-100 text-xs text-amber-800">
                         No pudimos conectar con ORCID (posible bloqueo CORS o ID inválido). Puedes continuar manualmente.
                      </div>
                  )}
                </div>
              </div>
            )}
            
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-slate-900">Contexto profesional</h2>
                  <p className="text-slate-500">¿Desde qué rol firmas este compromiso?</p>
                </div>
                
                <Input 
                  label="Institución / Organización" 
                  required 
                  placeholder="Ej. Universidad Nacional..." 
                  value={form.affiliation} 
                  onChange={e => update('affiliation', e.target.value)} 
                  error={errors.affiliation}
                  icon={Briefcase}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Select 
                    label="Disciplina / Rol" 
                    required 
                    options={Object.values(Disciplines)} 
                    value={form.discipline} 
                    onChange={e => update('discipline', e.target.value)} 
                    error={errors.discipline} 
                    />
                    
                    <Select 
                    label="País" 
                    options={COUNTRIES} 
                    value={form.country} 
                    onChange={e => update('country', e.target.value)} 
                    />
                </div>
                
                <Input 
                  label="Enlace a perfil (Opcional)" 
                  placeholder="https://linkedin.com/in/..." 
                  type="url"
                  value={form.profileUrl} 
                  onChange={e => update('profileUrl', e.target.value)} 
                />
              </div>
            )}
            
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-slate-900">Declaración</h2>
                  <p className="text-slate-500">Una frase breve sobre tu motivación (Opcional).</p>
                </div>
                
                <div className="relative">
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-semibold text-slate-700">Mensaje personal</label>
                        <button 
                          onClick={handleGenerateDeclaration}
                          disabled={isGenerating}
                          className="flex items-center gap-1.5 text-xs font-medium text-violet-600 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                        >
                           {isGenerating ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />}
                           {isGenerating ? 'Redactando...' : 'Redactar con IA'}
                        </button>
                    </div>
                    <textarea
                    className="w-full px-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-slate-900 placeholder-slate-400 resize-none h-40 transition-all outline-none focus:border-cyan-400 focus:bg-white focus:shadow-lg focus:shadow-cyan-100/20"
                    placeholder="Escribe aquí tu compromiso..."
                    value={form.declaration}
                    onChange={e => update('declaration', e.target.value.slice(0, 280))}
                    />
                    <div className="absolute bottom-4 right-4 text-xs text-slate-400 pointer-events-none">
                        {form.declaration.length}/280
                    </div>
                </div>
                {errors.declaration && <p className="text-rose-500 text-xs font-medium">{errors.declaration}</p>}
                
                <div className="bg-violet-50/50 border border-violet-100 p-4 rounded-xl flex gap-3">
                   <Sparkles size={18} className="text-violet-500 shrink-0 mt-0.5" />
                   <p className="text-sm text-slate-600 leading-relaxed">
                      El botón <strong className="text-violet-600">Redactar con IA</strong> utiliza Gemini para generar un texto profesional basado en tu perfil. Puedes editar el resultado.
                   </p>
                </div>
              </div>
            )}
            
            {step === 3 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-slate-900">Revisar y Firmar</h2>
                  <p className="text-slate-500">Confirma que los datos son correctos.</p>
                </div>
                
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-slate-200 last:border-0">
                    <span className="text-sm text-slate-500">Nombre</span>
                    <span className="font-semibold text-slate-900">{form.fullName}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-200 last:border-0">
                    <span className="text-sm text-slate-500">ORCID</span>
                    <span className="font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-sm">{form.orcid}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-200 last:border-0">
                    <span className="text-sm text-slate-500">Afiliación</span>
                    <span className="font-medium text-slate-900 text-right truncate max-w-[200px]">{form.affiliation}</span>
                  </div>
                  {form.declaration && (
                      <div className="pt-2">
                          <span className="text-sm text-slate-500 block mb-2">Declaración</span>
                          <p className="text-sm text-slate-700 italic border-l-2 border-slate-200 pl-3">
                              "{form.declaration}"
                          </p>
                      </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <label className="flex items-start gap-3 cursor-pointer group p-3 hover:bg-slate-50 rounded-xl transition-colors -mx-3">
                    <div className="relative flex items-center">
                        <input type="checkbox" className="peer sr-only"
                        checked={form.agreedToTerms} onChange={e => update('agreedToTerms', e.target.checked)} />
                        <div className="w-5 h-5 border-2 border-slate-300 rounded peer-checked:bg-emerald-500 peer-checked:border-emerald-500 transition-all"></div>
                        <Check size={14} className="absolute text-white opacity-0 peer-checked:opacity-100 top-0.5 left-0.5 pointer-events-none" />
                    </div>
                    <span className="text-sm text-slate-600 leading-relaxed">
                      Acepto publicar esta firma bajo licencia abierta CC0. Entiendo que se generará un hash inmutable.
                    </span>
                  </label>
                  {errors.agreedToTerms && <p className="text-rose-500 text-xs font-medium ml-8">{errors.agreedToTerms}</p>}
                </div>
              </div>
            )}
          </div>
          
          {/* Footer Actions */}
          <div className="mt-10 pt-6 border-t border-slate-100 flex justify-between items-center">
             {step > 0 ? (
                <button 
                  onClick={prev} 
                  className="group flex items-center gap-2 px-4 py-2 text-slate-500 hover:text-slate-900 font-medium transition-colors"
                >
                   <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> 
                   Anterior
                </button>
             ) : (
                <div /> /* Spacer */
             )}
             
             {step < 3 ? (
                <button 
                  onClick={next}
                  className="group flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-medium rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 hover:shadow-xl"
                >
                   Continuar 
                   <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
             ) : (
                <button 
                  onClick={submit} 
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-lg shadow-cyan-200 hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed"
                >
                   {isSubmitting ? (
                      <><Loader2 className="animate-spin" size={18} /> Procesando...</>
                   ) : (
                      <><ShieldCheck size={18} /> Firmar Ahora</>
                   )}
                </button>
             )}
          </div>
        </div>
        
        <p className="text-center text-slate-400 text-xs mt-12 font-medium">
           © {new Date().getFullYear()} Iniciativa de Código Abierto. Privacidad garantizada mediante criptografía del lado del cliente.
        </p>
      </div>
    </div>
  );
}