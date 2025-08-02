// controllers/categoryController.js
const db = require('../db');

// Obtener todas las categorías
const getAllCategories = async (req, res) => {
    try {
        // Consulta para obtener todas las categorías
        const result = await db.query('SELECT * FROM categorias ORDER BY nombre ASC');
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error al obtener categorías:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al obtener categorías.' });
    }
};

// Obtener una categoría por ID
const getCategoryById = async (req, res) => {
    const { id } = req.params;
    try {
        // Consulta para obtener una categoría por su ID
        const result = await db.query('SELECT * FROM categorias WHERE id = $1', [id]);
        const category = result.rows[0];
        // Si la categoría no se encuentra, devuelve un error 404
        if (!category) {
            return res.status(404).json({ message: 'Categoría no encontrada.' });
        }
        res.status(200).json(category);
    } catch (err) {
        console.error('Error al obtener categoría por ID:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al obtener categoría.' });
    }
};

// Crear una nueva categoría
const createCategory = async (req, res) => {
    const { nombre, descripcion } = req.body;
    try {
        // Inserta la nueva categoría en la base de datos
        const result = await db.query(
            'INSERT INTO categorias (nombre, descripcion) VALUES ($1, $2) RETURNING *',
            [nombre, descripcion]
        );
        res.status(201).json({ message: 'Categoría creada exitosamente', category: result.rows[0] });
    } catch (err) {
        // Manejo de errores, por ejemplo, si el nombre de la categoría ya existe
        if (err.code === '23505') { // Código de error para violación de unicidad
            return res.status(400).json({ message: 'El nombre de la categoría ya existe.' });
        }
        console.error('Error al crear categoría:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al crear categoría.' });
    }
};

// Actualizar una categoría existente
const updateCategory = async (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;
    try {
        // Actualiza la categoría en la base de datos
        const result = await db.query(
            'UPDATE categorias SET nombre = $1, descripcion = $2, fecha_actualizacion = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
            [nombre, descripcion, id]
        );
        const updatedCategory = result.rows[0];
        // Si la categoría no se encuentra, devuelve un error 404
        if (!updatedCategory) {
            return res.status(404).json({ message: 'Categoría no encontrada para actualizar.' });
        }
        res.status(200).json({ message: 'Categoría actualizada exitosamente', category: updatedCategory });
    } catch (err) {
        // Manejo de errores, por ejemplo, si el nombre de la categoría ya existe
        if (err.code === '23505') {
            return res.status(400).json({ message: 'El nombre de la categoría ya existe para otra categoría.' });
        }
        console.error('Error al actualizar categoría:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al actualizar categoría.' });
    }
};

// Eliminar una categoría
const deleteCategory = async (req, res) => {
    const { id } = req.params;
    try {
        // Elimina la categoría de la base de datos
        const result = await db.query('DELETE FROM categorias WHERE id = $1 RETURNING *', [id]);
        const deletedCategory = result.rows[0];
        // Si la categoría no se encuentra, devuelve un error 404
        if (!deletedCategory) {
            return res.status(404).json({ message: 'Categoría no encontrada para eliminar.' });
        }
        res.status(200).json({ message: 'Categoría eliminada exitosamente', category: deletedCategory });
    } catch (err) {
        // Manejo de errores si la categoría está siendo referenciada por productos
        if (err.code === '23503') { // Código de error para violación de clave foránea
            return res.status(400).json({ message: 'No se puede eliminar la categoría porque hay productos asociados a ella.' });
        }
        console.error('Error al eliminar categoría:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al eliminar categoría.' });
    }
};

module.exports = {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
};