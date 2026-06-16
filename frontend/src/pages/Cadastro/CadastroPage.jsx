import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, login } from '../../api/client.js';
import Logo from '../../components/Logo.jsx';
import './CadastroPage.css';

const TIPO_MAP = { cliente: 'CONTRATANTE', freelancer: 'PRESTADOR', ambos: 'AMBOS' };

const UFS = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

const CATEGORIAS = [
  { key: 'ELETRICA', label: 'Elétrica', icon: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /> },
  { key: 'LIMPEZA', label: 'Limpeza', icon: <><line x1="19" y1="5" x2="9" y2="15" /><path d="M9 15 5 19l-1 3 3-1 4-4Z" /><line x1="5" y1="19" x2="3" y2="21" /></> },
  { key: 'AULAS', label: 'Aulas', icon: <><path d="M22 10 12 5 2 10l10 5 10-5Z" /><path d="M6 12v5c0 1 3 3 6 3s6-2 6-3v-5" /></> },
  { key: 'DESIGN', label: 'Design', icon: <><path d="M12 2a10 10 0 1 0 0 20c1.5 0 2-1 2-2s-.5-1.5-1-2 .5-2 2-2h2a5 5 0 0 0 5-5c0-5-4.5-9-10-9Z" /><circle cx="7.5" cy="10.5" r="1" /><circle cx="10.5" cy="7.5" r="1" /><circle cx="14.5" cy="7.5" r="1" /><circle cx="17" cy="10.5" r="1" /></> },
  { key: 'HIDRAULICA', label: 'Hidráulica', icon: <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /> },
  { key: 'PET', label: 'Pet', icon: <><circle cx="7" cy="9" r="2" /><circle cx="12" cy="6.5" r="2" /><circle cx="17" cy="9" r="2" /><path d="M12 12c-3 0-6 2.2-6 5.5 0 1.4 1.1 2.5 2.5 2.5 1.2 0 1.8-.6 3.5-.6s2.3.6 3.5.6c1.4 0 2.5-1.1 2.5-2.5 0-3.3-3-5.5-6-5.5Z" /></> },
  { key: 'TI', label: 'TI', icon: <><rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></> },
  { key: 'BELEZA', label: 'Beleza', icon: <><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><line x1="20" y1="4" x2="8.12" y2="15.88" /><line x1="14.47" y1="14.48" x2="20" y2="20" /><line x1="8.12" y1="8.12" x2="12" y2="12" /></> },
];

function IconWarning({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}
function IconCheck({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function IconCircle({ size = 11 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}
function IconArrowRight({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  );
}
function IconArrowLeft({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
    </svg>
  );
}
function IconEye({ off, size = 16 }) {
  if (off) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" /><circle cx="12" cy="12" r="3" />
    </svg>
  );
}
const ICON_CART_SM = (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: 'middle' }}>
    <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);
const ICON_TOOL_SM = (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: 'middle' }}>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </svg>
);
const ICON_REFRESH_SM = (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: 'middle' }}>
    <polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" />
  </svg>
);

