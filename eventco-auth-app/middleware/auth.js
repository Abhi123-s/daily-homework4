// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  }
  res.redirect('/auth/login');
};

// Middleware to check if user has @eventco.com email
const requireEventCoEmail = (req, res, next) => {
  if (req.session && req.session.user) {
    const email = req.session.user.email;
    if (email.endsWith('@eventco.com')) {
      return next();
    }
  }
  res.status(403).render('error', { 
    message: 'Access denied. Only @eventco.com emails are allowed.' 
  });
};

module.exports = { requireAuth, requireEventCoEmail };