// routes/inventory.js
const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// Rutas para movimientos de inventario
// Todas las rutas de movimientos de inventario requieren autenticación
router.post('/', authenticateToken, authorizeRole(['admin', 'usuario']), inventoryController.recordInventoryMovement);
router.get('/history', authenticateToken, inventoryController.getInventoryHistory);

module.exports = router;