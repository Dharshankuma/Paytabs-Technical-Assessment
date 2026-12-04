import { processorApi } from './api';

export async function fetchAllTransactions() {
  const response = await processorApi.get('/api/admin/transactions');
  return response.data;
}
