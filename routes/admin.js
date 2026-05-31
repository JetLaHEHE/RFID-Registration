const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.get('/dashboard', requireAuth, requireRole('admin', 'assessor', 'cashier'), adminController.dashboard);

router.get('/applications', requireAuth, requireRole('admin', 'assessor'), adminController.listApplications);
router.get('/applications/:id', requireAuth, requireRole('admin', 'assessor'), adminController.showApplication);
router.post('/applications/:id/approve', requireAuth, requireRole('admin', 'assessor'), adminController.approve);
router.post('/applications/:id/reject', requireAuth, requireRole('admin', 'assessor'), adminController.reject);

router.get('/rfid', requireAuth, requireRole('admin'), adminController.rfidInventory);
router.post('/rfid', requireAuth, requireRole('admin'), adminController.addRfid);

router.get('/payments', requireAuth, requireRole('admin', 'cashier'), adminController.paymentsList);
router.post('/payments/:id/verify', requireAuth, requireRole('admin', 'cashier'), adminController.verifyPayment);

module.exports = router;
