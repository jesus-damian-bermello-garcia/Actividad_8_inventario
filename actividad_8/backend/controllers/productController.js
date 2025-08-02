// controllers/productController.js
const db = require('../db');

// Obtener todos los productos
const getAllProducts = async (req, res) => {
    try {
        // Consulta para obtener todos los productos, incluyendo el nombre de la categoría
        const result = await db.query(`
            SELECT p.*, c.nombre AS nombre_categoria
            FROM productos p
            LEFT JOIN categorias c ON p.id_categoria = c.id
            ORDER BY p.nombre ASC
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error al obtener productos:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al obtener productos.' });
    }
};

// Obtener un producto por ID
const getProductById = async (req, res) => {
    const { id } = req.params;
    try {
        // Consulta para obtener un producto por su ID, incluyendo el nombre de la categoría
        const result = await db.query(`
            SELECT p.*, c.nombre AS nombre_categoria
            FROM productos p
            LEFT JOIN categorias c ON p.id_categoria = c.id
            WHERE p.id = $1
        `, [id]);
        const product = result.rows[0];
        // Si el producto no se encuentra, devuelve un error 404
        if (!product) {
            return res.status(404).json({ message: 'Producto no encontrado.' });
        }
        res.status(200).json(product);
    } catch (err) {
        console.error('Error al obtener producto por ID:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al obtener producto.' });
    }
};

// Crear un nuevo producto
const createProduct = async (req, res) => {
    const { nombre, descripcion, sku, precio, stock, id_categoria } = req.body;
    try {
        // Inserta el nuevo producto en la base de datos
        const result = await db.query(
            'INSERT INTO productos (nombre, descripcion, sku, precio, stock, id_categoria) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [nombre, descripcion, sku, precio, stock, id_categoria]
        );
        res.status(201).json({ message: 'Producto creado exitosamente', product: result.rows[0] });
    } catch (err) {
        // Manejo de errores, por ejemplo, si el SKU ya existe
        if (err.code === '23505') { // Código de error para violación de unicidad
            return res.status(400).json({ message: 'El SKU ya está registrado.' });
        }
        console.error('Error al crear producto:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al crear producto.' });
    }
};

// Actualizar un producto existente
const updateProduct = async (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion, sku, precio, stock, id_categoria } = req.body;
    try {
        // Actualiza el producto en la base de datos
        const result = await db.query(
            'UPDATE productos SET nombre = $1, descripcion = $2, sku = $3, precio = $4, stock = $5, id_categoria = $6, fecha_actualizacion = CURRENT_TIMESTAMP WHERE id = $7 RETURNING *',
            [nombre, descripcion, sku, precio, stock, id_categoria, id]
        );
        const updatedProduct = result.rows[0];
        // Si el producto no se encuentra, devuelve un error 404
        if (!updatedProduct) {
            return res.status(404).json({ message: 'Producto no encontrado para actualizar.' });
        }
        res.status(200).json({ message: 'Producto actualizado exitosamente', product: updatedProduct });
    } catch (err) {
        // Manejo de errores, por ejemplo, si el SKU ya existe
        if (err.code === '23505') {
            return res.status(400).json({ message: 'El SKU ya está registrado para otro producto.' });
        }
        console.error('Error al actualizar producto:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al actualizar producto.' });
    }
};

// Eliminar un producto
const deleteProduct = async (req, res) => {
    const { id } = req.params;
    try {
        // Elimina el producto de la base de datos
        const result = await db.query('DELETE FROM productos WHERE id = $1 RETURNING *', [id]);
        const deletedProduct = result.rows[0];
        // Si el producto no se encuentra, devuelve un error 404
        if (!deletedProduct) {
            return res.status(404).json({ message: 'Producto no encontrado para eliminar.' });
        }
        res.status(200).json({ message: 'Producto eliminado exitosamente', product: deletedProduct });
    } catch (err) {
        console.error('Error al eliminar producto:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al eliminar producto.' });
    }
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
};