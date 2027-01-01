import { useState } from 'react';
import api from '../api/axios';
import useFetch from '../hooks/useFetch';

const Rapports = () => {
  const { data: rapports, loading, refetch } = useFetch('/rapports/mes-rapports');
  const { data: missions } = useFetch('/missions/mes-missions');
  const [showModal, setShowModal] = useState(false);
  const [missionId, setMissionId] = useState('');
  const [pointsCles, setPointsCles] = useState('');
  const [brouillon, setBrouillon] = useState('');
  const [contenu, setContenu] = useState('');
  const [error, setError] = useState('');
  const [loadingBrouillon, setLoadingBrouillon] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleBrouillon = async () => {
    setError('');
    setLoadingBrouillon(true);
    try {
      const res = await api.post('/ai/brouillon-rapport', { missionId, pointsCles });
      setBrouillon(res.data.brouillon);
      setContenu(res.data.brouillon);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoadingBrouillon(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post(`/rapports/mission/${missionId}`, { contenuRapport: contenu });
      setShowModal(false);
      setMissionId('');
      setPointsCles('');
      setBrouillon('');
      setContenu('');
      refetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Rapports de mission</h1>
          <p className="page-subtitle">Vos comptes-rendus soumis</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          Nouveau rapport
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Chargement...</div>
        ) : rapports?.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-title">Aucun rapport</div>
            <p>Vos rapports apparaitront ici</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Mission</th><th>Date</th><th>Contenu</th></tr>
              </thead>
              <tbody>
                {rapports.map((r) => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: 600 }}>{r.mission?.titre || '-'}</td>
                    <td>{new Date(r.createdAt).toLocaleDateString('fr-FR')}</td>
                    <td style={{ color: 'var(--text-muted)', maxWidth: '400px', whiteSpace: 'pre-wrap' }}>
                      {r.contenuRapport.slice(0, 120)}...
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Nouveau rapport</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>X</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-field" style={{ marginBottom: '14px' }}>
                  <label className="form-label">Mission</label>
                  <select className="form-select" value={missionId} onChange={(e) => setMissionId(e.target.value)} required>
                    <option value="">Selectionner une mission</option>
                    {missions?.map((m) => (
                      <option key={m._id} value={m._id}>{m.titre}</option>
                    ))}
                  </select>
                </div>

                <div className="form-field" style={{ marginBottom: '14px' }}>
                  <label className="form-label">Points cles (pour l'IA)</label>
                  <textarea
                    className="form-textarea"
                    value={pointsCles}
                    onChange={(e) => setPointsCles(e.target.value)}
                    placeholder="Ex: Migration terminee, tests passes, documentation livree, retard de 2 jours"
                  />
                </div>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleBrouillon}
                  disabled={!missionId || !pointsCles.trim() || loadingBrouillon}
                  style={{ marginBottom: '14px' }}
                >
                  {loadingBrouillon ? <span className="spinner" /> : 'Generer un brouillon IA'}
                </button>

                {brouillon && (
                  <div className="ai-box">
                    <div className="ai-box-title">Brouillon IA (modifiable)</div>
                  </div>
                )}

                <div className="form-field">
                  <label className="form-label">Contenu du rapport</label>
                  <textarea
                    className="form-textarea"
                    style={{ minHeight: '180px' }}
                    value={contenu}
                    onChange={(e) => setContenu(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={submitting || !contenu.trim()}>
                  {submitting ? <span className="spinner" /> : 'Soumettre'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Rapports;