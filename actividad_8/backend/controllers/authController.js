// controllers/authController.js
const db = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Función para registrar un nuevo usuario
const register = async (req, res) => {
    const { nombre_usuario, email, contrasena } = req.body;

    try {
        // Genera un hash de la contraseña con un salt de 10 rondas
        const contrasena_hash = await bcrypt.hash(contrasena, 10);

        // Inserta el nuevo usuario en la base de datos
        const result = await db.query(
            'INSERT INTO usuarios (nombre_usuario, email, contrasena_hash) VALUES ($1, $2, $3) RETURNING id, nombre_usuario, email, rol',
            [nombre_usuario, email, contrasena_hash]
        );
        // Devuelve el nuevo usuario registrado (sin la contraseña)
        res.status(201).json({ message: 'Usuario registrado exitosamente', user: result.rows[0] });
    } catch (err) {
        // Manejo de errores, por ejemplo, si el nombre de usuario o email ya existen
        if (err.code === '23505') { // Código de error para violación de unicidad
            return res.status(400).json({ message: 'El nombre de usuario o el email ya están registrados.' });
        }
        console.error('Error al registrar usuario:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al registrar usuario.' });
    }
};

// Función para iniciar sesión
const login = async (req, res) => {
    const { email, contrasena } = req.body;

    try {
        // Busca el usuario por email
        const result = await db.query('SELECT * FROM usuarios WHERE email = $1', [email]);
        const user = result.rows[0];

        // Si el usuario no existe
        if (!user) {
            return res.status(400).json({ message: 'Credenciales inválidas.' });
        }

        // Compara la contraseña proporcionada con el hash almacenado
        const isMatch = await bcrypt.compare(contrasena, user.contrasena_hash);

        // Si las contraseñas no coinciden
        if (!isMatch) {
            return res.status(400).json({ message: 'Credenciales inválidas.' });
        }

        // Genera un token JWT con la información del usuario (id, nombre de usuario, rol)
        const token = jwt.sign(
            { id: user.id, nombre_usuario: user.nombre_usuario, rol: user.rol },
            process.env.JWT_SECRET,
            { expiresIn: '1h' } // El token expira en 1 hora
        );

        // Devuelve el token y la información básica del usuario
        res.status(200).json({ message: 'Inicio de sesión exitoso', token, user: { id: user.id, nombre_usuario: user.nombre_usuario, email: user.email, rol: user.rol } });
    } catch (err) {
        console.error('Error al iniciar sesión:', err.message);
        res.status(500).json({ message: 'Error interno del servidor al iniciar sesión.' });
    }
};

module.exports = {
    register,
    login,
};