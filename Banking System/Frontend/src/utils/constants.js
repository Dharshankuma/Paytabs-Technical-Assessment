export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  CUSTOMER: 'CUSTOMER',
};

export const ROUTES = {
  LOGIN: '/login',
  ADMIN_ROOT: '/admin',
  ADMIN_OVERVIEW: '/admin/overview',
  ADMIN_TRANSACTIONS: '/admin/transactions',
  CUSTOMER_ROOT: '/customer',
  CUSTOMER_OVERVIEW: '/customer/overview',
  CUSTOMER_TRANSACTIONS: '/customer/transactions',
  CUSTOMER_TOPUP: '/customer/top-up',
};

export const TRANSACTION_STATUS = {
  SUCCESS: 'SUCCESS',
  DECLINED: 'DECLINED',
  PENDING: 'PENDING',
};

export const TRANSACTION_TYPES = {
  TOPUP: 'topup',
  WITHDRAW: 'withdraw',
};

export const API_CONFIG = {
  PROCESSOR_BASE_URL:
    import.meta.env.VITE_PROCESSOR_API_URL || 'http://localhost:8802',
};

export const AUTH_STORAGE_KEYS = {
  TOKEN: 'paytabs_access_token',
  USER: 'paytabs_auth_user',
};
