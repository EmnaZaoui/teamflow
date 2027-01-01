const express = require('express');
const router = express.Router();
const { parseConge, resumeConge, brouillonRapport } = require('../controllers/aiController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

router.post('/parse-conge', parseConge);
router.get('/resume-conge/:id', restrictTo('manager', 'rh', 'admin'), resumeConge);
router.post('/brouillon-rapport', brouillonRapport);

module.exports = router;