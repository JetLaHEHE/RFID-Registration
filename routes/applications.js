const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/track', applicationController.trackForm);
router.post('/track', applicationController.track);

router.get('/new', requireAuth, applicationController.showNewForm);
router.post('/', requireAuth, upload.fields([
  { name: 'dl', maxCount: 1 },
  { name: 'orcr', maxCount: 1 },
]), applicationController.create);

router.get('/mine', requireAuth, applicationController.myApplications);
router.get('/:id', requireAuth, applicationController.show);

module.exports = router;
