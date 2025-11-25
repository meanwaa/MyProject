import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../services/api';
import {
  Container, Paper, TextField, Button, Typography, Box, Alert, MenuItem, Grid,
  InputAdornment, Fade, Divider, CircularProgress, Autocomplete, Chip
} from '@mui/material';

// Icons
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PhoneIcon from '@mui/icons-material/Phone';
import NoteIcon from '@mui/icons-material/Note';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import CalculateIcon from '@mui/icons-material/Calculate';
import BrandingWatermarkIcon from '@mui/icons-material/BrandingWatermark';

// --- DỮ LIỆU XE
const CAR_DATABASE = [
  { brand: "VinFast", model: "Fadil", seats: 4 },
  { brand: "VinFast", model: "Lux A2.0", seats: 4 },
  { brand: "VinFast", model: "VF 5", seats: 4 },
  { brand: "Toyota", model: "Vios", seats: 4 },
  { brand: "Toyota", model: "Camry", seats: 4 },
  { brand: "Hyundai", model: "Accent", seats: 4 },
  { brand: "Hyundai", model: "Grand i10", seats: 4 },
  { brand: "Honda", model: "City", seats: 4 },
  { brand: "Mazda", model: "Mazda 3", seats: 4 },
  { brand: "Toyota", model: "Innova", seats: 8 },
  { brand: "Toyota", model: "Fortuner", seats: 8 },
  { brand: "Mitsubishi", model: "Xpander", seats: 8 },
  { brand: "Ford", model: "Everest", seats: 8 },
  { brand: "Kia", model: "Carnival", seats: 8 },
  { brand: "Ford", model: "Transit", seats: 16 },
  { brand: "Hyundai", model: "Solati", seats: 16 },
  { brand: "Hyundai", model: "County", seats: 30 },
  { brand: "Thaco", model: "Meadow", seats: 30 },
  { brand: "Hyundai", model: "Universe", seats: 45 },
  { brand: "Thaco", model: "Bluesky", seats: 45 }
];

const COLORS = {
  primary: '#4318FF', secondary: '#A3AED0', textDark: '#1B2559', 
  background: '#F4F7FE', success: '#05CD99', error: '#E03137', paperBg: '#FFFFFF', warning: '#FFB547'
};

