const Mission = require('../models/Mission');

const createMission = async (req, res) => {
  try {
    const { titre, description, lieu, dateDebut, dateFin, budget, employes, managers } = req.body;

    if (!titre || !dateDebut || !dateFin) {
      return res.status(400).json({ message: 'titre, dateDebut et dateFin sont requis' });
    }

    const debut = new Date(dateDebut);
    const fin = new Date(dateFin);
    if (isNaN(debut) || isNaN(fin)) {
      return res.status(400).json({ message: 'Dates invalides' });
    }
    if (fin < debut) {
      return res.status(400).json({ message: 'dateFin doit etre apres dateDebut' });
    }

    const mission = await Mission.create({
      titre,
      description: description || '',
      lieu: lieu || '',
      dateDebut: debut,
      dateFin: fin,
      budget: budget || 0,
      employes: Array.isArray(employes) ? employes : [],
      managers: Array.isArray(managers) ? managers : [req.user._id],
      statut: 'planifiee'
    });

    const populated = await Mission.findById(mission._id)
      .populate('employes', 'nom email role')
      .populate('managers', 'nom email role');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const getMissions = async (req, res) => {
  try {
    const missions = await Mission.find()
      .populate('employes', 'nom email role')
      .populate('managers', 'nom email role')
      .sort({ createdAt: -1 });
    res.status(200).json(missions);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const getMissionById = async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id)
      .populate('employes', 'nom email role')
      .populate('managers', 'nom email role');
    if (!mission) {
      return res.status(404).json({ message: 'Mission introuvable' });
    }
    res.status(200).json(mission);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const getMesMissions = async (req, res) => {
  try {
    const missions = await Mission.find({ employes: req.user._id })
      .populate('employes', 'nom email role')
      .populate('managers', 'nom email role')
      .sort({ createdAt: -1 });
    res.status(200).json(missions);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const updateMission = async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id);
    if (!mission) {
      return res.status(404).json({ message: 'Mission introuvable' });
    }

    const { titre, description, lieu, dateDebut, dateFin, budget, employes, managers, statut } = req.body;

    if (dateDebut) mission.dateDebut = new Date(dateDebut);
    if (dateFin) mission.dateFin = new Date(dateFin);
    if (mission.dateFin < mission.dateDebut) {
      return res.status(400).json({ message: 'dateFin doit etre apres dateDebut' });
    }
    if (titre !== undefined) mission.titre = titre;
    if (description !== undefined) mission.description = description;
    if (lieu !== undefined) mission.lieu = lieu;
    if (budget !== undefined) mission.budget = budget;
    if (Array.isArray(employes)) mission.employes = employes;
    if (Array.isArray(managers)) mission.managers = managers;
    if (statut !== undefined) mission.statut = statut;

    await mission.save();

    const populated = await Mission.findById(mission._id)
      .populate('employes', 'nom email role')
      .populate('managers', 'nom email role');

    res.status(200).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const deleteMission = async (req, res) => {
  try {
    const mission = await Mission.findByIdAndDelete(req.params.id);
    if (!mission) {
      return res.status(404).json({ message: 'Mission introuvable' });
    }
    res.status(200).json({ message: 'Mission supprimee' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

module.exports = {
  createMission,
  getMissions,
  getMissionById,
  getMesMissions,
  updateMission,
  deleteMission
};