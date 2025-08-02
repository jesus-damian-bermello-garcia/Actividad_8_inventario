// middleware/auth.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Middleware para verificar el token JWT
const authenticateToken = (req, res, next) => {
    // Obtiene el token del encabezado de autorización
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Formato: Bearer TOKEN

    // Si no hay token, devuelve un error 401 (No autorizado)
    if (token == null) {
        return res.status(401).json({ message: 'No se proporcionó token de autenticación.' });
    }

    // Verifica el token usando la clave secreta
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        // Si el token no es válido, devuelve un error 403 (Prohibido)
        if (err) {
            return res.status(403).json({ message: 'Token de autenticación inválido.' });
        }
        // Si el token es válido, adjunta la información del usuario a la solicitud
        req.user = user;
        next(); // Pasa al siguiente middleware o controlador
    });
};

// Middleware para verificar el rol del usuario
const authorizeRole = (roles) => {
    return (req, res, next) => {
        // Verifica si el usuario está autenticado y tiene un rol
        if (!req.user || !req.user.rol) {
            return res.status(403).json({ message: 'Acceso denegado. Rol no definido.' });
        }
        // Verifica si el rol del usuario está incluido en los roles permitidos
        if (!roles.includes(req.user.rol)) {
            return res.status(403).json({ message: 'Acceso denegado. No tienes los permisos necesarios.' });
        }
        next(); // Pasa al siguiente middleware o controlador
    };
};

module.exports = {
    authenticateToken,
    authorizeRole,
};