function BookingForm() {
  const location = useLocation();
  const [vehicleTypes, setVehicleTypes] = useState([]);
  
  const [formData, setFormData] = useState({
    vehicleTypeId: '',
    brand: '',
    model: '',
    quantity: 1,
    desiredFrom: '',
    desiredTo: '',
    contactPhone: '', 
    notes: ''
  });

  const [availableBrands, setAvailableBrands] = useState([]);
  const [availableModels, setAvailableModels] = useState([]);
  const [availability, setAvailability] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadVehicleTypes();
    loadCustomerProfile(); 
  }, []);

  // --- HÀM LẤY THÔNG TIN KHÁCH HÀNG ---
  const loadCustomerProfile = async () => {
    try {
        const response = await api.get('/Customers/my-profile');
        if (response.data && response.data.phone) {
            // Cập nhật số điện thoại vào form, giữ nguyên các trường khác
            setFormData(prev => ({
                ...prev,
                contactPhone: response.data.phone
            }));
        }
    } catch (err) {
        console.error("Không thể tự động điền số điện thoại:", err);
    }
  };

  // Logic tự động điền loại xe từ URL
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const typeIdParam = searchParams.get('typeId');

    if (typeIdParam && vehicleTypes.length > 0) {
        const id = parseInt(typeIdParam);
        const isValidType = vehicleTypes.some(t => t.vehicleTypeId === id);
        
        if (isValidType) {
            setFormData(prev => ({
                ...prev,
                vehicleTypeId: id
            }));
        }
    }
  }, [location.search, vehicleTypes]);

  // Logic lọc xe thông minh
  useEffect(() => {
    if (!formData.vehicleTypeId) {
        setAvailableBrands([]);
        setAvailableModels([]);
        return;
    }

    const selectedType = vehicleTypes.find(t => t.vehicleTypeId === formData.vehicleTypeId);
    if (!selectedType) return;

    const capacity = parseInt(selectedType.capacity || selectedType.Capacity);

    let relevantCars = [];
    if (capacity <= 5) relevantCars = CAR_DATABASE.filter(c => c.seats === 4);
    else if (capacity <= 9) relevantCars = CAR_DATABASE.filter(c => c.seats === 8 || c.seats === 7);
    else if (capacity <= 16) relevantCars = CAR_DATABASE.filter(c => c.seats === 16);
    else if (capacity <= 30) relevantCars = CAR_DATABASE.filter(c => c.seats === 29 || c.seats === 30);
    else relevantCars = CAR_DATABASE.filter(c => c.seats === 45);

    const uniqueBrands = [...new Set(relevantCars.map(c => c.brand))];
    setAvailableBrands(uniqueBrands);

    if (formData.brand && !uniqueBrands.includes(formData.brand)) {
        setFormData(prev => ({ ...prev, brand: '', model: '' }));
    }

    if (formData.brand) {
        const models = relevantCars.filter(c => c.brand === formData.brand).map(c => c.model);
        setAvailableModels(models);
    } else {
        setAvailableModels([]);
    }
  }, [formData.vehicleTypeId, formData.brand, vehicleTypes]);

  const loadVehicleTypes = async () => {
    try {
      const response = await api.get('/vehicletypes');
      setVehicleTypes(response.data);
    } catch (err) {
      console.error('Lỗi tải loại xe:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setAvailability(null);
  };

  const checkAvailability = async () => {
    if (!formData.vehicleTypeId || !formData.desiredFrom || !formData.desiredTo || !formData.quantity) {
      setError('Vui lòng điền đầy đủ thông tin (Loại xe, Số lượng, Ngày nhận/trả) để kiểm tra');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const response = await api.get('/vehicles/availability', {
        params: {
          vehicleTypeId: formData.vehicleTypeId,
          from: formData.desiredFrom,
          to: formData.desiredTo,
          quantity: formData.quantity
        }
      });
      setAvailability(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi kiểm tra xe khả dụng');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const response = await api.post('/bookings', formData);
      setSuccess(response.data.message);
      
      // Reset form nhưng giữ lại SĐT của khách
      const currentPhone = formData.contactPhone;
      setFormData({
        vehicleTypeId: '', brand: '', model: '', quantity: 1,
        desiredFrom: '', desiredTo: '', 
        contactPhone: currentPhone, 
        notes: ''
      });
      setAvailability(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi tạo yêu cầu đặt xe');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 6, mb: 8 }}>
      <Fade in={true} timeout={800}>
        <Paper elevation={0} sx={{ p: { xs: 3, md: 5 }, borderRadius: '24px', boxShadow: '0px 20px 50px rgba(0, 0, 0, 0.05)', border: '1px solid rgba(0,0,0,0.02)' }}>
            <Box sx={{ mb: 4, textAlign: 'center' }}>
                <Typography variant="h4" sx={{ fontWeight: 800, color: COLORS.textDark, mb: 1 }}>Đặt Xe Trực Tuyến</Typography>
                <Typography variant="body1" sx={{ color: COLORS.secondary }}>Điền thông tin bên dưới để kiểm tra tình trạng xe và nhận báo giá ngay lập tức</Typography>
            </Box>

            {error && <Fade in={!!error}><Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>{error}</Alert></Fade>}
            {success && <Fade in={!!success}><Alert severity="success" sx={{ mb: 3, borderRadius: '12px' }}>{success}</Alert></Fade>}

            <Box component="form" onSubmit={handleSubmit}>
                <Grid container spacing={4}>
                    <Grid item xs={12}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                            <DirectionsCarIcon sx={{ color: COLORS.primary, mr: 1 }} />
                            <Typography variant="h6" sx={{ fontWeight: 700, color: COLORS.textDark }}>Thông tin xe</Typography>
                        </Box>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField
                                    select fullWidth label="Chọn loại xe" name="vehicleTypeId"
                                    value={formData.vehicleTypeId} onChange={handleChange} required
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                >
                                    {vehicleTypes.map((type) => (
                                        <MenuItem key={type.vehicleTypeId} value={type.vehicleTypeId}>
                                            {type.name} ({type.capacity} chỗ)
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Autocomplete
                                    freeSolo options={availableBrands} value={formData.brand} disabled={!formData.vehicleTypeId}
                                    onChange={(e, val) => setFormData({ ...formData, brand: val || '', model: '' })}
                                    renderInput={(params) => <TextField {...params} label={!formData.vehicleTypeId ? "Chọn loại xe trước" : "Hãng xe (Tùy chọn)"} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }} InputProps={{ ...params.InputProps, startAdornment: <InputAdornment position="start"><BrandingWatermarkIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }} />}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Autocomplete
                                    freeSolo options={availableModels} value={formData.model} disabled={!formData.brand}
                                    onChange={(e, val) => setFormData({ ...formData, model: val || '' })}
                                    renderInput={(params) => <TextField {...params} label={!formData.brand ? "Chọn hãng trước" : "Dòng xe (Tùy chọn)"} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }} InputProps={{ ...params.InputProps, startAdornment: <InputAdornment position="start"><DirectionsCarIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }} />}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField fullWidth label="Số lượng xe cần thuê" name="quantity" type="number" value={formData.quantity} onChange={handleChange} inputProps={{ min: 1 }} required sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }} />
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid item xs={12}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                            <AccessTimeIcon sx={{ color: COLORS.primary, mr: 1 }} />
                            <Typography variant="h6" sx={{ fontWeight: 700, color: COLORS.textDark }}>Lịch trình</Typography>
                        </Box>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth label="Ngày nhận xe" name="desiredFrom" type="datetime-local" value={formData.desiredFrom} onChange={handleChange} InputLabelProps={{ shrink: true }} required
                                    InputProps={{ startAdornment: <InputAdornment position="start"><CalendarMonthIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth label="Ngày trả xe" name="desiredTo" type="datetime-local" value={formData.desiredTo} onChange={handleChange} InputLabelProps={{ shrink: true }} required
                                    InputProps={{ startAdornment: <InputAdornment position="start"><CalendarMonthIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid item xs={12}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                            <PhoneIcon sx={{ color: COLORS.primary, mr: 1 }} />
                            <Typography variant="h6" sx={{ fontWeight: 700, color: COLORS.textDark }}>Liên hệ</Typography>
                        </Box>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <TextField 
                                    fullWidth 
                                    label="Số điện thoại liên hệ" 
                                    name="contactPhone" 
                                    value={formData.contactPhone} 
                                    onChange={handleChange} 
                                    required
                                    placeholder="Nhập số điện thoại"
                                    InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth label="Ghi chú (Tùy chọn)" name="notes" value={formData.notes} onChange={handleChange} multiline rows={1}
                                    InputProps={{ startAdornment: <InputAdornment position="start"><NoteIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid item xs={12}>
                        {availability && (
                            <Fade in={true}>
                                <Box sx={{ bgcolor: availability.available ? '#F0FDF9' : '#FFF5F5', p: 3, borderRadius: '16px', mb: 3, border: `1px solid ${availability.available ? COLORS.success : COLORS.error}` }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, color: availability.available ? COLORS.success : COLORS.error }}>
                                        {availability.available ? <CheckCircleIcon sx={{ mr: 1 }} /> : <NoteIcon sx={{ mr: 1 }} />}
                                        <Typography variant="h6" fontWeight="bold">{availability.message}</Typography>
                                    </Box>
                                    {availability.available ? (
                                        <>
                                            <Divider sx={{ mb: 2, borderColor: 'rgba(0,0,0,0.05)' }} />
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}><Typography color={COLORS.secondary}>Đơn giá:</Typography><Typography fontWeight="600">{availability.pricePerDay?.toLocaleString('vi-VN')} VND/ngày</Typography></Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#fff', p: 2, borderRadius: '12px', mt: 2 }}>
                                                <Typography variant="h6" fontWeight="700" color={COLORS.textDark}>Tổng ước tính:</Typography>
                                                <Typography variant="h4" fontWeight="800" color={COLORS.primary}>{availability.estimatedTotal?.toLocaleString('vi-VN')} VND</Typography>
                                            </Box>
                                        </>
                                    ) : (
                                        availability.nextAvailableDate && <Box sx={{ mt: 1 }}><Typography variant="body2" sx={{ color: COLORS.textDark }}>{availability.suggestion}</Typography></Box>
                                    )}
                                </Box>
                            </Fade>
                        )}
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={availability ? 6 : 12}>
                                <Button fullWidth variant={availability ? "outlined" : "contained"} onClick={checkAvailability} disabled={loading} startIcon={loading ? <CircularProgress size={20} color="inherit"/> : <CalculateIcon />}
                                    sx={{ py: 1.5, borderRadius: '12px', fontWeight: 700, textTransform: 'none', borderColor: availability ? COLORS.secondary : 'transparent', color: availability ? COLORS.secondary : '#fff', bgcolor: availability ? 'transparent' : COLORS.primary, boxShadow: availability ? 'none' : '0 10px 20px rgba(67, 24, 255, 0.2)', '&:hover': { bgcolor: availability ? 'transparent' : '#3311DB', borderColor: availability ? COLORS.textDark : 'transparent', color: availability ? COLORS.textDark : '#fff' } }}>
                                    {loading ? 'Đang kiểm tra...' : (availability ? 'Kiểm tra lại' : 'Kiểm tra xe & Xem giá')}
                                </Button>
                            </Grid>
                            {availability && (
                                <Grid item xs={12} md={6}>
                                    <Button fullWidth type="submit" variant="contained" disabled={loading} startIcon={<AttachMoneyIcon />} sx={{ py: 1.5, borderRadius: '12px', fontWeight: 700, bgcolor: COLORS.primary, textTransform: 'none', boxShadow: '0 10px 20px rgba(67, 24, 255, 0.2)', '&:hover': { bgcolor: '#3311DB' } }}>
                                        {loading ? 'Đang xử lý...' : 'Gửi yêu cầu đặt xe'}
                                    </Button>
                                </Grid>
                            )}
                        </Grid>
                    </Grid>
                </Grid>
            </Box>
        </Paper>
      </Fade>
    </Container>
  );
}

export default BookingForm;