const express = require('express');
const router = express.Router();
const {
  createConge,
  getMesConges,
  getAllConges,
  validerManager,
  validerRH,
  annulerConge,
  getCongeById
} = require('../controllers/congeController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

router.post('/', createConge);
router.get('/mes-conges', getMesConges);
router.get('/', restrictTo('admin', 'rh', 'manager'), getAllConges);
router.get('/:id', getCongeById);
router.put('/:id/valider-manager', restrictTo('manager', 'admin'), validerManager);
router.put('/:id/valider-rh', restrictTo('rh', 'admin'), validerRH);
router.put('/:id/annuler', annulerConge);

module.exports = router;