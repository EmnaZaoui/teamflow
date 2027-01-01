import { useState } from 'react';
import api from '../api/axios';
import useFetch from '../hooks/useFetch';
import Badge from '../components/Badge';
import { useAuth } from '../context/AuthContext';

const Missions = () => {
  const { user } = useAuth();
  const { data: missions, loading, refetch } = useFetch('/missions');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ titre: '', description: '', lieu: '', dateDebut: '', dateFin: '', budget: 0 });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canCreate = ['manager', 'rh', 'admin'].includes(user?.role);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/missions', {
        ...form,
        budget: Number(form.budget) || 0,
        managers: [user.id]
      });
      setShowModal(false);
      setForm({ titre: '', description: '', lieu: '', dateDebut: '', dateFin: '', budget: 0 });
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
          <h1 className="page-title">Missions</h1>
          <p className="page-subtitle">Gerez vos missions et equipes</p>
        </div>
        {canCreate && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            Nouvelle mission
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Chargement...</div>
        ) : missions?.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-title">Aucune mission</div>
            <p>Aucune mission n'est encore creee</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Titre</th><th>Lieu</th><th>Debut</th><th>Fin</th><th>Equipe</th><th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {missions.map((m) => (
                  <tr key={m._id}>
                    <td style={{ fontWeight: 600 }}>{m.titre}</td>
                    <td>{m.lieu || '-'}</td>
                    <td>{new Date(m.dateDebut).toLocaleDateString('fr-FR')}</td>
                    <td>{new Date(m.dateFin).toLocaleDateString('fr-FR')}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {m.employes?.map((e) => (
                          <span key={e._id} style={{
                            fontSize: '11px', padding: '2px 8px', background: 'var(--surface-2)',
                            borderRadius: '6px', color: 'var(--text-muted)', fontWeight: 600
                          }}>
                            {e.nom}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td><Badge status={m.statut} /></td>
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
              <h2 className="modal-title">Nouvelle mission</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>X</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-grid">
                  <div className="form-field form-field-full">
                    <label className="form-label">Titre</label>
                    <input name="titre" className="form-input" value={form.titre} onChange={handleChange} required />
                  </div>
                  <div className="form-field form-field-full">
                    <label className="form-label">Description</label>
                    <textarea name="description" className="form-textarea" value={form.description} onChange={handleChange} />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Lieu</label>
                    <input name="lieu" className="form-input" value={form.lieu} onChange={handleChange} />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Budget</label>
                    <input name="budget" type="number" className="form-input" value={form.budget} onChange={handleChange} />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Date debut</label>
                    <input type="date" name="dateDebut" className="form-input" value={form.dateDebut} onChange={handleChange} required />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Date fin</label>
                    <input type="date" name="dateFin" className="form-input" value={form.dateFin} onChange={handleChange} required />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <span className="spinner" /> : 'Creer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Missions;