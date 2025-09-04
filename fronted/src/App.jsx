import { useState, useEffect } from 'react';
import portfolioService from './services/api';
import CryptoForm from './components/CryptoForm';
import './App.css';

function App() {
  const [portfolio, setPortfolio] = useState([]);
  const [summary, setSummary] = useState({ totalItems: 0, totalInvested: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      const response = await portfolioService.getAll();
      setPortfolio(response.data);
      setSummary(response.summary);
      setError(null);
    } catch (err) {
      setError(err.message);
      showNotification('Error al cargar el portfolio', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAdd = async (cryptoData) => {
    try {
      await portfolioService.create(cryptoData);
      showNotification('Crypto agregada exitosamente');
      setShowForm(false);
      fetchPortfolio();
    } catch (error) {
      showNotification('Error al agregar crypto', 'error');
      throw error;
    }
  };

  const handleUpdate = async (cryptoData) => {
    try {
      await portfolioService.update(editingItem.id, cryptoData);
      showNotification('Crypto actualizada exitosamente');
      setEditingItem(null);
      fetchPortfolio();
    } catch (error) {
      showNotification('Error al actualizar crypto', 'error');
      throw error;
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`¿Estás seguro de eliminar ${name}?`)) {
      return;
    }

    try {
      await portfolioService.delete(id);
      showNotification('Crypto eliminada exitosamente');
      fetchPortfolio();
    } catch (error) {
      showNotification('Error al eliminar crypto', error);
    }
  };

  const formatNumber = (num) => {
    return parseFloat(num).toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 8
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Cargando portfolio...</p>
      </div>
    );
  }

  return (
    <div className="App">
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      <header className="app-header">
        <h1>🪙 Crypto Portfolio Tracker</h1>
        <p className="subtitle">Gestiona tu portafolio de criptomonedas</p>
      </header>

      <div className="container">
        {/* Botón para mostrar/ocultar formulario */}
        {!showForm && !editingItem && (
          <button 
            onClick={() => setShowForm(true)}
            className="btn-primary add-button"
          >
            ➕ Agregar Nueva Crypto
          </button>
        )}

        {/* Formulario de agregar */}
        {showForm && (
          <CryptoForm 
            onSubmit={handleAdd}
            onCancel={() => setShowForm(false)}
          />
        )}

        {/* Formulario de editar */}
        {editingItem && (
          <CryptoForm 
            initialData={editingItem}
            onSubmit={handleUpdate}
            onCancel={() => setEditingItem(null)}
          />
        )}

        {/* Tabla del portfolio */}
        <div className="portfolio-container">
          <div className="portfolio-header">
            <h2>Mi Portfolio</h2>
            <div className="summary-inline">
              <span>Total: {summary.totalItems} posiciones</span>
              <span className="separator">|</span>
              <span>Invertido: ${formatNumber(summary.totalInvested)}</span>
            </div>
          </div>

          {error && (
            <div className="error-container">
              <p>Error: {error}</p>
              <button onClick={fetchPortfolio}>Reintentar</button>
            </div>
          )}

          {portfolio.length === 0 ? (
            <div className="empty-state">
              <p>No tienes cryptos en tu portfolio</p>
              <p>¡Agrega tu primera crypto para empezar!</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Moneda</th>
                    <th>Símbolo</th>
                    <th>Cantidad</th>
                    <th>Precio Compra</th>
                    <th>Valor Invertido</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.map((item) => (
                    <tr key={item.id}>
                      <td className="coin-name">{item.coin}</td>
                      <td className="symbol">{item.symbol}</td>
                      <td>{formatNumber(item.amount)}</td>
                      <td>${formatNumber(item.purchase_price)}</td>
                      <td className="invested">
                        ${formatNumber(item.amount * item.purchase_price)}
                      </td>
                      <td className="actions">
                        <button 
                          onClick={() => setEditingItem(item)}
                          className="btn-edit"
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button 
                          onClick={() => handleDelete(item.id, item.coin)}
                          className="btn-delete"
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;