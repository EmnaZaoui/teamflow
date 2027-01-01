import { useState } from 'react';
import api from '../api/axios';
import useFetch from '../hooks/useFetch';
import Badge from '../components/Badge';

const Conges = () => {
  const { data: conges, loading, refetch } = useFetch('/conges/mes-conges');
  const [showModal, setShowModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [form, setForm] = useState({ type: 'annuel', dateDebut: '', dateFin: '', motif: '' });
  const [aiText, setAiText] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/conges', form);
      setShowModal(false);
      setForm({ type: 'annuel', dateDebut: '', dateFin: '', motif: '' });
      refetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAiParse = async () => {
    setError('');
    setAiResult(null);
    try {
      const res = await api.post('/ai/parse-conge', { texte: aiText });
      setAiResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible d analyser le texte');
    }
  };

  const useAiResult = () => {
    if (aiResult) {
      setForm({
        type: aiResult.type,
        dateDebut: aiResult.dateDebut,
        dateFin: aiResult.dateFin,
        motif: aiText
      });
      setShowAiModal(false);
      setShowModal(true);
      setAiResult(null);
      setAiText('');
    }
  };

  const handleAnnuler = async (id) => {
    try {
      await api.put(`/conges/${id}/annuler`);
      refetch();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Mes conges</h1>
          <p className="page-subtitle">Gerez vos demandes de conge</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-secondary" onClick={() => setShowAiModal(true)}>
            Saisie intelligente
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            Nouvelle demande
          </button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Chargement...</div>
        ) : conges?.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-title">Aucune demande</div>
            <p>Cliquez sur Nouvelle demande pour commencer</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Type</th><th>Debut</th><th>Fin</th><th>Jours</th><th>Motif</th><th>Statut</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {conges.map((c) => (
                  <tr key={c._id}>
                    <td style={{ textTransform: 'capitalize' }}>{c.type.replace('_', ' ')}</td>
                    <td>{new Date(c.dateDebut).toLocaleDateString('fr-FR')}</td>
                    <td>{new Date(c.dateFin).toLocaleDateString('fr-FR')}</td>
                    <td>{c.nbJours}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{c.motif || '-'}</td>
                    <td><Badge status={c.statut} /></td>
                    <td>
                      {c.statut === 'en_attente' && (
                        <button className="btn btn-ghost btn-sm" onClick={() => handleAnnuler(c._id)}>
                          Annuler
                        </button>
                      )}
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
              <h2 className="modal-title">Nouvelle demande</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>X</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-grid">
                  <div className="form-field">
                    <label className="form-label">Type</label>
                    <select name="type" className="form-select" value={form.type} onChange={handleChange}>
                      <option value="annuel">Annuel</option>
                      <option value="maladie">Maladie</option>
                      <option value="sans_solde">Sans solde</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label">Date debut</label>
                    <input type="date" name="dateDebut" className="form-input" value={form.dateDebut} onChange={handleChange} required />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Date fin</label>
                    <input type="date" name="dateFin" className="form-input" value={form.dateFin} onChange={handleChange} required />
                  </div>
                  <div className="form-field form-field-full">
                    <label className="form-label">Motif</label>
                    <textarea name="motif" className="form-textarea" value={form.motif} onChange={handleChange} placeholder="Optionnel" />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <span className="spinner" /> : 'Envoyer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAiModal && (
        <div className="modal-overlay" onClick={() => { setShowAiModal(false); setAiResult(null); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Saisie intelligente</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => { setShowAiModal(false); setAiResult(null); }}>X</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-muted)', marginBottom: '12px' }}>
                Decrivez votre conge en langage naturel, l'IA extrait les informations.
              </p>
              {error && <div className="alert alert-error">{error}</div>}
              <textarea
                className="form-textarea"
                value={aiText}
                onChange={(e) => setAiText(e.target.value)}
                placeholder="Ex: Je veux poser un conge annuel du 15 au 20 juillet 2025"
              />
              {aiResult && (
                <div className="ai-box">
                  <div className="ai-box-title">Resultat de l'analyse</div>
                  <div className="ai-box-content">
                    Type: {aiResult.type}{'\n'}
                    Debut: {aiResult.dateDebut}{'\n'}
                    Fin: {aiResult.dateFin}{'\n'}
                    Nombre de jours: {aiResult.nbJours}
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleAiParse} disabled={!aiText.trim()}>
                Analyser
              </button>
              {aiResult && (
                <button className="btn btn-primary" onClick={useAiResult}>
                  Utiliser ces dates
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Conges;