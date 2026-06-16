import { useRef, useState } from 'react';
import { api } from '../../api/client.js';
import PersonAvatar from '../../components/PersonAvatar.jsx';

export default function Perfil({ contratante, usuarioEmail, onFotoAtualizada, showToast }) {
  const [nome, setNome] = useState(contratante.nome || '');
  const [email, setEmail] = useState(usuarioEmail || '');
  const [telefone, setTelefone] = useState(contratante.telefone || '');
  const [fotoPreview, setFotoPreview] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const inputRef = useRef(null);

  async function salvarPerfil() {
    if (!nome.trim() || !email.trim()) { showToast('Nome e e-mail são obrigatórios.', 'red'); return; }
    setSalvando(true);
    try {
      await api.put('/api/cliente/perfil', { nome: nome.trim(), email: email.trim(), telefone: telefone.trim() || null });
      showToast('Perfil atualizado com sucesso!', 'green');
    } catch (err) {
      showToast(err.message || 'Erro ao salvar perfil.', 'red');
    } finally {
      setSalvando(false);
    }
  }

  async function uploadFoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { showToast('Arquivo muito grande. Máximo 5 MB.', 'red'); return; }
    if (!['image/jpeg', 'image/png'].includes(file.type)) { showToast('Apenas JPG e PNG são aceitos.', 'red'); return; }
    const form = new FormData();
    form.append('file', file);
    try {
      await api.post('/api/cliente/perfil/foto', form);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setFotoPreview(ev.target.result);
        onFotoAtualizada(ev.target.result);
      };
      reader.readAsDataURL(file);
      showToast('Foto atualizada!', 'green');
    } catch (err) {
      showToast(err.message || 'Erro ao enviar foto.', 'red');
    }
    e.target.value = '';
  }

  const fotoSrc = fotoPreview || contratante.fotoUrl;

  return (
    <div>
      <h1 className="page-title">Meu Perfil</h1>
      <p className="page-sub">Visualize e edite seus dados pessoais.</p>
      <div className="card">
        <div className="avatar-upload-area">
          <div className="avatar-big">
            {fotoSrc ? <img src={fotoSrc} alt="foto" /> : <PersonAvatar size={42} color="#b5d4f4" />}
          </div>
          <div className="avatar-upload-info">
            <button className="btn-upload-foto" onClick={() => inputRef.current.click()}>Alterar foto</button>
            <input ref={inputRef} type="file" accept="image/jpeg,image/png" style={{ display: 'none' }} onChange={uploadFoto} />
            <p>JPG ou PNG, máximo 5 MB</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="field form-full">
            <label>Nome Completo</label>
            <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} />
          </div>
          <div className="field">
            <label>E-mail</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label>Telefone</label>
            <input type="text" placeholder="(00) 00000-0000" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
          </div>
        </div>
        <div className="form-actions">
          <button className="btn-salvar" onClick={salvarPerfil} disabled={salvando}>Salvar Alterações</button>
        </div>
      </div>
    </div>
  );
}
