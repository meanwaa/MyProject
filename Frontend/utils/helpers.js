import { format, parseISO } from 'date-fns';

export const formatCurrency = (amount, currency = 'VND') => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

export const formatDate = (dateString, formatStr = 'dd/MM/yyyy') => {
  try {
    const date = typeof dateString === 'string' ? parseISO(dateString) : dateString;
    return format(date, formatStr);
  } catch (error) {
    return dateString;
  }
};

export const formatDateTime = (dateString) => {
  return formatDate(dateString, 'dd/MM/yyyy HH:mm');
};

export const calculateDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export const getStatusColor = (status) => {
  const statusColors = {
    'Pending': 'warning',
    'Confirmed': 'success',
    'Active': 'success',
    'Completed': 'info',
    'Cancelled': 'error',
    'Waiting': 'info',
    'Available': 'success',
    'Rented': 'warning',
    'Maintenance': 'error'
  };
  return statusColors[status] || 'default';
};

export const getStatusText = (status) => {
  const statusTexts = {
    'Pending': 'Chờ xử lý',
    'Confirmed': 'Đã xác nhận',
    'Active': 'Đang hoạt động',
    'Completed': 'Hoàn thành',
    'Cancelled': 'Đã hủy',
    'Waiting': 'Chờ xe',
    'Available': 'Sẵn sàng',
    'Rented': 'Đang cho thuê',
    'Maintenance': 'Bảo trì'
  };
  return statusTexts[status] || status;
};