// routes/products.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// Rutas para productos
// Todas las rutas de productos requieren autenticación
router.get('/', authenticateToken, productController.getAllProducts);
router.get('/:id', authenticateToken, productController.getProductById);

// Solo los administradores pueden crear, actualizar y eliminar productos
router.post('/', authenticateToken, authorizeRole(['admin']), productController.createProduct);
router.put('/:id', authenticateToken, authorizeRole(['admin']), productController.updateProduct);
router.delete('/:id', authenticateToken, authorizeRole(['admin']), productController.deleteProduct);

module.exports = router;