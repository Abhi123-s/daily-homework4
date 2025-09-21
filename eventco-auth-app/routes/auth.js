const express = require('express');
const router = express.Router();
const User = require('../models/user');

// Signup page
router.get('/signup', (req, res) => {
  res.render('signup', { errors: null, formData: {} });
});

// Signup processing
router.post('/signup', async (req, res) => {
  const { email, password, confirmPassword } = req.body;
  const errors = [];

  // Validation
  if (!email || !password || !confirmPassword) {
    errors.push('All fields are required');
  }

  if (password !== confirmPassword) {
    errors.push('Passwords do not match');
  }

  if (password && password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  if (errors.length > 0) {
    return res.render('signup', { 
      errors, 
      formData: { email } 
    });
  }

  try {
    // Check if user already exists
 const existingUser = await User.findOneWithFallback({ email });
    if (existingUser) {
      return res.render('signup', { 
        errors: ['Email already registered'], 
        formData: { email } 
      });
    }

    // Create new user
    const user = await User.saveWithFallback({ email, password });
    await user.save();

    // Auto-login after signup
    req.session.user = { email: user.email };
    res.redirect('/');
  } catch (error) {
    console.error('Signup error:', error);
    res.render('signup', { 
      errors: ['An error occurred during signup'], 
      formData: { email } 
    });
  }
});

// Login page
router.get('/login', (req, res) => {
  res.render('login', { error: null, formData: {} });
});

// Login processing
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find user by email
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.render('login', { 
        error: 'Invalid email or password', 
        formData: { email } 
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.render('login', { 
        error: 'Invalid email or password', 
        formData: { email } 
      });
    }

    // Create session
    req.session.user = { email: user.email };
    res.redirect('/');
  } catch (error) {
    console.error('Login error:', error);
    res.render('login', { 
      error: 'An error occurred during login', 
      formData: { email } 
    });
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/auth/login');
  });
});

module.exports = router;