import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Container, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Box, Fade, Chip, CircularProgress, Card, CardContent, Grid
} from '@mui/material';
import { format } from 'date-fns';

// Icons
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import ReceiptIcon from '@mui/icons-material/Receipt';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';

// Bảng màu
const COLORS = {
  primary: '#4318FF', secondary: '#A3AED0', textDark: '#1B2559', background: '#F4F7FE',
  success: '#05CD99', successBg: 'rgba(5, 205, 153, 0.1)',
  warning: '#FFB547', warningBg: 'rgba(255, 181, 71, 0.1)',
  error: '#E03137', errorBg: 'rgba(224, 49, 55, 0.1)',
};

function PaymentManagement() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, deposit: 0, final: 0 });

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    setLoading(true);
    try {
      const response = await api.get('/payments');
      setPayments(response.data);
      calculateStats(response.data);
    } catch (err) {
      console.error("Lỗi tải dữ liệu thanh toán:", err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
      const total = data.reduce((sum, item) => sum + item.amount, 0);
      const deposit = data.filter(i => i.paymentType === 'Deposit').reduce((sum, item) => sum + item.amount, 0);
      const final = data.filter(i => i.paymentType === 'Final').reduce((sum, item) => sum + item.amount, 0);
      setStats({ total, deposit, final });
  };

  const formatDate = (d) => { try { return format(new Date(d), 'dd/MM/yyyy HH:mm'); } catch { return d; } };

  const getTypeConfig = (type) => {
      switch (type) {
          case 'Deposit': return { label: 'Đặt cọc', color: COLORS.warning, bg: COLORS.warningBg };
          case 'Final': return { label: 'Thanh toán cuối', color: COLORS.success, bg: COLORS.successBg };
          default: return { label: type, color: COLORS.secondary, bg: '#eee' };
      }
  };

  // Component thẻ thống kê nhỏ
  const StatBox = ({ title, value, icon, color }) => (
      <Card sx={{ borderRadius: '16px', height: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
          <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3 }}>
              <Box sx={{ p: 2, borderRadius: '50%', bgcolor: `${color}20`, color: color, mr: 2 }}>
                  {icon}
              </Box>
              <Box>
                  <Typography variant="body2" color="textSecondary">{title}</Typography>
                  <Typography variant="h5" fontWeight={700} color="textPrimary">{value.toLocaleString()} đ</Typography>
              </Box>
          </CardContent>
      </Card>
  );

  return (
    <Container maxWidth="xl" sx={{ mt: 5, mb: 8 }}>
      <Fade in={true} timeout={800}>
        <Box>
          {/* Header */}
          <Box sx={{ mb: 4 }}>
             <Typography variant="h4" sx={{ fontWeight: 800, color: COLORS.textDark }}>Quản lý thu chi</Typography>
             <Typography variant="body1" sx={{ color: COLORS.secondary, mt: 1 }}>Lịch sử giao dịch và doanh thu</Typography>
          </Box>

          {/* Thống kê nhanh */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} md={4}>
                  <StatBox title="Tổng doanh thu" value={stats.total} icon={<MonetizationOnIcon />} color={COLORS.primary} />
              </Grid>
              <Grid item xs={12} md={4}>
                  <StatBox title="Tiền đặt cọc" value={stats.deposit} icon={<ReceiptIcon />} color={COLORS.warning} />
              </Grid>
              <Grid item xs={12} md={4}>
                  <StatBox title="Thanh toán tất toán" value={stats.final} icon={<AccountBalanceWalletIcon />} color={COLORS.success} />
              </Grid>
          </Grid>

          {/* Bảng dữ liệu */}
          <Paper elevation={0} sx={{ width: '100%', overflow: 'hidden', borderRadius: '20px', border: `1px solid ${COLORS.borderColor}`, boxShadow: '0px 20px 50px rgba(0, 0, 0, 0.05)' }}>
            <TableContainer sx={{ maxHeight: 650 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    {['Mã HĐ', 'Khách hàng', 'Ngày thanh toán', 'Loại GD', 'Phương thức', 'Số tiền', 'Ghi chú'].map((head) => (
                      <TableCell key={head} sx={{ bgcolor: '#FAFCFE', color: COLORS.secondary, fontWeight: 700, borderBottom: `1px solid ${COLORS.borderColor}`, py: 2 }}>{head}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={7} align="center" sx={{ py: 5 }}><CircularProgress /></TableCell></TableRow>
                  ) : payments.length === 0 ? (
                    <TableRow><TableCell colSpan={7} align="center" sx={{ py: 8 }}><Typography color="textSecondary">Chưa có giao dịch nào</Typography></TableCell></TableRow>
                  ) : (
                    payments.map((payment) => {
                        const typeConf = getTypeConfig(payment.paymentType);
                        return (
                          <TableRow key={payment.paymentId} hover>
                            <TableCell sx={{ fontWeight: 600, color: COLORS.primary }}>{payment.contractNumber}</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>{payment.customerName}</TableCell>
                            <TableCell>{formatDate(payment.paymentDate)}</TableCell>
                            <TableCell>
                                <Chip label={typeConf.label} size="small" sx={{ bgcolor: typeConf.bg, color: typeConf.color, fontWeight: 700 }} />
                            </TableCell>
                            <TableCell>{payment.paymentMethod}</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: COLORS.textDark }}>{payment.amount.toLocaleString('vi-VN')} đ</TableCell>
                            <TableCell sx={{ color: COLORS.secondary, maxWidth: 200 }} noWrap>{payment.notes}</TableCell>
                          </TableRow>
                        );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>
      </Fade>
    </Container>
  );
}

export default PaymentManagement;