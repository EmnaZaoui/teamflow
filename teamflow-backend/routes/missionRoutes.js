const express = require('express');
const router = express.Router();
const {
  createMission,
  getMissions,
  getMissionById,
  getMesMissions,
  updateMission,
  deleteMission
} = require('../controllers/missionController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

router.post('/', restrictTo('manager', 'rh', 'admin'), createMission);
router.get('/', getMissions);
router.get('/mes-missions', getMesMissions);
router.get('/:id', getMissionById);
router.put('/:id', restrictTo('manager', 'rh', 'admin'), updateMission);
router.delete('/:id', restrictTo('rh', 'admin'), deleteMission);

module.exports = router;