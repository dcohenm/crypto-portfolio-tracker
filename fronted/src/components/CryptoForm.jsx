import { useState } from 'react';
import './CryptoForm.css';

function CryptoForm({ onSubmit, initialData = null, onCancel }) {
  const [formData, setFormData] = useState({
    coin: initialData?.coin || '',
    symbol: initialData?.symbol || '',
    amount: initialData?.amount || '',
    purchase_price: initialData?.purchase_price || ''
  });
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    
    if (!formData.coin.trim()) {
      newErrors.coin = 'El nombre es requerido';
    }
    
    if (!formData.symbol.trim()) {
      newErrors.symbol = 'El símbolo es requerido';
    } else if (formData.symbol.length > 10) {
      newErrors.symbol = 'El símbolo no puede tener más de 10 caracteres';
    }
    
    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = 'La cantidad debe ser mayor a 0';
    }
    
    if (!formData.purchase_price || formData.purchase_price <= 0) {
      newErrors.purchase_price = 'El precio debe ser mayor a 0';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }
    
    setLoading(true);
    try {
      await onSubmit(formData);
      // Limpiar formulario si es nuevo
      if (!initialData) {
        setFormData({
          coin: '',
          symbol: '',
          amount: '',
          purchase_price: ''
        });
      }
    } catch (error) {
      console.error('Error al enviar formulario:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Limpiar error del campo cuando el usuario empieza a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="crypto-form">
      <h3>{initialData ? 'Editar Crypto' : 'Agregar Nueva Crypto'}</h3>
      
      <div className="form-group">
        <label htmlFor="coin">Nombre de la Moneda</label>
        <input
          type="text"
          id="coin"
          name="coin"
          value={formData.coin}
          onChange={handleChange}
          placeholder="Ej: bitcoin"
          className={errors.coin ? 'error' : ''}
          disabled={loading}
        />
        {errors.coin && <span className="error-message">{errors.coin}</span>}
      </div>
      
      <div className="form-group">
        <label htmlFor="symbol">Símbolo</label>
        <input
          type="text"
          id="symbol"
          name="symbol"
          value={formData.symbol}
          onChange={handleChange}
          placeholder="Ej: BTC"
          className={errors.symbol ? 'error' : ''}
          disabled={loading}
        />
        {errors.symbol && <span className="error-message">{errors.symbol}</span>}
      </div>
      
      <div className="form-group">
        <label htmlFor="amount">Cantidad</label>
        <input
          type="number"
          id="amount"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
          placeholder="Ej: 0.5"
          step="0.00000001"
          className={errors.amount ? 'error' : ''}
          disabled={loading}
        />
        {errors.amount && <span className="error-message">{errors.amount}</span>}
      </div>
      
      <div className="form-group">
        <label htmlFor="purchase_price">Precio de Compra (USD)</label>
        <input
          type="number"
          id="purchase_price"
          name="purchase_price"
          value={formData.purchase_price}
          onChange={handleChange}
          placeholder="Ej: 30000"
          step="0.01"
          className={errors.purchase_price ? 'error' : ''}
          disabled={loading}
        />
        {errors.purchase_price && <span className="error-message">{errors.purchase_price}</span>}
      </div>
      
      <div className="form-actions">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Guardando...' : (initialData ? 'Actualizar' : 'Agregar')}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={loading} className="btn-secondary">
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

export default CryptoForm;