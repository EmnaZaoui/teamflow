import { useState } from 'react';
import api from '../api/axios';
import useFetch from '../hooks/useFetch';
import Badge from '../components/Badge';
import { useAuth } from '../context/AuthContext';

const ValidationConges = () => {
  const { user } = useAuth();
  const { data: conges, loading, refetch } = useFetch('/conges');
  const [resumeMap, setResumeMap] = useState({});
  const [loadingResume, setLoadingResume] = useState({});

  const canValiderManager = ['manager', 'admin'].includes(user?.role);
  const canValiderRH = ['rh', 'admin'].includes(user?.role);

  const handleValiderManager = async (id, decision) => {
    try {
      await api.put(`/conges/${id}/valider-manager`, { decision, commentaire: '' });
      refetch();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  const handleValiderRH = async (id, decision) => {
    try {
      await api.put(`/conges/${id}/valider-rh`, { decision, commentaire: '' });
      refetch();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  const handleResume = async (id) => {
    setLoadingResume({ ...loadingResume, [id]: true });
    try {
      const res = await api.get(`/ai/resume-conge/${id}`);
      setResumeMap({ ...resumeMap, [id]: res.data.resume });
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    } finally {
      setLoadingResume({ ...loadingResume, [id]: false });
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Validation des conges</h1>
          <p className="page-subtitle">Approuvez ou refusez les demandes</p>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Chargement...</div>
        ) : conges?.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-title">Aucune demande</div>
            <p>Aucun conge a traiter</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Employe</th><th>Type</th><th>Debut</th><th>Fin</th><th>Jours</th><th>Statut</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {conges.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 600 }}>{c.employe?.nom}</td>
                    <td style={{ textTransform: 'capitalize' }}>{c.type.replace('_', ' ')}</td>
                    <td>{new Date(c.dateDebut).toLocaleDateString('fr-FR')}</td>
                    <td>{new Date(c.dateFin).toLocaleDateString('fr-FR')}</td>
                    <td>{c.nbJours}</td>
                    <td><Badge status={c.statut} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {c.statut === 'en_attente' && canValiderManager && (
                          <>
                            <button className="btn btn-success btn-sm" onClick={() => handleValiderManager(c._id, 'valide')}>Valider</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleValiderManager(c._id, 'refuse')}>Refuser</button>
                          </>
                        )}
                        {c.statut === 'valide_manager' && canValiderRH && (
                          <>
                            <button className="btn btn-success btn-sm" onClick={() => handleValiderRH(c._id, 'valide')}>Valider RH</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleValiderRH(c._id, 'refuse')}>Refuser</button>
                          </>
                        )}
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleResume(c._id)}
                          disabled={loadingResume[c._id]}
                        >
                          {loadingResume[c._id] ? 'Analyse...' : 'Resume IA'}
                        </button>
                      </div>
                      {resumeMap[c._id] && (
                        <div className="ai-box" style={{ marginTop: '10px' }}>
                          <div className="ai-box-title">Resume IA</div>
                          <div className="ai-box-content">{resumeMap[c._id]}</div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ValidationConges;