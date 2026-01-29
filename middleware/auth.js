// Middleware pour vérifier si l'utilisateur est authentifié
function requireAuth(req, res, next) {
  console.log('🔐 requireAuth - Session:', req.session ? 'existe' : 'n\'existe pas');
  console.log('🔐 requireAuth - isAuthenticated:', req.session?.isAuthenticated);
  
  if (req.session && req.session.isAuthenticated) {
    console.log('✅ requireAuth - Accès autorisé');
    return next();
  }
  
  console.log('❌ requireAuth - Redirection vers login');
  res.redirect('/admin/login');
}

// Middleware pour rediriger si déjà authentifié
function redirectIfAuth(req, res, next) {
  if (req.session && req.session.isAuthenticated) {
    return res.redirect('/admin/dashboard');
  }
  next();
}

module.exports = {
  requireAuth,
  redirectIfAuth
};
