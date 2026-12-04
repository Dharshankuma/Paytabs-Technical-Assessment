import { processorApi } from './api';

export async function fetchCustomerBalance() {
  const response = await processorApi.get('/api/customer/balance');
  return response.data;
}

export async function fetchCustomerTransactions() {
  const response = await processorApi.get('/api/customer/transactions');
  return response.data;
}

export async function submitCustomerTopUp({ amount }) {
  const response = await processorApi.post('/api/customer/topup', {
    amount: Number(amount),
  });
  return response.data;
}
