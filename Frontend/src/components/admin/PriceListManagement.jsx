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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Box,
  IconButton,
  Chip,
  MenuItem,
  Tabs,
  Tab,
  Fade,
  InputAdornment,
  Tooltip,
  Avatar
} from '@mui/material';

// Icons
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PriceChangeIcon from '@mui/icons-material/PriceChange';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import HistoryIcon from '@mui/icons-material/History';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

import { format } from 'date-fns';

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
  tableHeader: '#FAFCFE',
  borderColor: '#E9EDF7'
};

function PriceListManagement() {
  // --- GIỮ NGUYÊN LOGIC CODE CỦA BẠN ---
  const [priceLists, setPriceLists] = useState([]);
  const [currentPrices, setCurrentPrices] = useState([]);
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    vehicleTypeId: '',
    pricePerDay: '',
    currency: 'VND',
    effectiveFrom: '',
    effectiveTo: ''
  });

  useEffect(() => {
    loadPriceLists();
    loadCurrentPrices();
    loadVehicleTypes();
  }, []);

  const loadPriceLists = async () => {
    try {
      const response = await api.get('/pricelists');
      setPriceLists(response.data);
    } catch (err) {
      console.error('Lỗi tải danh sách bảng giá:', err);
    }
  };

  const loadCurrentPrices = async () => {
    try {
      const response = await api.get('/pricelists/current');
      setCurrentPrices(response.data);
    } catch (err) {
      console.error('Lỗi tải bảng giá hiện tại:', err);
    }
  };

  const loadVehicleTypes = async () => {
    try {
      const response = await api.get('/vehicletypes');
      setVehicleTypes(response.data);
    } catch (err) {
      console.error('Lỗi tải loại xe:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/pricelists', formData);
      alert('Thêm bảng giá thành công');
      setOpenDialog(false);
      resetForm();
      loadPriceLists();
      loadCurrentPrices();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi thêm bảng giá');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa bảng giá này?')) {
      return;
    }
    try {
      await api.delete(`/pricelists/${id}`);
      alert('Xóa bảng giá thành công');
      loadPriceLists();
      loadCurrentPrices();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi xóa bảng giá');
    }
  };

  const handleExpire = async (id) => {
    if (!window.confirm('Kết thúc hiệu lực của bảng giá này?')) {
      return;
    }
    try {
      await api.put(`/pricelists/${id}/expire`);
      alert('Đã kết thúc hiệu lực bảng giá');
      loadPriceLists();
      loadCurrentPrices();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi kết thúc bảng giá');
    }
  };

  const resetForm = () => {
    setFormData({
      vehicleTypeId: '',
      pricePerDay: '',
      currency: 'VND',
      effectiveFrom: '',
      effectiveTo: ''
    });
  };

  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy');
    } catch {
      return dateString;
    }
  };

  // --- PHẦN GIAO DIỆN ĐƯỢC NÂNG CẤP ---
  return (
    <Container maxWidth="xl" sx={{ mt: 5, mb: 8 }}>
      <Fade in={true} timeout={800}>
        <Box>
            {/* Header */}
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: COLORS.textDark }}>
                        Quản lý bảng giá
                    </Typography>
                    <Typography variant="body1" sx={{ color: COLORS.secondary, mt: 1 }}>
                        Thiết lập và theo dõi lịch sử giá thuê xe
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setOpenDialog(true)}
                    sx={{
                        bgcolor: COLORS.primary,
                        borderRadius: '12px',
                        textTransform: 'none',
                        fontWeight: 600,
                        boxShadow: '0 4px 14px 0 rgba(67, 24, 255, 0.39)',
                        '&:hover': { bgcolor: '#3311DB' }
                    }}
                >
                    Thêm bảng giá
                </Button>
            </Box>

            {/* Tabs */}
            <Paper 
                elevation={0} 
                sx={{ 
                    mb: 3, 
                    borderRadius: '16px', 
                    boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)',
                    border: `1px solid ${COLORS.borderColor}`,
                    overflow: 'hidden'
                }}
            >
                <Tabs 
                    value={tabValue} 
                    onChange={(e, newValue) => setTabValue(newValue)}
                    sx={{
                        '& .MuiTabs-indicator': { backgroundColor: COLORS.primary, height: 3 },
                        '& .MuiTab-root': { 
                            textTransform: 'none', 
                            fontWeight: 600, 
                            fontSize: '1rem',
                            color: COLORS.secondary,
                            '&.Mui-selected': { color: COLORS.primary }
                        }
                    }}
                >
                    <Tab icon={<LocalOfferIcon />} iconPosition="start" label="Bảng giá hiện tại" />
                    <Tab icon={<HistoryIcon />} iconPosition="start" label="Lịch sử giá" />
                </Tabs>
            </Paper>

            {/* Table Content */}
            <Paper 
                elevation={0} 
                sx={{ 
                    width: '100%', 
                    overflow: 'hidden', 
                    borderRadius: '20px',
                    boxShadow: '0px 20px 50px rgba(0, 0, 0, 0.05)',
                    border: `1px solid ${COLORS.borderColor}`
                }}
            >
                <TableContainer sx={{ maxHeight: 650 }}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                {['Loại xe', 'Sức chứa', 'Giá/ngày', 'Hiệu lực từ', 'Hiệu lực đến', 'Trạng thái', 'Thao tác'].map((head, index) => (
                                    <TableCell 
                                        key={head}
                                        align={index === 2 ? 'right' : index === 5 || index === 6 ? 'center' : 'left'}
                                        sx={{ 
                                            bgcolor: COLORS.tableHeader, 
                                            color: COLORS.secondary, 
                                            fontWeight: 700,
                                            borderBottom: `1px solid ${COLORS.borderColor}`,
                                            py: 2
                                        }}
                                    >
                                        {head}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {/* Render logic dựa trên Tab đang chọn */}
                            {(tabValue === 0 ? currentPrices : priceLists).length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <PriceChangeIcon sx={{ fontSize: 60, color: COLORS.secondary, mb: 2, opacity: 0.5 }} />
                                            <Typography variant="h6" color="text.secondary">
                                                Chưa có dữ liệu bảng giá
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                (tabValue === 0 ? currentPrices : priceLists).map((price) => (
                                    <TableRow key={price.priceListId} hover sx={{ '&:hover': { bgcolor: '#F4F7FE' }, transition: 'background-color 0.2s' }}>
                                        <TableCell sx={{ fontWeight: 600, color: COLORS.textDark }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                <Avatar sx={{ bgcolor: COLORS.background, color: COLORS.primary, width: 32, height: 32, mr: 1.5 }}>
                                                    <DirectionsCarIcon fontSize="small" />
                                                </Avatar>
                                                {price.vehicleTypeName}
                                            </Box>
                                        </TableCell>
                                        <TableCell sx={{ color: COLORS.secondary }}>{price.vehicleCapacity} chỗ</TableCell>
                                        <TableCell align="right">
                                            <Typography variant="body2" fontWeight={700} color={COLORS.primary}>
                                                {price.pricePerDay.toLocaleString('vi-VN')} {price.currency}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 500 }}>{formatDate(price.effectiveFrom)}</TableCell>
                                        <TableCell sx={{ color: COLORS.secondary }}>
                                            {price.effectiveTo ? formatDate(price.effectiveTo) : 'Không giới hạn'}
                                        </TableCell>
                                        <TableCell align="center">
                                            {/* Logic hiển thị trạng thái khác nhau giữa 2 tab */}
                                            {tabValue === 0 ? (
                                                <Chip 
                                                    label="Đang áp dụng" 
                                                    size="small" 
                                                    icon={<CheckCircleIcon />}
                                                    sx={{ bgcolor: COLORS.successBg, color: COLORS.success, fontWeight: 700, borderRadius: '8px', '& .MuiChip-icon': { color: COLORS.success } }} 
                                                />
                                            ) : (
                                                <Chip 
                                                    label={price.isActive ? 'Đang áp dụng' : 'Hết hiệu lực'} 
                                                    size="small" 
                                                    sx={{ 
                                                        bgcolor: price.isActive ? COLORS.successBg : COLORS.background, 
                                                        color: price.isActive ? COLORS.success : COLORS.secondary, 
                                                        fontWeight: 700, borderRadius: '8px' 
                                                    }} 
                                                />
                                            )}
                                        </TableCell>
                                        <TableCell align="center">
                                            {tabValue === 0 ? (
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() => handleExpire(price.priceListId)}
                                                    sx={{ 
                                                        color: COLORS.warning, borderColor: COLORS.warning, borderRadius: '8px', textTransform: 'none', fontWeight: 600,
                                                        '&:hover': { bgcolor: COLORS.warningBg, borderColor: COLORS.warning }
                                                    }}
                                                    startIcon={<CancelIcon />}
                                                >
                                                    Kết thúc
                                                </Button>
                                            ) : (
                                                <Tooltip title="Xóa bảng giá">
                                                    <IconButton 
                                                        size="small" 
                                                        onClick={() => handleDelete(price.priceListId)}
                                                        sx={{ color: COLORS.error, bgcolor: COLORS.errorBg, '&:hover': { bgcolor: '#FFD6D6' } }}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Dialog thêm bảng giá*/}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '24px', boxShadow: '0px 40px 80px rgba(0, 0, 0, 0.1)' } }}>
                <DialogTitle sx={{ borderBottom: `1px solid ${COLORS.borderColor}`, p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: COLORS.textDark }}>Thêm bảng giá mới</Typography>
                </DialogTitle>
                <form onSubmit={handleSubmit}>
                    <DialogContent sx={{ p: 4 }}>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Loại xe áp dụng"
                                    name="vehicleTypeId"
                                    value={formData.vehicleTypeId}
                                    onChange={handleChange}
                                    required
                                    InputProps={{ startAdornment: <InputAdornment position="start"><DirectionsCarIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                >
                                    {vehicleTypes.map((type) => (
                                        <MenuItem key={type.vehicleTypeId} value={type.vehicleTypeId}>
                                            {type.name} - {type.capacity} chỗ
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid item xs={12} md={8}>
                                <TextField
                                    fullWidth
                                    label="Giá thuê/ngày"
                                    name="pricePerDay"
                                    type="number"
                                    value={formData.pricePerDay}
                                    onChange={handleChange}
                                    inputProps={{ min: 0 }}
                                    required
                                    InputProps={{ startAdornment: <InputAdornment position="start"><AttachMoneyIcon sx={{ color: COLORS.success }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>

                            <Grid item xs={12} md={4}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Đơn vị"
                                    name="currency"
                                    value={formData.currency}
                                    onChange={handleChange}
                                    required
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                >
                                    <MenuItem value="VND">VND</MenuItem>
                                    <MenuItem value="USD">USD</MenuItem>
                                </TextField>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Hiệu lực từ ngày"
                                    name="effectiveFrom"
                                    type="date"
                                    value={formData.effectiveFrom}
                                    onChange={handleChange}
                                    InputLabelProps={{ shrink: true }}
                                    required
                                    InputProps={{ startAdornment: <InputAdornment position="start"><CalendarMonthIcon sx={{ color: COLORS.info }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Hiệu lực đến ngày"
                                    name="effectiveTo"
                                    type="date"
                                    value={formData.effectiveTo}
                                    onChange={handleChange}
                                    InputLabelProps={{ shrink: true }}
                                    helperText="Để trống nếu không giới hạn"
                                    InputProps={{ startAdornment: <InputAdornment position="start"><CalendarMonthIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions sx={{ px: 4, pb: 3, pt: 2, borderTop: `1px solid ${COLORS.borderColor}` }}>
                        <Button onClick={() => setOpenDialog(false)} sx={{ color: COLORS.secondary, fontWeight: 600, borderRadius: '10px' }}>Hủy</Button>
                        <Button type="submit" variant="contained" sx={{ bgcolor: COLORS.primary, borderRadius: '10px', fontWeight: 700, '&:hover': { bgcolor: '#3311DB' } }}>Lưu bảng giá</Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Box>
      </Fade>
    </Container>
  );
}

export default PriceListManagement;