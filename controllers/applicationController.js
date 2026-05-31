const Application = require('../models/application');
const Vehicle = require('../models/vehicle');
const Document = require('../models/document');
const User = require('../models/user');
const { generateReferenceNo } = require('../utils/helpers');

module.exports = {
  showNewForm(req, res) {
    res.render('applications/new', { title: 'New Application' });
  },

  async create(req, res) {
    try {
      const { plateNo, make, model, year, color } = req.body;

      if (!plateNo || !make || !model || !year) {
        req.flash('error', 'Please fill in all vehicle fields');
        return res.redirect('/applications/new');
      }

      if (!req.files || !req.files.dl || !req.files.orcr) {
        req.flash('error', 'Please upload both Driver\'s License and OR/CR');
        return res.redirect('/applications/new');
      }

      const vehicle = await Vehicle.create({
        userId: req.session.user.id,
        plateNo,
        make,
        model,
        year: parseInt(year),
        color,
      });

      const referenceNo = generateReferenceNo();
      const application = await Application.create({
        userId: req.session.user.id,
        vehicleId: vehicle.id,
        referenceNo,
      });

      await Document.create({
        applicationId: application.id,
        type: 'dl',
        filePath: req.files.dl[0].filename,
        originalName: req.files.dl[0].originalname,
      });

      await Document.create({
        applicationId: application.id,
        type: 'orcr',
        filePath: req.files.orcr[0].filename,
        originalName: req.files.orcr[0].originalname,
      });

      req.flash('success', `Application submitted! Your reference number is ${referenceNo}`);
      res.redirect(`/applications/${application.id}`);
    } catch (err) {
      console.error('Create application error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/applications/new');
    }
  },

  async show(req, res) {
    try {
      const application = await Application.findById(req.params.id);
      if (!application) {
        req.flash('error', 'Application not found');
        return res.redirect('/');
      }

      if (application.user_id !== req.session.user.id && req.session.user.role === 'applicant') {
        req.flash('error', 'You can only view your own applications');
        return res.redirect('/');
      }

      const documents = await Document.findByApplicationId(application.id);
      res.render('applications/show', { title: 'Application', application, documents });
    } catch (err) {
      console.error('Show application error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/');
    }
  },

  async trackForm(req, res) {
    res.render('applications/track', { title: 'Track Application', application: null });
  },

  async track(req, res) {
    try {
      const { referenceNo } = req.body;
      if (!referenceNo) {
        req.flash('error', 'Please enter a reference number');
        return res.redirect('/applications/track');
      }
      const application = await Application.findByReferenceNo(referenceNo.toUpperCase());
      if (!application) {
        req.flash('error', 'No application found with that reference number');
        return res.redirect('/applications/track');
      }
      res.render('applications/track', { title: 'Track Application', application });
    } catch (err) {
      console.error('Track error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/applications/track');
    }
  },

  async myApplications(req, res) {
    try {
      const applications = await Application.findByUserId(req.session.user.id);
      res.render('applications/my', { title: 'My Applications', applications });
    } catch (err) {
      console.error('My applications error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/');
    }
  },
};
