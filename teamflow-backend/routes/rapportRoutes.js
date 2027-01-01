const express = require('express');
const router = express.Router();
const {
  createRapport,
  getRapportsByMission,
  getMesRapports,
  getRapportById
} = require('../controllers/rapportController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

router.post('/mission/:missionId', createRapport);
router.get('/mission/:missionId', restrictTo('manager', 'rh', 'admin'), getRapportsByMission);
router.get('/mes-rapports', getMesRapports);
router.get('/:id', getRapportById);

module.exports = router;