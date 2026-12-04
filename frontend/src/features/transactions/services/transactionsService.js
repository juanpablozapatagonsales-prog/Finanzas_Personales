
const API_URL = 'http://localhost:4000/api/transactions';

const getHeaders = () => {
  const token = localStorage.getItem('token');

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };
};

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Error en la solicitud');
  }

  return data;
};

// LISTAR
export const getTransactions = () =>
  request(API_URL);

// CREAR
export const createTransaction = (transaction) =>
  request(API_URL, {
    method: 'POST',
    body: JSON.stringify(transaction)
  });

// ACTUALIZAR
export const updateTransaction = (id, transaction) =>
  request(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(transaction)
  });

// ELIMINAR
export const deleteTransaction = (id) =>
  request(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
