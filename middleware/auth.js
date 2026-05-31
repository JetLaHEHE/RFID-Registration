module.exports = {
  requireAuth(req, res, next) {
    if (!req.session.user) {
      req.flash('error', 'Please log in first');
      return res.redirect('/auth/login');
    }
    next();
  },

  requireRole(...roles) {
    return (req, res, next) => {
      if (!req.session.user) {
        req.flash('error', 'Please log in first');
        return res.redirect('/auth/login');
      }
      if (!roles.includes(req.session.user.role)) {
        req.flash('error', 'You do not have permission to access that page');
        return res.redirect('/');
      }
      next();
    };
  },
};
