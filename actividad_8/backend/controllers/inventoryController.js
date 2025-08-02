// controllers/inventoryController.js
const db = require('../db');

// Registrar un nuevo movimiento de inventario (entrada o salida)
const recordInventoryMovement = async (req, res) => {
    const { id_producto, tipo_movimiento, cantidad, observaciones } = req.body;
    const id_usuario = req.user.id; // Obtenido del token JWT

    if (!['entrada', 'salida'].includes(tipo_movimiento)) {
        return res.status(400).json({ message: 'Tipo de movimiento inválido. Debe ser "entrada" o "salida".' });
    }

    if (cantidad <= 0) {
        return res.status(400).json({ message: 'La cantidad debe ser mayor que cero.' });
    }

    try {
        // Iniciar una transacción para asegurar la consistencia de los datos
        await db.query('BEGIN');

        // 1. Obtener el stock actual del producto
        const productResult = await db.query('SELECT stock FROM productos WHERE id = $1 FOR UPDATE', [id_producto]);
        const product = productResult.rows[0];

        if (!product) {
            await db.query('ROLLBACK'); // Deshacer la transacción si el producto no existe
            return res.status(404).json({ message: 'Producto no encontrado.' });
        }

        let newStock = product.stock;

        // 2. Actualizar el stock del producto
        if (tipo_movimiento === 'entrada') {
            newStock += cantidad;
        } else { // tipo_movimiento === 'salida'
            if (newStock < cantidad) {
                await db.query('ROLLBACK'); // Deshacer la transacción si no hay suficiente stock
                return res.status(400).json({ message: 'Stock insuficiente para realizar la salida.' });
            }
            newStock -= cantidad;
        }

        await db.query('UPDATE productos SET stock = $1, fecha_actualizacion = CURRENT_TIMESTAMP WHERE id = $2', [newStock, id_producto]);

        // 3. Registrar el movimiento en la tabla de movimientos_inventario
        const movementResult = await db.query(
            'INSERT INTO movimientos_inventario (id_producto, tipo_movimiento, cantidad, id_usuario, observaciones) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [id_producto, tipo_movimiento, cantidad, id_usuario, observaciones]
        );

        await db.query('COMMIT'); // Confirmar la transacción

        res.status(201).json({ message: 'Movimiento de inventario registrado exitosamente', movement: movementResult.rows[0], newStock: newStock });

    } catch (err) {
        await db.query('ROLLBACK'); // En caso de error, deshacer la transacción
        console.error('Error al registrar movimiento de inventario:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al registrar movimiento de inventario.' });
    }
};

// Obtener historial de movimientos de inventario
const getInventoryHistory = async (req, res) => {
    try {
        // Consulta para obtener el historial de movimientos, incluyendo nombres de producto y usuario
        const result = await db.query(`
            SELECT
                mi.*,
                p.nombre AS nombre_producto,
                u.nombre_usuario
            FROM
                movimientos_inventario mi
            JOIN
                productos p ON mi.id_producto = p.id
            LEFT JOIN
                usuarios u ON mi.id_usuario = u.id
            ORDER BY
                mi.fecha_movimiento DESC
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error al obtener historial de inventario:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al obtener historial de inventario.' });
    }
};

module.exports = {
    recordInventoryMovement,
    getInventoryHistory,
};