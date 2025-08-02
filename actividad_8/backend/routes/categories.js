// routes/categories.js
const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// Rutas para categorías
// Todas las rutas de categorías requieren autenticación
router.get('/', authenticateToken, categoryController.getAllCategories);
router.get('/:id', authenticateToken, categoryController.getCategoryById);

// Solo los administradores pueden crear, actualizar y eliminar categorías
router.post('/', authenticateToken, authorizeRole(['admin']), categoryController.createCategory);
router.put('/:id', authenticateToken, authorizeRole(['admin']), categoryController.updateCategory);
router.delete('/:id', authenticateToken, authorizeRole(['admin']), categoryController.deleteCategory);

module.exports = router;
