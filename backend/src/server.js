import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import portfolioRoutes from './routes/portfolio.js';
import pool from './config/database.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Middleware para logging (útil para debugging)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check mejorado - ahora verifica la conexión a DB
app.get('/api/health', async (req, res) => {
  try {
    const dbCheck = await pool.query('SELECT NOW()');
    res.json({ 
      status: 'OK', 
      message: 'API funcionando correctamente',
      database: 'Conectado',
      timestamp: dbCheck.rows[0].now
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'ERROR',
      message: 'API funcionando pero DB desconectada',
      error: error.message
    });
  }
});

// Rutas del portfolio
app.use('/api/portfolio', portfolioRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo de errores mejorado
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Si es un error de validación
  if (err.type === 'validation') {
    return res.status(400).json({ 
      error: 'Datos inválidos',
      details: err.message 
    });
  }
  
  // Si es un error de base de datos
  if (err.code === '23505') { // Duplicate key
    return res.status(409).json({ 
      error: 'El registro ya existe' 
    });
  }
  
  // Error genérico
  res.status(500).json({ 
    error: 'Error interno del servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📡 Health check en http://localhost:${PORT}/api/health`);
  console.log(`🪙 Portfolio API en http://localhost:${PORT}/api/portfolio`);
});