import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { Stars } from './icons.jsx';

export default function Avaliacoes({ prestador }) {
  const [avaliacoes, setAvaliacoes] = useState(null);

  useEffect(() => {
    api.get('/api/prestador/avaliacoes').then(setAvaliacoes).catch(() => setAvaliacoes([]));
  }, []);

  return (
    <div className="screen active" id="screen-avaliacoes">
      <h1 className="page-title">Avaliações</h1>

      <div className="ganhos-metrics">
        <div className="ganho-card">
          <div className="ganho-label">Avaliação média</div>
          <div className="ganho-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {prestador.avaliacaoMedia != null ? prestador.avaliacaoMedia.toFixed(1) : 'N/A'}
            <Stars nota={prestador.avaliacaoMedia} />
          </div>
          <div className="ganho-sub">{prestador.totalAvaliacoes || 0} avaliações</div>
        </div>
      </div>

      <div className="section-title">Comentários Recebidos</div>
      <div className="historico-list">
        {avaliacoes === null ? (
          <div style={{ textAlign: 'center', padding: 32, color: '#8a92a6', fontSize: 14 }}>Carregando...</div>
        ) : avaliacoes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 32, color: '#8a92a6', fontSize: 14 }}>
            Nenhuma avaliação recebida ainda.
          </div>
        ) : (
          avaliacoes.map((a, i) => (
            <div className="historico-item" key={i} style={{ alignItems: 'flex-start' }}>
              <div className="hist-info">
                <div className="hist-name">{a.nomeContratante} · {a.servicoNome}</div>
                <div style={{ margin: '4px 0' }}><Stars nota={a.nota} /></div>
                {a.comentario && (
                  <div style={{ fontSize: 13, color: '#5a6072', marginTop: 4 }}>{a.comentario}</div>
                )}
                <div className="hist-date" style={{ marginTop: 6 }}>{a.data}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
