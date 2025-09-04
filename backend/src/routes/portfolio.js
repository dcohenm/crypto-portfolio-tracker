import express from 'express';
import { query } from '../config/database.js';

const router = express.Router();

// ====== VALIDACIONES ======
const validateCrypto = (req, res, next) => {
  const { coin, symbol, amount, purchase_price } = req.body;
  
  const errors = [];
  
  if (!coin || coin.trim().length < 1) {
    errors.push('El nombre de la moneda es requerido');
  }
  
  if (!symbol || symbol.trim().length < 1) {
    errors.push('El símbolo es requerido');
  }
  
  if (!amount || amount <= 0) {
    errors.push('La cantidad debe ser mayor a 0');
  }
  
  if (!purchase_price || purchase_price <= 0) {
    errors.push('El precio de compra debe ser mayor a 0');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validación fallida',
      details: errors 
    });
  }
  
  // Limpiar y normalizar datos
  req.body.coin = coin.trim().toLowerCase();
  req.body.symbol = symbol.trim().toUpperCase();
  req.body.amount = parseFloat(amount);
  req.body.purchase_price = parseFloat(purchase_price);
  
  next();
};

// ====== CREATE - Agregar nueva crypto ======
router.post('/', validateCrypto, async (req, res) => {
  try {
    const { coin, symbol, amount, purchase_price } = req.body;
    
    const result = await query(
      `INSERT INTO portfolio (coin, symbol, amount, purchase_price) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [coin, symbol, amount, purchase_price]
    );
    
    res.status(201).json({
      message: 'Crypto agregada exitosamente',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al crear crypto:', error);
    res.status(500).json({ error: 'Error al agregar la crypto' });
  }
});

// ====== READ - Obtener todas las cryptos ======
router.get('/', async (req, res) => {
  try {
    const result = await query(
      'SELECT * FROM portfolio ORDER BY created_at DESC'
    );
    
    // Calcular valor total invertido
    const totalInvested = result.rows.reduce(
      (sum, item) => sum + (parseFloat(item.amount) * parseFloat(item.purchase_price)), 
      0
    );
    
    res.json({
      data: result.rows,
      summary: {
        totalItems: result.rows.length,
        totalInvested: totalInvested.toFixed(2)
      }
    });
  } catch (error) {
    console.error('Error al obtener portfolio:', error);
    res.status(500).json({ error: 'Error al obtener el portfolio' });
  }
});

// ====== READ - Obtener una crypto específica ======
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validar que el ID sea un número
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    
    const result = await query(
      'SELECT * FROM portfolio WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Crypto no encontrada' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener crypto:', error);
    res.status(500).json({ error: 'Error al obtener la crypto' });
  }
});

// ====== UPDATE - Actualizar crypto existente ======
router.put('/:id', validateCrypto, async (req, res) => {
  try {
    const { id } = req.params;
    const { coin, symbol, amount, purchase_price } = req.body;
    
    // Verificar que existe
    const checkResult = await query(
      'SELECT * FROM portfolio WHERE id = $1',
      [id]
    );
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Crypto no encontrada' });
    }
    
    // Actualizar
    const updateResult = await query(
      `UPDATE portfolio 
       SET coin = $1, symbol = $2, amount = $3, purchase_price = $4, 
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 
       RETURNING *`,
      [coin, symbol, amount, purchase_price, id]
    );
    
    res.json({
      message: 'Crypto actualizada exitosamente',
      data: updateResult.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar crypto:', error);
    res.status(500).json({ error: 'Error al actualizar la crypto' });
  }
});

// ====== UPDATE PARCIAL - Actualizar solo cantidad ======
router.patch('/:id/amount', async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'La cantidad debe ser mayor a 0' });
    }
    
    const result = await query(
      `UPDATE portfolio 
       SET amount = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 
       RETURNING *`,
      [amount, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Crypto no encontrada' });
    }
    
    res.json({
      message: 'Cantidad actualizada exitosamente',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar cantidad:', error);
    res.status(500).json({ error: 'Error al actualizar la cantidad' });
  }
});

// ====== DELETE - Eliminar crypto ======
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await query(
      'DELETE FROM portfolio WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Crypto no encontrada' });
    }
    
    res.json({
      message: 'Crypto eliminada exitosamente',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al eliminar crypto:', error);
    res.status(500).json({ error: 'Error al eliminar la crypto' });
  }
});

// ====== ESTADÍSTICAS - Endpoint bonus ======
router.get('/stats/summary', async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        COUNT(*) as total_positions,
        SUM(amount * purchase_price) as total_invested,
        AVG(purchase_price) as avg_purchase_price,
        MAX(purchase_price) as highest_purchase,
        MIN(purchase_price) as lowest_purchase
      FROM portfolio
    `);
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

export default router;