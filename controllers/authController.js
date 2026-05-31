const bcrypt = require('bcryptjs');
const User = require('../models/user');

module.exports = {
  showLogin(req, res) {
    res.render('auth/login', { title: 'Login' });
  },

  showRegister(req, res) {
    res.render('auth/register', { title: 'Register' });
  },

  async register(req, res) {
    try {
      const { name, email, phone, password, confirmPassword } = req.body;

      if (!name || !email || !password) {
        req.flash('error', 'Name, email, and password are required');
        return res.redirect('/auth/register');
      }

      if (password !== confirmPassword) {
        req.flash('error', 'Passwords do not match');
        return res.redirect('/auth/register');
      }

      const existing = await User.findByEmail(email);
      if (existing) {
        req.flash('error', 'Email already registered');
        return res.redirect('/auth/register');
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({ name, email, phone, passwordHash });

      req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
      req.flash('success', 'Registration successful!');
      res.redirect('/');
    } catch (err) {
      console.error('Register error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/auth/register');
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        req.flash('error', 'Email and password are required');
        return res.redirect('/auth/login');
      }

      const user = await User.findByEmail(email);
      if (!user) {
        req.flash('error', 'Invalid email or password');
        return res.redirect('/auth/login');
      }

      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        req.flash('error', 'Invalid email or password');
        return res.redirect('/auth/login');
      }

      req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
      req.flash('success', 'Welcome back!');

      if (user.role === 'admin' || user.role === 'assessor' || user.role === 'cashier') {
        return res.redirect('/admin/dashboard');
      }
      res.redirect('/');
    } catch (err) {
      console.error('Login error:', err);
      req.flash('error', 'Something went wrong');
      res.redirect('/auth/login');
    }
  },

  logout(req, res) {
    req.session.destroy(() => {
      res.redirect('/');
    });
  },
};
