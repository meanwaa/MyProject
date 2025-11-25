import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Container,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Fade,
  IconButton,
  Grid,
  Divider,
  Avatar
} from '@mui/material';
import { format } from 'date-fns';

// Icons
import DescriptionIcon from '@mui/icons-material/Description';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import GavelIcon from '@mui/icons-material/Gavel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HistoryEduIcon from '@mui/icons-material/HistoryEdu';
import PaymentIcon from '@mui/icons-material/Payment';


// Bảng màu Soft UI
const COLORS = {
  primary: '#4318FF',
  secondary: '#A3AED0',
  textDark: '#1B2559',
  background: '#F4F7FE',
  success: '#05CD99',
  successBg: 'rgba(5, 205, 153, 0.1)',
  info: '#3399FF',
  infoBg: 'rgba(51, 153, 255, 0.1)',
  error: '#E03137',
  errorBg: 'rgba(224, 49, 55, 0.1)',
  warning: '#FFB547',
  default: '#A3AED0',
};

function MyContracts() {
  const [contracts, setContracts] = useState([]);
  const [selectedContract, setSelectedContract] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    loadContracts();
  }, []);

  const loadContracts = async () => {
    try {
      const response = await api.get('/Customers/my-contracts');
      setContracts(response.data);
    } catch (err) {
      console.error('Lỗi tải danh sách hợp đồng:', err);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Completed': return 'info';
      case 'Cancelled': return 'error';
      case 'Pending': return 'warning'; 
      default: return 'default';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'Active': return 'Đang thuê';
      case 'Completed': return 'Hoàn thành';
      case 'Cancelled': return 'Đã hủy';
      case 'Pending': return 'Chờ thanh toán';
      default: return status;
    }
  };

  const handleViewDetails = async (contractId) => {
    try {
      const response = await api.get(`/rentalcontracts/${contractId}`);
      setSelectedContract(response.data);
      setOpenDialog(true);
    } catch (err) {
      alert('Lỗi tải chi tiết hợp đồng');
    }
  };

  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy');
    } catch {
      return dateString;
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Active': return { color: COLORS.success, bg: COLORS.successBg, icon: <CheckCircleIcon fontSize="small"/> };
      case 'Completed': return { color: COLORS.info, bg: COLORS.infoBg, icon: <GavelIcon fontSize="small"/> };
      case 'Cancelled': return { color: COLORS.error, bg: COLORS.errorBg, icon: <CancelIcon fontSize="small"/> };
      case 'Pending': return { color: COLORS.warning, bg: 'rgba(255, 181, 71, 0.1)', icon: <PaymentIcon fontSize="small"/> }; // ✅ THÊM PENDING
      default: return { color: COLORS.secondary, bg: '#F4F7FE', icon: <DescriptionIcon fontSize="small"/> };
    }
  };
 return (
    <Container maxWidth="lg" sx={{ mt: 5, mb: 8 }}>
      <Fade in={true} timeout={800}>
        <Box>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 800, color: COLORS.textDark }}>
                    Hợp đồng thuê xe
                </Typography>
                <Typography variant="body1" sx={{ color: COLORS.secondary, mt: 1 }}>
                    Danh sách các hợp đồng đã ký kết và trạng thái thanh toán
                </Typography>
            </Box>

            <Paper 
                elevation={0} 
                sx={{ 
                    width: '100%', 
                    overflow: 'hidden', 
                    borderRadius: '20px',
                    boxShadow: '0px 20px 50px rgba(0, 0, 0, 0.05)',
                    border: '1px solid rgba(0,0,0,0.02)'
                }}
            >
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                {['Số hợp đồng', 'Ngày bắt đầu', 'Ngày kết thúc', 'Tổng tiền', 'Đã cọc', 'Trạng thái', 'Thao tác'].map((head, index) => (
                                    <TableCell 
                                        key={head}
                                        align={index === 3 || index === 4 ? 'right' : index === 5 || index === 6 ? 'center' : 'left'}
                                        sx={{ 
                                            bgcolor: '#FAFCFE', 
                                            color: COLORS.secondary, 
                                            fontWeight: 700,
                                            borderBottom: '1px solid #E9EDF7',
                                            py: 2
                                        }}
                                    >
                                        {head}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {contracts.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <HistoryEduIcon sx={{ fontSize: 60, color: COLORS.secondary, mb: 2, opacity: 0.5 }} />
                                            <Typography variant="h6" color="text.secondary">
                                                Chưa có hợp đồng nào
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                contracts.map((contract) => {
                                    const statusStyle = getStatusStyle(contract.contractStatus);
                                    return (
                                        <TableRow 
                                            key={contract.contractId}
                                            hover
                                            sx={{ '&:hover': { bgcolor: '#F4F7FE' }, transition: 'background-color 0.2s' }}
                                        >
                                            <TableCell sx={{ fontWeight: 600, color: COLORS.primary }}>
                                                {contract.contractNumber}
                                            </TableCell>
                                            <TableCell sx={{ color: COLORS.textDark, fontWeight: 500 }}>
                                                {formatDate(contract.startDate)}
                                            </TableCell>
                                            <TableCell sx={{ color: COLORS.textDark, fontWeight: 500 }}>
                                                {formatDate(contract.endDate)}
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 700, color: COLORS.textDark }}>
                                                {contract.totalAmount.toLocaleString('vi-VN')} đ
                                            </TableCell>
                                            <TableCell align="right" sx={{ color: COLORS.secondary }}>
                                                {contract.depositAmount?.toLocaleString('vi-VN') || '0'} đ
                                            </TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    icon={statusStyle.icon}
                                                    label={getStatusText(contract.contractStatus)}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: statusStyle.bg,
                                                        color: statusStyle.color,
                                                        fontWeight: 700,
                                                        borderRadius: '8px',
                                                        border: 'none',
                                                        '& .MuiChip-icon': { color: statusStyle.color }
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell align="center">
                                                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                                                    <IconButton 
                                                        onClick={() => handleViewDetails(contract.contractId)}
                                                        size="small"
                                                        sx={{ color: COLORS.secondary, '&:hover': { color: COLORS.primary, bgcolor: 'transparent' } }}
                                                    >
                                                        <VisibilityIcon />
                                                    </IconButton>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Dialog Chi tiết */}
            <Dialog 
                open={openDialog} 
                onClose={() => setOpenDialog(false)} 
                maxWidth="md" 
                fullWidth
                PaperProps={{
                    sx: { borderRadius: '24px', boxShadow: '0px 40px 80px rgba(0, 0, 0, 0.1)' }
                }}
            >
                <DialogTitle sx={{ borderBottom: '1px solid #E9EDF7', p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <DescriptionIcon sx={{ color: COLORS.primary, mr: 1.5 }} />
                        <Typography variant="h6" sx={{ fontWeight: 800, color: COLORS.textDark }}>
                            Chi tiết hợp đồng
                        </Typography>
                    </Box>
                </DialogTitle>
                
                <DialogContent sx={{ p: 4 }}>
                    {selectedContract && (
                        <Grid container spacing={4}>
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" sx={{ color: COLORS.secondary, mb: 2, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    Thông tin chung
                                </Typography>
                                <Paper variant="outlined" sx={{ p: 3, borderRadius: '16px', borderColor: '#E9EDF7', height: '100%' }}>
                                    <Box sx={{ mb: 2 }}>
                                        <Typography variant="caption" color={COLORS.secondary}>Số hợp đồng</Typography>
                                        <Typography variant="h6" color={COLORS.primary} fontWeight={700}>
                                            {selectedContract.contractNumber}
                                        </Typography>
                                    </Box>
                                    
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        <CalendarTodayIcon sx={{ color: COLORS.secondary, mr: 1, fontSize: 20 }} />
                                        <Box>
                                            <Typography variant="body2" fontWeight={600}>Ngày ký: {formatDate(selectedContract.contractDate)}</Typography>
                                        </Box>
                                    </Box>

                                    <Divider sx={{ my: 2 }} />

                                    <Grid container spacing={2}>
                                        <Grid item xs={6}>
                                            <Typography variant="caption" color={COLORS.secondary}>Bắt đầu</Typography>
                                            <Typography variant="body2" fontWeight={600}>{formatDate(selectedContract.startDate)}</Typography>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Typography variant="caption" color={COLORS.secondary}>Kết thúc</Typography>
                                            <Typography variant="body2" fontWeight={600}>{formatDate(selectedContract.endDate)}</Typography>
                                        </Grid>
                                    </Grid>

                                    <Box sx={{ mt: 2 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
                                            <LocationOnIcon sx={{ color: COLORS.success, mr: 1, fontSize: 20 }} />
                                            <Box>
                                                <Typography variant="caption" color={COLORS.secondary}>Nơi nhận</Typography>
                                                <Typography variant="body2" fontWeight={600}>{selectedContract.pickupLocation}</Typography>
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                                            <LocationOnIcon sx={{ color: COLORS.error, mr: 1, fontSize: 20 }} />
                                            <Box>
                                                <Typography variant="caption" color={COLORS.secondary}>Nơi trả</Typography>
                                                <Typography variant="body2" fontWeight={600}>{selectedContract.returnLocation}</Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Paper>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" sx={{ color: COLORS.secondary, mb: 2, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    Thanh toán
                                </Typography>
                                <Paper sx={{ p: 3, borderRadius: '16px', background: 'linear-gradient(135deg, #4318FF 0%, #764AF1 100%)', color: 'white', mb: 3, boxShadow: '0 10px 20px rgba(67, 24, 255, 0.2)' }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                        <Typography variant="body2" sx={{ opacity: 0.8 }}>Tổng giá trị</Typography>
                                        <AttachMoneyIcon fontSize="small" />
                                    </Box>
                                    <Typography variant="h4" fontWeight={700} sx={{ mb: 2 }}>
                                        {selectedContract.totalAmount.toLocaleString('vi-VN')} đ
                                    </Typography>
                                    
                                    <Box sx={{ bgcolor: 'rgba(255,255,255,0.1)', p: 2, borderRadius: '12px' }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography variant="body2">Đã đặt cọc</Typography>
                                            <Typography variant="body2" fontWeight={600}>{selectedContract.depositAmount?.toLocaleString('vi-VN') || '0'} đ</Typography>
                                        </Box>
                                        <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)', my: 1 }} />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2">Còn lại</Typography>
                                            <Typography variant="body2" fontWeight={700}>
                                                {((selectedContract.totalAmount || 0) - (selectedContract.depositAmount || 0)).toLocaleString('vi-VN')} đ
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Paper>

                                <Typography variant="subtitle2" sx={{ color: COLORS.secondary, mb: 2, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    Chi tiết xe
                                </Typography>
                                <Box sx={{ maxHeight: 200, overflowY: 'auto', pr: 1 }}>
                                    {selectedContract.contractDetails?.map((detail, index) => (
                                        <Paper key={index} variant="outlined" sx={{ p: 2, mb: 1.5, borderRadius: '12px', display: 'flex', alignItems: 'center', borderColor: '#E9EDF7' }}>
                                            <Avatar sx={{ bgcolor: '#F4F7FE', color: COLORS.primary, mr: 2 }}>
                                                <DirectionsCarIcon />
                                            </Avatar>
                                            <Box sx={{ flexGrow: 1 }}>
                                                <Typography variant="body2" fontWeight={700} color={COLORS.textDark}>
                                                    {detail.vehicle?.vehicleType?.name}
                                                </Typography>
                                                <Typography variant="caption" color={COLORS.secondary}>
                                                    BS: {detail.vehicle?.licensePlate}
                                                </Typography>
                                            </Box>
                                            <Box sx={{ textAlign: 'right' }}>
                                                <Typography variant="body2" fontWeight={600} color={COLORS.primary}>
                                                    {detail.pricePerDay?.toLocaleString('vi-VN') || '0'} đ
                                                </Typography>
                                                <Typography variant="caption" color={COLORS.secondary}>
                                                    /ngày
                                                </Typography>
                                            </Box>
                                        </Paper>
                                    ))}
                                </Box>
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>

                <DialogActions sx={{ p: 3, borderTop: '1px solid #E9EDF7', justifyContent: 'space-between' }}>
                    <Button 
                        onClick={() => setOpenDialog(false)} 
                        variant="contained"
                        sx={{ 
                            bgcolor: '#F4F7FE', 
                            color: COLORS.textDark, 
                            fontWeight: 600, 
                            boxShadow: 'none',
                            borderRadius: '10px',
                            '&:hover': { bgcolor: '#E9EDF7', boxShadow: 'none' }
                        }}
                    >
                        Đóng lại
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
      </Fade>
    </Container>
  );
}

export default MyContracts;