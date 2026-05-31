const Application = require('../models/application');
const Document = require('../models/document');
const User = require('../models/user');
const Rfid = require('../models/rfid');
const Payment = require('../models/payment');
const paymentService = require('../services/paymentService');
const rfidService = require('../services/rfidService');
const notificationService = require('../services/notificationService');

module.exports = {
  async dashboard(req, res) {
    try {
      const statusCounts = await Application.countByStatus();
      const rfidCounts = await Rfid.countByStatus();
      const recentApps = await Application.findAll({});
      recentApps.splice(5);

      res.render('admin/dashboard', {
        title: 'Admin Dashboard',
        statusCounts,
        rfidCounts,
        recentApps,
      });
    } catch (err) {
      console.error('Dashboard error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/');
    }
  },

  async listApplications(req, res) {
    try {
      const filters = {};
      if (req.query.status) filters.status = req.query.status;
      const applications = await Application.findAll(filters);
      res.render('admin/applications', { title: 'Applications', applications, currentStatus: req.query.status || '' });
    } catch (err) {
      console.error('List applications error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/admin/dashboard');
    }
  },

  async showApplication(req, res) {
    try {
      const application = await Application.findById(req.params.id);
      if (!application) {
        req.flash('error', 'Application not found');
        return res.redirect('/admin/applications');
      }
      const documents = await Document.findByApplicationId(application.id);
      const payments = await Payment.findByApplicationId(application.id);
      res.render('admin/application-detail', {
        title: 'Application Detail',
        application,
        documents,
        payments,
      });
    } catch (err) {
      console.error('Show application error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/admin/applications');
    }
  },

  async approve(req, res) {
    try {
      const { id } = req.params;
      const { notes } = req.body;
      const app = await Application.updateStatus(id, 'payment_pending', req.session.user.id, notes || '');

      const user = await User.findById(app.user_id);
      await notificationService.sendStatusUpdate(user, app);

      req.flash('success', 'Application approved. Payment pending.');
      res.redirect(`/admin/applications/${id}`);
    } catch (err) {
      console.error('Approve error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/admin/applications');
    }
  },

  async reject(req, res) {
    try {
      const { id } = req.params;
      const { notes } = req.body;
      if (!notes) {
        req.flash('error', 'Please provide a reason for rejection');
        return res.redirect(`/admin/applications/${id}`);
      }
      const app = await Application.updateStatus(id, 'rejected', req.session.user.id, notes);

      const user = await User.findById(app.user_id);
      await notificationService.sendStatusUpdate(user, app);

      req.flash('success', 'Application rejected');
      res.redirect(`/admin/applications/${id}`);
    } catch (err) {
      console.error('Reject error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/admin/applications');
    }
  },

  async rfidInventory(req, res) {
    try {
      const stickers = await Rfid.findAll();
      res.render('admin/rfid', { title: 'RFID Inventory', stickers });
    } catch (err) {
      console.error('RFID inventory error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/admin/dashboard');
    }
  },

  async addRfid(req, res) {
    try {
      const { serialNumber } = req.body;
      if (!serialNumber) {
        req.flash('error', 'Serial number is required');
        return res.redirect('/admin/rfid');
      }
      await Rfid.create(serialNumber.trim().toUpperCase());
      req.flash('success', 'RFID sticker added');
      res.redirect('/admin/rfid');
    } catch (err) {
      console.error('Add RFID error:', err);
      req.flash('error', 'Serial number may already exist');
      res.redirect('/admin/rfid');
    }
  },

  async paymentsList(req, res) {
    try {
      const payments = await Payment.findPending();
      res.render('admin/payments', { title: 'Payment Verification', payments });
    } catch (err) {
      console.error('Payments list error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/admin/dashboard');
    }
  },

  async verifyPayment(req, res) {
    try {
      const { id } = req.params;
      const payment = await paymentService.verifyPayment(parseInt(id), req.session.user.id);

      const app = await Application.findById(payment.application_id);
      const user = await User.findById(app.user_id);
      await notificationService.sendPaymentConfirmation(user, payment);

      const sticker = await rfidService.assignToApplication(payment.application_id);
      await notificationService.sendRfidAssigned(user, sticker.serial_number);

      await Application.updateStatus(payment.application_id, 'completed', req.session.user.id, 'RFID assigned');

      req.flash('success', `Payment verified. RFID ${sticker.serial_number} assigned.`);
      res.redirect('/admin/payments');
    } catch (err) {
      console.error('Verify payment error:', err.message);
      req.flash('error', err.message);
      res.redirect('/admin/payments');
    }
  },
};
