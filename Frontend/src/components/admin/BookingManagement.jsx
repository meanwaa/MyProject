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
  TextField,
  MenuItem,
  Fade,
  IconButton,
  Avatar,
  Grid,
  InputAdornment,
  Divider // <--- Đã thêm Divider vào đây
} from '@mui/material';
import { format } from 'date-fns';

// Icons
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import InfoIcon from '@mui/icons-material/Info';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import FilterListIcon from '@mui/icons-material/FilterList';
import BrandingWatermarkIcon from '@mui/icons-material/BrandingWatermark';

// Bảng màu Soft UI
const COLORS = {
  primary: '#4318FF',
  secondary: '#A3AED0',
  textDark: '#1B2559',
  background: '#F4F7FE',
  success: '#05CD99',
  successBg: 'rgba(5, 205, 153, 0.1)',
  warning: '#FFB547',
  warningBg: 'rgba(255, 181, 71, 0.1)',
  error: '#E03137',
  errorBg: 'rgba(224, 49, 55, 0.1)',
  info: '#3399FF',
  infoBg: 'rgba(51, 153, 255, 0.1)',
  default: '#A3AED0',
  defaultBg: 'rgba(163, 174, 208, 0.1)'
};

function BookingManagement() {
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const response = await api.get('/bookings');
      setBookings(response.data);
    } catch (err) {
      console.error('Lỗi tải danh sách đặt xe:', err);
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'Pending': return { label: 'Chờ xử lý', color: COLORS.warning, bg: COLORS.warningBg, icon: <AccessTimeIcon fontSize="small"/> };
      case 'Confirmed': return { label: 'Đã xác nhận', color: COLORS.success, bg: COLORS.successBg, icon: <CheckCircleIcon fontSize="small"/> };
      case 'Waiting': return { label: 'Chờ xe', color: COLORS.info, bg: COLORS.infoBg, icon: <InfoIcon fontSize="small"/> };
      case 'Cancelled': return { label: 'Đã hủy', color: COLORS.error, bg: COLORS.errorBg, icon: <CancelIcon fontSize="small"/> };
      default: return { label: status, color: COLORS.default, bg: COLORS.defaultBg, icon: <InfoIcon fontSize="small"/> };
    }
  };

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setOpenDialog(true);
  };

  const handleConfirmBooking = async (bookingId) => {
    if (!window.confirm('Xác nhận yêu cầu đặt xe này?')) return;
    try {
      await api.put(`/bookings/${bookingId}/confirm`);
      alert('Đã xác nhận yêu cầu đặt xe');
      loadBookings();
      setOpenDialog(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi xác nhận đặt xe');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Hủy yêu cầu đặt xe này?')) return;
    try {
      await api.put(`/bookings/${bookingId}/cancel`);
      alert('Đã hủy yêu cầu đặt xe');
      loadBookings();
      setOpenDialog(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi hủy đặt xe');
    }
  };

  const formatDateTime = (dateString) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy HH:mm');
    } catch {
      return dateString;
    }
  };

  const filteredBookings = filterStatus === 'all'
    ? bookings
    : bookings.filter(b => b.bookingStatus === filterStatus);

  // --- HELPER HIỂN THỊ XE ---
  const renderVehicleInfo = (booking) => {
      if (booking.brand || booking.model) {
          return (
              <Box>
                  <Typography variant="body2" fontWeight={600} color={COLORS.textDark}>
                      {booking.vehicleTypeName}
                  </Typography>
                  <Typography variant="caption" fontWeight={700} color={COLORS.primary} sx={{ display: 'flex', alignItems: 'center' }}>
                      <BrandingWatermarkIcon fontSize="inherit" sx={{ mr: 0.5, opacity: 0.7 }} />
                      {booking.brand} {booking.model}
                  </Typography>
              </Box>
          );
      }
      return <Typography variant="body2" fontWeight={500}>{booking.vehicleTypeName}</Typography>;
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 5, mb: 8 }}>
      <Fade in={true} timeout={800}>
        <Box>
            {/* Header & Filter */}
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: COLORS.textDark }}>
                        Quản lý đặt xe
                    </Typography>
                    <Typography variant="body1" sx={{ color: COLORS.secondary, mt: 1 }}>
                        Theo dõi và xử lý các yêu cầu đặt xe từ khách hàng
                    </Typography>
                </Box>
                
                <Paper elevation={0} sx={{ p: 0.5, borderRadius: '12px', border: '1px solid #E9EDF7', display: 'flex', alignItems: 'center' }}>
                    <TextField
                        select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        variant="standard"
                        InputProps={{
                            disableUnderline: true,
                            startAdornment: (
                                <InputAdornment position="start">
                                    <FilterListIcon sx={{ color: COLORS.primary, ml: 1 }} />
                                </InputAdornment>
                            ),
                        }}
                        sx={{ 
                            minWidth: 200, 
                            px: 1,
                            '& .MuiSelect-select': { py: 1.5, fontWeight: 500, color: COLORS.textDark }
                        }}
                    >
                        <MenuItem value="all">Tất cả trạng thái</MenuItem>
                        <MenuItem value="Pending">Chờ xử lý</MenuItem>
                        <MenuItem value="Confirmed">Đã xác nhận</MenuItem>
                        <MenuItem value="Waiting">Chờ xe</MenuItem>
                        <MenuItem value="Cancelled">Đã hủy</MenuItem>
                    </TextField>
                </Paper>
            </Box>

            {/* Table */}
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
                <TableContainer sx={{ maxHeight: 650 }}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                {['Mã', 'Khách hàng', 'Loại xe / Yêu cầu', 'SL', 'Ngày nhận', 'Ngày trả', 'Trạng thái', 'Thao tác'].map((head, index) => (
                                    <TableCell 
                                        key={head}
                                        align={index === 3 || index === 6 || index === 7 ? 'center' : 'left'}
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
                            {filteredBookings.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                                        <Typography variant="body1" color="text.secondary">Không có dữ liệu phù hợp</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredBookings.map((booking) => {
                                    const statusConfig = getStatusConfig(booking.bookingStatus);
                                    return (
                                        <TableRow key={booking.bookingId} hover sx={{ '&:hover': { bgcolor: '#F4F7FE' }, transition: 'background-color 0.2s' }}>
                                            <TableCell sx={{ fontWeight: 600, color: COLORS.primary }}>#{booking.bookingId}</TableCell>
                                            <TableCell>
                                                <Box>
                                                    <Typography variant="body2" fontWeight={600} color={COLORS.textDark}>{booking.customerName}</Typography>
                                                    <Typography variant="caption" color={COLORS.secondary}>{booking.customerPhone}</Typography>
                                                </Box>
                                            </TableCell>
                                        
                                            <TableCell>{renderVehicleInfo(booking)}</TableCell>

                                            <TableCell align="center" sx={{ fontWeight: 600 }}>{booking.quantity}</TableCell>
                                            <TableCell sx={{ fontSize: '0.9rem' }}>{formatDateTime(booking.desiredFrom)}</TableCell>
                                            <TableCell sx={{ fontSize: '0.9rem' }}>{formatDateTime(booking.desiredTo)}</TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    icon={statusConfig.icon}
                                                    label={statusConfig.label}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: statusConfig.bg,
                                                        color: statusConfig.color,
                                                        fontWeight: 700,
                                                        borderRadius: '8px',
                                                        border: 'none',
                                                        '& .MuiChip-icon': { color: statusConfig.color }
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell align="center">
                                                <IconButton 
                                                    onClick={() => handleViewDetails(booking)}
                                                    size="small"
                                                    sx={{ color: COLORS.secondary, '&:hover': { color: COLORS.primary, bgcolor: 'transparent' } }}
                                                >
                                                    <VisibilityIcon />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Dialog Chi tiết*/}
            <Dialog 
                open={openDialog} 
                onClose={() => setOpenDialog(false)} 
                maxWidth="md" 
                fullWidth
                PaperProps={{ sx: { borderRadius: '24px', boxShadow: '0px 40px 80px rgba(0, 0, 0, 0.1)' } }}
            >
                <DialogTitle sx={{ borderBottom: '1px solid #E9EDF7', p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <InfoIcon sx={{ color: COLORS.primary, mr: 1.5 }} />
                        <Typography variant="h6" sx={{ fontWeight: 800, color: COLORS.textDark }}>
                            Chi tiết yêu cầu #{selectedBooking?.bookingId}
                        </Typography>
                    </Box>
                </DialogTitle>
                
                <DialogContent sx={{ p: 4 }}>
                    {selectedBooking && (
                        <Grid container spacing={4}>
                            {/* Cột trái: Khách hàng & Xe */}
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" sx={{ color: COLORS.secondary, mb: 2, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    Thông tin chung
                                </Typography>
                                <Paper variant="outlined" sx={{ p: 3, borderRadius: '16px', borderColor: '#E9EDF7', mb: 3 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        <Avatar sx={{ bgcolor: COLORS.background, color: COLORS.primary, mr: 2 }}><PersonIcon /></Avatar>
                                        <Box>
                                            <Typography variant="caption" color={COLORS.secondary}>Khách hàng</Typography>
                                            <Typography variant="body1" fontWeight={600} color={COLORS.textDark}>{selectedBooking.customerName}</Typography>
                                        </Box>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <Avatar sx={{ bgcolor: COLORS.background, color: COLORS.info, mr: 2 }}><PhoneIcon /></Avatar>
                                        <Box>
                                            <Typography variant="caption" color={COLORS.secondary}>Liên hệ</Typography>
                                            <Typography variant="body1" fontWeight={600} color={COLORS.textDark}>{selectedBooking.customerPhone}</Typography>
                                        </Box>
                                    </Box>
                                </Paper>
                                
                                <Paper variant="outlined" sx={{ p: 3, borderRadius: '16px', borderColor: '#E9EDF7' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <DirectionsCarIcon sx={{ color: COLORS.warning, mr: 1.5 }} />
                                            <Box>
                                                <Typography variant="caption" color={COLORS.secondary}>Loại xe yêu cầu</Typography>
                                                <Typography variant="body1" fontWeight={600} color={COLORS.textDark}>{selectedBooking.vehicleTypeName}</Typography>
                                            </Box>
                                        </Box>
                                        <Chip label={`SL: ${selectedBooking.quantity}`} sx={{ fontWeight: 700, bgcolor: COLORS.background }} />
                                    </Box>
                                    
                                    {/*  DIALOG */}
                                    {(selectedBooking.brand || selectedBooking.model) && (
                                        <>
                                            <Divider sx={{ my: 1.5 }} />
                                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                <BrandingWatermarkIcon sx={{ color: COLORS.secondary, mr: 1.5, opacity: 0.7 }} />
                                                <Box>
                                                    <Typography variant="caption" color={COLORS.secondary}>Yêu cầu cụ thể</Typography>
                                                    <Typography variant="body1" fontWeight={700} color={COLORS.primary}>
                                                        {selectedBooking.brand} {selectedBooking.model}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </>
                                    )}
                                </Paper>
                            </Grid>

                            {/* Cột phải: Lịch trình & Trạng thái */}
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" sx={{ color: COLORS.secondary, mb: 2, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    Lịch trình & Trạng thái
                                </Typography>
                                
                                <Box sx={{ mb: 3, p: 3, bgcolor: '#FAFCFE', borderRadius: '16px' }}>
                                    <Box sx={{ display: 'flex', mb: 2 }}>
                                        <CalendarMonthIcon sx={{ color: COLORS.primary, mr: 2, mt: 0.5 }} />
                                        <Box>
                                            <Typography variant="caption" color={COLORS.secondary}>Nhận xe</Typography>
                                            <Typography variant="body1" fontWeight={600} color={COLORS.textDark}>
                                                {formatDateTime(selectedBooking.desiredFrom)}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Box sx={{ display: 'flex' }}>
                                        <CalendarMonthIcon sx={{ color: COLORS.error, mr: 2, mt: 0.5 }} />
                                        <Box>
                                            <Typography variant="caption" color={COLORS.secondary}>Trả xe</Typography>
                                            <Typography variant="body1" fontWeight={600} color={COLORS.textDark}>
                                                {formatDateTime(selectedBooking.desiredTo)}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>

                                <Box sx={{ 
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    bgcolor: getStatusConfig(selectedBooking.bookingStatus).bg,
                                    p: 2, borderRadius: '12px'
                                }}>
                                    <Typography variant="body2" fontWeight={600} color={COLORS.textDark}>Trạng thái hiện tại</Typography>
                                    <Chip
                                        icon={getStatusConfig(selectedBooking.bookingStatus).icon}
                                        label={getStatusConfig(selectedBooking.bookingStatus).label}
                                        size="small"
                                        sx={{
                                            bgcolor: '#fff',
                                            color: getStatusConfig(selectedBooking.bookingStatus).color,
                                            fontWeight: 700
                                        }}
                                    />
                                </Box>
                                <Typography variant="caption" sx={{ display: 'block', mt: 1, textAlign: 'right', color: COLORS.secondary }}>
                                    Tạo lúc: {formatDateTime(selectedBooking.createdAt)}
                                </Typography>
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>

                <DialogActions sx={{ px: 4, pb: 3, pt: 2, borderTop: '1px solid #E9EDF7' }}>
                    <Button 
                        onClick={() => setOpenDialog(false)} 
                        sx={{ color: COLORS.secondary, fontWeight: 600, borderRadius: '10px', textTransform: 'none', mr: 1 }}
                    >
                        Đóng
                    </Button>
                    {selectedBooking?.bookingStatus === 'Pending' && (
                        <>
                            <Button
                                onClick={() => handleCancelBooking(selectedBooking.bookingId)}
                                variant="contained"
                                sx={{ 
                                    bgcolor: '#FFF5F5', color: COLORS.error, fontWeight: 700, 
                                    borderRadius: '10px', boxShadow: 'none', textTransform: 'none',
                                    '&:hover': { bgcolor: '#FFEBEB', boxShadow: 'none' } 
                                }}
                                startIcon={<CancelIcon />}
                            >
                                Từ chối
                            </Button>
                            <Button
                                onClick={() => handleConfirmBooking(selectedBooking.bookingId)}
                                variant="contained"
                                sx={{ 
                                    bgcolor: COLORS.success, color: '#fff', fontWeight: 700, 
                                    borderRadius: '10px', boxShadow: '0 4px 10px rgba(5, 205, 153, 0.2)', textTransform: 'none',
                                    '&:hover': { bgcolor: '#04b989' } 
                                }}
                                startIcon={<CheckCircleIcon />}
                            >
                                Duyệt yêu cầu
                            </Button>
                        </>
                    )}
                </DialogActions>
            </Dialog>
        </Box>
      </Fade>
    </Container>
  );
}

export default BookingManagement;