function isValidEmail(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

function maskTel(value) {
  let d = value.replace(/\D/g, '').slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return '(' + d;
  if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
  if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
  return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
}

function maskCep(value) {
  const v = value.replace(/\D/g, '').slice(0, 8);
  return v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v;
}

const STRENGTH_LABELS = ['', 'Fraca', 'Regular', 'Boa', 'Forte'];
const STRENGTH_CLASSES = ['', 'weak', 'fair', 'good', 'strong'];

export default function CadastroPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedCats, setSelectedCats] = useState([]);

  const [nome, setNome] = useState('');
  const [apelido, setApelido] = useState('');
  const [email, setEmail] = useState('');
  const [tel, setTel] = useState('');
  const [cep, setCep] = useState('');
  const [cepStatus, setCepStatus] = useState({ text: '', color: '' });
  const [cidade, setCidade] = useState('');
  const [uf, setUf] = useState('DF');

  const [senha, setSenha] = useState('');
  const [confirmSenha, setConfirmSenha] = useState('');
  const [chkTermos, setChkTermos] = useState(false);
  const [chkMarketing, setChkMarketing] = useState(false);
  const [senhaVisible, setSenhaVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  const [touched, setTouched] = useState({});
  const [alert1, setAlert1] = useState(false);
  const [alert2, setAlert2] = useState(null);
  const [alert3, setAlert3] = useState(null);
  const [errCat, setErrCat] = useState(false);
  const [errTermos, setErrTermos] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [autoRedirect, setAutoRedirect] = useState(5);
  const redirectTargetRef = useRef('/login');
  const cepTimerRef = useRef(null);

  const isProf = selectedType === 'freelancer' || selectedType === 'ambos';

  const nomeOk = nome.trim().split(' ').filter(Boolean).length >= 2 && nome.trim().length > 3;
  const nomeBad = touched.nome && nome.trim().length > 0 && !nomeOk;
  const emailOk = email.trim().length > 0 && isValidEmail(email.trim());
  const emailBad = touched.email && email.trim().length > 0 && !emailOk;
  const telDigits = tel.replace(/\D/g, '');
  const telOk = telDigits.length >= 10;
  const telBad = touched.tel && telDigits.length > 0 && !telOk;

  const strength = {
    len: senha.length >= 8,
    up: /[A-Z]/.test(senha),
    num: /[0-9]/.test(senha),
    sym: /[^A-Za-z0-9]/.test(senha),
  };
  const score = Object.values(strength).filter(Boolean).length;
  const senhaOk = senha.length >= 8;
  const senhaBad = touched.senha && senha.length > 0 && !senhaOk;
  const confirmOk = confirmSenha.length > 0 && senha === confirmSenha;
  const confirmBad = touched.confirm && confirmSenha.length > 0 && !confirmOk;

  function selectType(type) {
    setSelectedType(type);
    setAlert1(false);
  }

  function toggleCat(key) {
    setSelectedCats((prev) => (prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key]));
    setErrCat(false);
  }

  function validateStep(n) {
    if (n === 1) {
      if (!selectedType) {
        setAlert1(true);
        return false;
      }
      return true;
    }
    if (n === 2) {
      setTouched((t) => ({ ...t, nome: true, email: true, tel: true }));
      let ok = nomeOk && emailOk && telOk;
      let catOk = true;
      if (isProf) {
        if (selectedCats.length === 0) {
          setErrCat(true);
          catOk = false;
        }
        if (!cidade.trim()) ok = false;
        if (!uf) ok = false;
      }
      if (!ok || !catOk) {
        setAlert2('Preencha todos os campos obrigatórios.');
        return false;
      }
      setAlert2(null);
      return true;
    }
    if (n === 3) {
      setTouched((t) => ({ ...t, senha: true, confirm: true }));
      let ok = senhaOk && confirmOk;
      if (!chkTermos) {
        setErrTermos(true);
        ok = false;
        setAlert3('Aceite os Termos de Uso para continuar.');
      }
      if (!ok) {
        if (chkTermos) setAlert3('Corrija os campos abaixo.');
        return false;
      }
      setAlert3(null);
      return true;
    }
    return true;
  }

  function goToStep(n) {
    if (n > currentStep && !validateStep(currentStep)) return;
    setAlert1(false);
    setAlert2(null);
    setAlert3(null);
    setCurrentStep(n);
  }

  function onCepChange(value) {
    const masked = maskCep(value);
    setCep(masked);
    clearTimeout(cepTimerRef.current);
    const digits = masked.replace(/\D/g, '');
    if (digits.length < 8) {
      setCepStatus({ text: '', color: '' });
      return;
    }
    setCepStatus({ text: 'Buscando...', color: '#8a92a6' });
    cepTimerRef.current = setTimeout(async () => {
      try {
        const d = await api.get('/api/cep/' + digits);
        if (d.cidade) setCidade(d.cidade);
        if (d.uf) setUf(d.uf);
        setCepStatus({ text: 'Endereço encontrado!', color: '#2e7d32' });
      } catch {
        setCepStatus({ text: 'CEP não encontrado.', color: '#e53935' });
      }
    }, 400);
  }

  async function submitCadastro() {
    if (!validateStep(3)) return;

    const payload = {
      email: email.trim(),
      senha,
      tipoUsuario: TIPO_MAP[selectedType],
      nome: nome.trim(),
      telefone: tel.trim(),
      fotoUrl: null,
      cidade: isProf ? cidade.trim() || null : null,
      uf: isProf ? uf || null : null,
      areasAtuacao: isProf ? [...selectedCats] : [],
    };

    setSubmitting(true);
    try {
      await api.post('/cadastro', payload);
      const { success, redirectTo } = await login(payload.email, payload.senha);
      redirectTargetRef.current = success ? redirectTo : '/login';
      setCurrentStep(5);
    } catch (err) {
      setAlert3(err.message || 'Erro ao criar conta. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    if (currentStep !== 5) return;
    setAutoRedirect(5);
    const interval = setInterval(() => {
      setAutoRedirect((c) => {
        if (c <= 1) {
          clearInterval(interval);
          navigate(redirectTargetRef.current, { replace: true });
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  const pct = currentStep >= 5 ? 100 : Math.round((currentStep / 3) * 100);

  const tipoLabel = {
    cliente: <>{ICON_CART_SM} Cliente</>,
    freelancer: <>{ICON_TOOL_SM} Profissional</>,
    ambos: <>{ICON_REFRESH_SM} Cliente &amp; Profissional</>,
  }[selectedType] || '—';

  const successSub = {
    freelancer: 'Bem-vindo à Rapidex! Sua conta foi criada. Complete seu perfil para começar a receber pedidos.',
    ambos: 'Bem-vindo à Rapidex! Sua conta foi criada com acesso completo: contrate serviços e também ofereça os seus.',
  }[selectedType] || 'Bem-vindo à Rapidex! Sua conta está pronta para uso.';

  const btnGoAppLabel = {
    freelancer: 'Completar meu perfil',
    ambos: 'Acessar minha conta',
  }[selectedType] || 'Explorar serviços';

  return (
    <div className="cadastro-page">
      <div className="topbar">
        <Link className="nav-logo" to="/login">
          <Logo width={32} height={24} />
          <span>Rapidex</span>
        </Link>
        <div className="topbar-link">Já tem conta? <Link to="/login">Fazer login</Link></div>
      </div>

      <div className="page-wrap">
        <div className="register-card">
          <div className="steps-header">
            {[1, 2, 3].map((n) => (
              <div key={n} className={`step-tab ${currentStep === n ? 'active' : ''} ${currentStep > n || currentStep === 5 ? 'done' : ''}`}>
                <div className="step-num">{n}</div>
                <div className="step-label">{['Tipo de conta', 'Seus dados', 'Segurança'][n - 1]}</div>
              </div>
            ))}
          </div>
          <div className="progress-bar"><div className="progress-fill" style={{ width: pct + '%' }} /></div>

          <div className="card-body">
            {currentStep === 1 && (
              <div className="step-content active">
                <div className="step-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  Bem-vindo à Rapidex!
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none" style={{ color: '#f5a623' }}>
                    <path d="M12 2 14 9 21 11 14 13 12 20 10 13 3 11 10 9 12 2Z" />
                  </svg>
                </div>
                <div className="step-sub">Como você vai usar a plataforma?</div>

                <div className="account-type-grid">
                  <div className={`account-type-card ${selectedType === 'cliente' ? 'selected' : ''}`} onClick={() => selectType('cliente')}>
                    <span className="check"><IconCheck /></span>
                    <span className="type-icon">
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                      </svg>
                    </span>
                    <div className="type-name">Sou Cliente</div>
                    <div className="type-desc">Quero contratar profissionais para serviços</div>
                  </div>
                  <div className={`account-type-card ${selectedType === 'freelancer' ? 'selected' : ''}`} onClick={() => selectType('freelancer')}>
                    <span className="check"><IconCheck /></span>
                    <span className="type-icon">
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                      </svg>
                    </span>
                    <div className="type-name">Sou Profissional</div>
                    <div className="type-desc">Quero oferecer meus serviços e receber pedidos</div>
                  </div>
                  <div className={`account-type-card ${selectedType === 'ambos' ? 'selected' : ''}`} onClick={() => selectType('ambos')}>
                    <span className="check"><IconCheck /></span>
                    <span className="type-icon">
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" />
                      </svg>
                    </span>
                    <div className="type-name">Ambos</div>
                    <div className="type-desc">Quero contratar serviços e também oferecer os meus</div>
                  </div>
                </div>

                {alert1 && <div className="alert error"><span className="alert-icon"><IconWarning /></span> Selecione um tipo de conta para continuar.</div>}

                <button className="btn-primary" onClick={() => goToStep(2)}>Continuar <IconArrowRight /></button>
              </div>
            )}

            {currentStep === 2 && (
              <div className="step-content active">
                <div className="step-title">{isProf ? (selectedType === 'ambos' ? 'Seus dados' : 'Seus dados profissionais') : 'Seus dados'}</div>
                <div className="step-sub">
                  {isProf
                    ? (selectedType === 'ambos' ? 'Informe seus dados e sua área de atuação como profissional' : 'Informe seus dados para começar a receber pedidos')
                    : 'Preencha suas informações básicas'}
                </div>

                {alert2 && <div className="alert error"><span className="alert-icon"><IconWarning /></span><span>{alert2}</span></div>}

                <div className="form-row">
                  <div className="field">
                    <label>Nome completo *</label>
                    <div className="field-wrap">
                      <input
                        type="text"
                        placeholder="Ex: João Silva"
                        className={nomeBad ? 'error' : nomeOk && touched.nome ? 'success' : ''}
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, nome: true }))}
                      />
                    </div>
                    {nomeBad && <div className="field-msg error"><IconWarning size={12} /> Informe seu nome completo.</div>}
                  </div>
                  <div className="field">
                    <label>Como quer ser chamado?</label>
                    <div className="field-wrap">
                      <input type="text" placeholder="Ex: João" value={apelido} onChange={(e) => setApelido(e.target.value)} />
                    </div>
                  </div>
                </div>

                <div className="form-row single">
                  <div className="field">
                    <label>E-mail *</label>
                    <div className="field-wrap">
                      <input
                        type="email"
                        placeholder="seu@email.com"
                        className={emailBad ? 'error' : emailOk && touched.email ? 'success' : ''}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                      />
                    </div>
                    {emailBad && <div className="field-msg error"><IconWarning size={12} /> Informe um e-mail válido.</div>}
                    {emailOk && touched.email && <div className="field-msg success"><IconCheck size={12} /> E-mail válido.</div>}
                  </div>
                </div>

                <div className="form-row single">
                  <div className="field">
                    <label>Telefone / WhatsApp *</label>
                    <input
                      type="tel"
                      placeholder="(61) 99999-0000"
                      style={{ width: '100%' }}
                      className={telBad ? 'error' : telOk && touched.tel ? 'success' : ''}
                      value={tel}
                      onChange={(e) => setTel(maskTel(e.target.value))}
                      onBlur={() => setTouched((t) => ({ ...t, tel: true }))}
                    />
                    {telBad && <div className="field-msg error"><IconWarning size={12} /> Informe um telefone válido.</div>}
                  </div>
                </div>

                {isProf && (
                  <div>
                    <div className="form-row single">
                      <div className="field">
                        <label>
                          Área de atuação principal *
                          <span className="tooltip">
                            <span className="tooltip-icon">?</span>
                            <span className="tooltip-text">Pode adicionar mais categorias depois</span>
                          </span>
                        </label>
                        <div className="category-pills">
                          {CATEGORIAS.map((cat) => (
                            <div
                              key={cat.key}
                              className={`cat-pill ${selectedCats.includes(cat.key) ? 'selected' : ''}`}
                              onClick={() => toggleCat(cat.key)}
                            >
                              <svg width="13" height="13" viewBox="0 0 24 24" fill={cat.key === 'ELETRICA' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={cat.key === 'ELETRICA' ? undefined : '1.7'} strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: 'middle' }}>
                                {cat.icon}
                              </svg>
                              {' '}{cat.label}
                            </div>
                          ))}
                        </div>
                        {errCat && <div className="field-msg error"><IconWarning size={12} /> Selecione ao menos uma área.</div>}
                      </div>
                    </div>
                    <div className="form-row single">
                      <div className="field">
                        <label>CEP de atuação</label>
                        <input type="text" placeholder="00000-000" maxLength={9} value={cep} onChange={(e) => onCepChange(e.target.value)} />
                        {cepStatus.text && <div className="field-msg" style={{ fontSize: 12, color: cepStatus.color, marginTop: 4, display: 'flex' }}>{cepStatus.text}</div>}
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="field">
                        <label>Cidade de atuação *</label>
                        <input type="text" placeholder="Ex: Brasília" value={cidade} onChange={(e) => setCidade(e.target.value)} />
                      </div>
                      <div className="field">
                        <label>UF *</label>
                        <select value={uf} onChange={(e) => setUf(e.target.value)}>
                          <option value="">— UF —</option>
                          {UFS.map((u) => <option key={u} value={u}>{u}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div className="btn-row">
                  <button className="btn-secondary" onClick={() => goToStep(1)}><IconArrowLeft /> Voltar</button>
                  <button className="btn-primary" style={{ marginTop: 0 }} onClick={() => goToStep(3)}>Continuar <IconArrowRight /></button>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="step-content active">
                <div className="step-title">Crie sua senha</div>
                <div className="step-sub">Use uma senha forte para proteger sua conta</div>

                {alert3 && <div className="alert error"><span className="alert-icon"><IconWarning /></span><span>{alert3}</span></div>}

                <div className="form-row single" style={{ marginBottom: 8 }}>
                  <div className="field">
                    <label>Senha *</label>
                    <div className="field-wrap">
                      <input
                        type={senhaVisible ? 'text' : 'password'}
                        placeholder="Mínimo 8 caracteres"
                        className={senhaBad ? 'error' : senhaOk && touched.senha ? 'success' : ''}
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, senha: true }))}
                      />
                      <button type="button" className="pw-toggle" onClick={() => setSenhaVisible((v) => !v)}><IconEye off={senhaVisible} /></button>
                    </div>
                    {senha.length > 0 && (
                      <div className="pw-strength">
                        <div className="pw-strength-bar">
                          {[1, 2, 3, 4].map((i) => (
                            <div key={i} className={`pw-bar-seg ${i <= score ? STRENGTH_CLASSES[score] : ''}`} />
                          ))}
                        </div>
                        <div className="pw-strength-label">{STRENGTH_LABELS[score] || '—'}</div>
                      </div>
                    )}
                    {senhaBad && <div className="field-msg error"><IconWarning size={12} /> A senha deve ter pelo menos 8 caracteres.</div>}
                  </div>
                </div>

                <div className="form-row single" style={{ marginBottom: 20 }}>
                  <div className="field">
                    <label>Confirmar senha *</label>
                    <div className="field-wrap">
                      <input
                        type={confirmVisible ? 'text' : 'password'}
                        placeholder="Repita a senha"
                        className={confirmBad ? 'error' : confirmOk && touched.confirm ? 'success' : ''}
                        value={confirmSenha}
                        onChange={(e) => setConfirmSenha(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
                      />
                      <button type="button" className="pw-toggle" onClick={() => setConfirmVisible((v) => !v)}><IconEye off={confirmVisible} /></button>
                    </div>
                    {confirmBad && <div className="field-msg error"><IconWarning size={12} /> As senhas não coincidem.</div>}
                    {confirmOk && touched.confirm && <div className="field-msg success"><IconCheck size={12} /> Senhas coincidem.</div>}
                  </div>
                </div>

                <div style={{ background: '#f7f8fc', borderRadius: 10, padding: '12px 16px', marginBottom: 20 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#8a92a6', marginBottom: 8 }}>REQUISITOS DA SENHA</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {[
                      ['len', 'Mínimo 8 caracteres'],
                      ['up', 'Uma letra maiúscula'],
                      ['num', 'Um número'],
                      ['sym', 'Um símbolo (@, !, #...)'],
                    ].map(([key, label]) => {
                      const ok = strength[key];
                      return (
                        <div key={key} className="req-item">
                          <span style={{ marginRight: 6, display: 'inline-flex', verticalAlign: 'middle', color: ok ? '#1d9e75' : '#8a92a6' }}>
                            {ok ? <IconCheck size={11} /> : <IconCircle size={11} />}
                          </span>
                          <span style={{ fontSize: 12, color: ok ? '#1d9e75' : '#8a92a6', fontWeight: ok ? 600 : 400 }}>{label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className={`checkbox-wrap ${errTermos ? 'error-check' : ''}`}>
                  <input
                    type="checkbox"
                    id="chkTermos"
                    checked={chkTermos}
                    onChange={(e) => { setChkTermos(e.target.checked); setErrTermos(false); }}
                  />
                  <label htmlFor="chkTermos" className="checkbox-label">
                    Li e aceito os <a href="#">Termos de Uso</a> e a <a href="#">Política de Privacidade</a> da Rapidex
                  </label>
                </div>
                <div className="checkbox-wrap">
                  <input type="checkbox" id="chkMarketing" checked={chkMarketing} onChange={(e) => setChkMarketing(e.target.checked)} />
                  <label htmlFor="chkMarketing" className="checkbox-label">Quero receber novidades, promoções e dicas por e-mail (opcional)</label>
                </div>

                <div className="btn-row">
                  <button className="btn-secondary" onClick={() => goToStep(2)}><IconArrowLeft /> Voltar</button>
                  <button className="btn-primary" style={{ marginTop: 0 }} onClick={submitCadastro} disabled={submitting}>
                    <span>{submitting ? 'Criando conta…' : 'Criar conta'}</span>
                    {!submitting && <IconArrowRight />}
                  </button>
                </div>
              </div>
            )}

            {currentStep === 5 && (
              <div className="step-content active">
                <div className="success-wrap">
                  <div className="success-icon">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <div className="success-title">Conta criada com sucesso!</div>
                  <div className="success-sub">{successSub}</div>

                  <div className="success-detail">
                    <div className="success-row"><span className="success-row-label">Nome</span><span className="success-row-val">{nome.trim()}</span></div>
                    <div className="success-row"><span className="success-row-label">E-mail</span><span className="success-row-val">{email.trim()}</span></div>
                    <div className="success-row"><span className="success-row-label">Tipo de conta</span><span className="success-row-val">{tipoLabel}</span></div>
                    <div className="success-row"><span className="success-row-label">Telefone</span><span className="success-row-val">{tel.trim()}</span></div>
                  </div>

                  <button className="btn-success" onClick={() => navigate(redirectTargetRef.current, { replace: true })}>
                    <span>{btnGoAppLabel}</span>
                    <IconArrowRight />
                  </button>
                  <div style={{ marginTop: 12, fontSize: 12, color: '#8a92a6' }}>
                    Você será redirecionado automaticamente em <span>{autoRedirect}</span>s
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
