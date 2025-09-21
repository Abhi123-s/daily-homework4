const express = require('express');
const router = express.Router();
const { requireAuth, requireEventCoEmail } = require('../middleware/auth');

// Home page
router.get('/', (req, res) => {
  res.render('index', { 
    user: req.session.user 
    // Removed the non-existent 'title' variable that was causing the error
  });
});

// Secret page - protected route
router.get('/secret', requireAuth, requireEventCoEmail, (req, res) => {
  res.render('secret', { user: req.session.user });
});

module.exports = router;