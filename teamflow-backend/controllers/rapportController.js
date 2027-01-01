const Mission = require('../models/Mission');
const Validation = require('../models/Validation');

const createRapport = async (req, res) => {
  try {
    const { contenuRapport } = req.body;

    if (!contenuRapport || !contenuRapport.trim()) {
      return res.status(400).json({ message: 'contenuRapport est requis' });
    }

    const mission = await Mission.findById(req.params.missionId);
    if (!mission) {
      return res.status(404).json({ message: 'Mission introuvable' });
    }

    const estAssigne = mission.employes.some(
      (id) => id.toString() === req.user._id.toString()
    );
    if (!estAssigne && !['admin', 'rh'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Vous n etes pas assigne a cette mission' });
    }

    const existing = await Validation.findOne({
      mission: mission._id,
      validateur: req.user._id,
      etape: 'rapport'
    });
    if (existing) {
      return res.status(409).json({ message: 'Un rapport existe deja pour cette mission' });
    }

    const rapport = await Validation.create({
      mission: mission._id,
      validateur: req.user._id,
      etape: 'rapport',
      decision: 'soumis',
      contenuRapport: contenuRapport.trim()
    });

    const populated = await Validation.findById(rapport._id)
      .populate('validateur', 'nom email role')
      .populate('mission', 'titre dateDebut dateFin');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const getRapportsByMission = async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.missionId);
    if (!mission) {
      return res.status(404).json({ message: 'Mission introuvable' });
    }

    const rapports = await Validation.find({
      mission: mission._id,
      etape: 'rapport'
    })
      .populate('validateur', 'nom email role')
      .sort({ createdAt: -1 });

    res.status(200).json(rapports);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const getMesRapports = async (req, res) => {
  try {
    const rapports = await Validation.find({
      validateur: req.user._id,
      etape: 'rapport'
    })
      .populate('mission', 'titre dateDebut dateFin lieu')
      .sort({ createdAt: -1 });

    res.status(200).json(rapports);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const getRapportById = async (req, res) => {
  try {
    const rapport = await Validation.findById(req.params.id)
      .populate('validateur', 'nom email role')
      .populate('mission', 'titre dateDebut dateFin lieu');

    if (!rapport || rapport.etape !== 'rapport') {
      return res.status(404).json({ message: 'Rapport introuvable' });
    }

    res.status(200).json(rapport);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

module.exports = {
  createRapport,
  getRapportsByMission,
  getMesRapports,
  getRapportById
};