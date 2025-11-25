import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Container, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid, MenuItem, Chip, Box,
  Fade, IconButton, InputAdornment, Autocomplete, Avatar, Badge
} from '@mui/material';

// Icons
import AddIcon from '@mui/icons-material/Add';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import SpeedIcon from '@mui/icons-material/Speed';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import BrandingWatermarkIcon from '@mui/icons-material/BrandingWatermark';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import NoteIcon from '@mui/icons-material/Note';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import BuildIcon from '@mui/icons-material/Build';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import ImageIcon from '@mui/icons-material/Image';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';

// --- CƠ SỞ DỮ LIỆU XE (Giữ nguyên) ---
const CAR_DATABASE = [
  { brand: "VinFast", model: "Fadil", seats: 4 },
  { brand: "VinFast", model: "Lux A2.0", seats: 4 },
  { brand: "VinFast", model: "VF 5", seats: 4 },
  { brand: "Toyota", model: "Vios", seats: 4 },
  { brand: "Toyota", model: "Camry", seats: 4 },
  { brand: "Toyota", model: "Wigo", seats: 4 },
  { brand: "Hyundai", model: "Accent", seats: 4 },
  { brand: "Hyundai", model: "Grand i10", seats: 4 },
  { brand: "Honda", model: "City", seats: 4 },
  { brand: "Honda", model: "Civic", seats: 4 },
  { brand: "Kia", model: "Morning", seats: 4 },
  { brand: "Kia", model: "K3", seats: 4 },
  { brand: "Mazda", model: "Mazda 3", seats: 4 },
  { brand: "Mercedes-Benz", model: "C-Class", seats: 4 },
  { brand: "Mercedes-Benz", model: "E-Class", seats: 4 },
  { brand: "Toyota", model: "Innova", seats: 8 },
  { brand: "Toyota", model: "Fortuner", seats: 8 },
  { brand: "Toyota", model: "Veloz Cross", seats: 8 },
  { brand: "Mitsubishi", model: "Xpander", seats: 8 },
  { brand: "Mitsubishi", model: "Outlander", seats: 8 },
  { brand: "Ford", model: "Everest", seats: 8 },
  { brand: "Hyundai", model: "Santa Fe", seats: 8 },
  { brand: "Kia", model: "Sorento", seats: 8 },
  { brand: "Kia", model: "Carnival", seats: 8 },
  { brand: "VinFast", model: "Lux SA2.0", seats: 8 },
  { brand: "VinFast", model: "VF 9", seats: 8 },
  { brand: "Ford", model: "Transit", seats: 16 },
  { brand: "Hyundai", model: "Solati", seats: 16 },
  { brand: "Toyota", model: "Hiace", seats: 16 },
  { brand: "Mercedes-Benz", model: "Sprinter", seats: 16 },
  { brand: "Iveco", model: "Daily", seats: 16 },
  { brand: "Gaz", model: "Gazelle", seats: 16 },
  { brand: "Hyundai", model: "County", seats: 30 },
  { brand: "Thaco", model: "Garden 79S", seats: 30 },
  { brand: "Thaco", model: "Meadow 85S", seats: 30 },
  { brand: "Thaco", model: "Evergreen", seats: 30 },
  { brand: "Samco", model: "Felix", seats: 30 },
  { brand: "Samco", model: "Allergo", seats: 30 },
  { brand: "Isuzu", model: "Samco", seats: 30 },
  { brand: "Fuso", model: "Rosa", seats: 30 },
  { brand: "Hyundai", model: "Universe", seats: 45 },
  { brand: "Hyundai", model: "Aero Space", seats: 45 },
  { brand: "Thaco", model: "Bluesky", seats: 45 },
  { brand: "Thaco", model: "Mobihome", seats: 45 },
  { brand: "Daewoo", model: "Bus", seats: 45 },
  { brand: "Haeco", model: "Universe", seats: 45 },
  { brand: "Tracomeco", model: "Universe", seats: 45 },
];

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

function VehicleManagement() {
  const [vehicles, setVehicles] = useState([]);
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  
  // ✅ State cho ảnh
  const [vehicleImage, setVehicleImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const API_BASE_URL = 'https://localhost:7258';

  const [formData, setFormData] = useState({
    licensePlate: '',
    vehicleTypeId: '',
    brand: '',
    model: '',
    currentMileage: 0,
    notes: ''
  });

  const [availableBrands, setAvailableBrands] = useState([]);
  const [availableModels, setAvailableModels] = useState([]);

  useEffect(() => {
    loadVehicles();
    loadVehicleTypes();
  }, []);

  const getRelevantCarsByCapacity = (capacity) => {
    if (capacity <= 5) return CAR_DATABASE.filter(c => c.seats === 4);
    if (capacity <= 9) return CAR_DATABASE.filter(c => c.seats === 8 || c.seats === 7);
    if (capacity <= 16) return CAR_DATABASE.filter(c => c.seats === 16);
    if (capacity <= 30) return CAR_DATABASE.filter(c => c.seats === 29 || c.seats === 30);
    return CAR_DATABASE.filter(c => c.seats === 45);
  };

  useEffect(() => {
    if (!formData.vehicleTypeId || vehicleTypes.length === 0) {
        if (!editMode) {
            setAvailableBrands([]);
            setAvailableModels([]);
        }
        return;
    }

    const selectedType = vehicleTypes.find(t => t.vehicleTypeId === formData.vehicleTypeId);
    if (!selectedType) return;

    const capacity = parseInt(selectedType.capacity || selectedType.Capacity); 
    const relevantCars = getRelevantCarsByCapacity(capacity);
    const uniqueBrands = [...new Set(relevantCars.map(c => c.brand))];
    
    setAvailableBrands(uniqueBrands);

    if (formData.brand && !uniqueBrands.includes(formData.brand)) {
        setFormData(prev => ({ ...prev, brand: '', model: '' }));
        setAvailableModels([]);
    } else if (formData.brand) {
        const models = relevantCars
            .filter(c => c.brand === formData.brand)
            .map(c => c.model);
        setAvailableModels(models);
    } else {
        setAvailableModels([]);
    }

  }, [formData.vehicleTypeId, formData.brand, vehicleTypes]);

  const loadVehicles = async () => {
    try {
      const response = await api.get('/vehicles');
      setVehicles(response.data);
    } catch (err) {
      console.error('Lỗi tải danh sách xe:', err);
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

  // ✅ XỬ LÝ UPLOAD ẢNH
  const handleImageChange = async (event, vehicleId) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate
    if (!file.type.startsWith('image/')) {
      alert("Vui lòng chọn file ảnh.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Dung lượng ảnh quá lớn (tối đa 5MB).");
      return;
    }

    const formDataUpload = new FormData();
    formDataUpload.append('file', file);

    setUploading(true);
    try {
      const response = await api.post(`/vehicles/upload-image/${vehicleId}`, formDataUpload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      alert("Cập nhật ảnh xe thành công!");
      loadVehicles(); // Reload lại danh sách
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Lỗi khi upload ảnh.");
    } finally {
      setUploading(false);
    }
  };

  // ✅ XỬ LÝ XÓA ẢNH
  const handleDeleteImage = async (vehicleId) => {
    if (!window.confirm('Bạn có chắc muốn xóa ảnh xe này?')) return;
    
    try {
      await api.delete(`/vehicles/${vehicleId}/image`);
      alert("Xóa ảnh thành công!");
      loadVehicles();
    } catch (err) {
      alert(err.response?.data?.message || "Lỗi khi xóa ảnh.");
    }
  };

  const handleAdd = () => {
    setEditMode(false);
    resetForm();
    setOpenDialog(true);
  };

  const handleEdit = (vehicle) => {
    setEditMode(true);
    setSelectedId(vehicle.vehicleId);
    
    setFormData({
      licensePlate: vehicle.licensePlate,
      vehicleTypeId: vehicle.vehicleTypeId,
      brand: vehicle.brand,
      model: vehicle.model,
      currentMileage: vehicle.currentMileage,
      notes: vehicle.notes || ''
    });

    // ✅ Set image preview nếu có
    if (vehicle.imageUrl) {
      const baseURL = API_BASE_URL;
      const fullUrl = vehicle.imageUrl.startsWith('http') 
        ? vehicle.imageUrl 
        : `${baseURL}${vehicle.imageUrl}`;
      setImagePreview(fullUrl);
    } else {
      setImagePreview(null);
    }

    const selectedType = vehicle.vehicleType || vehicleTypes.find(t => t.vehicleTypeId === vehicle.vehicleTypeId);
    
    if (selectedType) {
        const capacity = parseInt(selectedType.capacity || selectedType.Capacity);
        const relevantCars = getRelevantCarsByCapacity(capacity);
        
        const uniqueBrands = [...new Set(relevantCars.map(c => c.brand))];
        setAvailableBrands(uniqueBrands);

        if (vehicle.brand) {
            const models = relevantCars
                .filter(c => c.brand === vehicle.brand)
                .map(c => c.model);
            setAvailableModels(models);
        }
    }

    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa xe này?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      alert('Xóa xe thành công');
      loadVehicles();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi xóa xe');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        await api.put(`/vehicles/${selectedId}`, formData);
        alert('Cập nhật xe thành công');
      } else {
        await api.post('/vehicles', formData);
        alert('Thêm xe thành công');
      }
      setOpenDialog(false);
      resetForm();
      loadVehicles();
    } catch (err) {
      alert(err.response?.data?.message || (editMode ? 'Lỗi cập nhật xe' : 'Lỗi thêm xe'));
    }
  };

  const resetForm = () => {
    setFormData({
      licensePlate: '',
      vehicleTypeId: '',
      brand: '',
      model: '',
      currentMileage: 0,
      notes: ''
    });
    setAvailableBrands([]);
    setAvailableModels([]);
    setSelectedId(null);
    setEditMode(false);
    setImagePreview(null);
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'Available': return { label: 'Sẵn sàng', color: COLORS.success, bg: COLORS.successBg, icon: <CheckCircleIcon fontSize="small"/> };
      case 'Rented': return { label: 'Đang cho thuê', color: COLORS.warning, bg: COLORS.warningBg, icon: <WarningIcon fontSize="small"/> };
      case 'Maintenance': return { label: 'Bảo trì', color: COLORS.error, bg: COLORS.errorBg, icon: <BuildIcon fontSize="small"/> };
      default: return { label: status, color: COLORS.secondary, bg: '#F4F7FE', icon: <DirectionsCarIcon fontSize="small"/> };
    }
  };

  // ✅ HÀM LẤY URL ẢNH ĐẦY ĐỦ
  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    return imageUrl.startsWith('http') ? imageUrl : `${API_BASE_URL}${imageUrl}`;
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 5, mb: 8 }}>
      <Fade in={true} timeout={800}>
        <Box>
            {/* Header */}
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: COLORS.textDark }}>
                        Quản lý xe
                    </Typography>
                    <Typography variant="body1" sx={{ color: COLORS.secondary, mt: 1 }}>
                        Danh sách và trạng thái các xe trong hệ thống
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleAdd}
                    sx={{
                        bgcolor: COLORS.primary,
                        borderRadius: '12px',
                        textTransform: 'none',
                        fontWeight: 600,
                        boxShadow: '0 4px 14px 0 rgba(67, 24, 255, 0.39)',
                        '&:hover': { bgcolor: '#3311DB' }
                    }}
                >
                    Thêm xe mới
                </Button>
            </Box>

            {/* Table */}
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
                                {/* cột Ảnh */}
                                {['Ảnh', 'Biển số', 'Loại xe', 'Hãng', 'Model', 'Km hiện tại', 'Trạng thái', 'Thao tác'].map((head, index) => (
                                    <TableCell 
                                        key={head}
                                        align={index === 5 ? 'right' : index === 6 || index === 7 ? 'center' : 'left'}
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
                            {vehicles.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <DirectionsCarIcon sx={{ fontSize: 60, color: COLORS.secondary, mb: 2, opacity: 0.5 }} />
                                            <Typography variant="h6" color="text.secondary">
                                                Chưa có xe nào trong hệ thống
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                vehicles.map((vehicle) => {
                                    const statusConfig = getStatusConfig(vehicle.status);
                                    const imageUrl = getImageUrl(vehicle.imageUrl);
                                    
                                    return (
                                        <TableRow key={vehicle.vehicleId} hover sx={{ '&:hover': { bgcolor: '#F4F7FE' }, transition: 'background-color 0.2s' }}>
                                            {/* CỘT ẢNH VỚI UPLOAD */}
                                            <TableCell>
                                                <Box sx={{ position: 'relative', display: 'inline-block' }}>
                                                    <Badge
                                                        overlap="circular"
                                                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                                        badgeContent={
                                                            <Box>
                                                                <IconButton 
                                                                    color="primary" 
                                                                    aria-label="upload picture" 
                                                                    component="label"
                                                                    disabled={uploading}
                                                                    sx={{ 
                                                                        bgcolor: 'white', 
                                                                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)', 
                                                                        '&:hover': { bgcolor: '#f5f5f5' },
                                                                        width: 28, height: 28, mr: 0.5
                                                                    }}
                                                                >
                                                                    <input 
                                                                        hidden 
                                                                        accept="image/*" 
                                                                        type="file" 
                                                                        onChange={(e) => handleImageChange(e, vehicle.vehicleId)} 
                                                                    />
                                                                    <PhotoCameraIcon fontSize="small" />
                                                                </IconButton>
                                                                {imageUrl && (
                                                                    <IconButton
                                                                        color="error"
                                                                        onClick={() => handleDeleteImage(vehicle.vehicleId)}
                                                                        sx={{ 
                                                                            bgcolor: 'white', 
                                                                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)', 
                                                                            '&:hover': { bgcolor: '#ffebee' },
                                                                            width: 28, height: 28
                                                                        }}
                                                                    >
                                                                        <DeleteForeverIcon fontSize="small" />
                                                                    </IconButton>
                                                                )}
                                                            </Box>
                                                        }
                                                    >
                                                        <Avatar 
                                                            src={imageUrl}
                                                            alt={vehicle.brand}
                                                            variant="rounded"
                                                            sx={{ 
                                                                width: 70, 
                                                                height: 70, 
                                                                bgcolor: COLORS.background,
                                                                border: `2px solid ${COLORS.borderColor}`
                                                            }}
                                                        >
                                                            <DirectionsCarIcon sx={{ fontSize: 35, color: COLORS.secondary }} />
                                                        </Avatar>
                                                    </Badge>
                                                </Box>
                                            </TableCell>
                                            
                                            <TableCell>
                                                <Chip 
                                                    label={vehicle.licensePlate} 
                                                    size="small" 
                                                    sx={{ 
                                                        fontWeight: 700, 
                                                        bgcolor: '#2B3674', 
                                                        color: '#fff', 
                                                        borderRadius: '6px' 
                                                    }} 
                                                />
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: COLORS.textDark }}>
                                                {vehicle.vehicleTypeName || vehicle.vehicleType?.name || vehicle.vehicleType?.Name}
                                            </TableCell>
                                            <TableCell sx={{ color: COLORS.secondary }}>{vehicle.brand}</TableCell>
                                            <TableCell sx={{ fontWeight: 500 }}>{vehicle.model}</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 700, color: COLORS.primary }}>
                                                {vehicle.currentMileage.toLocaleString('vi-VN')} km
                                            </TableCell>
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
                                                    size="small" 
                                                    onClick={() => handleEdit(vehicle)}
                                                    sx={{ color: COLORS.info, mr: 1, bgcolor: 'rgba(51, 153, 255, 0.1)' }}
                                                >
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                                <IconButton 
                                                    size="small" 
                                                    onClick={() => handleDelete(vehicle.vehicleId)}
                                                    sx={{ color: COLORS.error, bgcolor: 'rgba(224, 49, 55, 0.1)' }}
                                                >
                                                    <DeleteIcon fontSize="small" />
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

            {/* Dialog thêm/sửa xe */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '24px', boxShadow: '0px 40px 80px rgba(0, 0, 0, 0.1)' } }}>
                <DialogTitle sx={{ borderBottom: `1px solid ${COLORS.borderColor}`, p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <LocalShippingIcon sx={{ color: COLORS.primary, mr: 1.5 }} />
                        <Typography variant="h6" sx={{ fontWeight: 800, color: COLORS.textDark }}>
                            {editMode ? 'Cập nhật thông tin xe' : 'Thêm xe mới'}
                        </Typography>
                    </Box>
                </DialogTitle>
                
                <form onSubmit={handleSubmit}>
                    <DialogContent sx={{ p: 4 }}>
                        {/*  HIỂN THỊ ẢNH PREVIEW TRONG DIALOG */}
                        {editMode && imagePreview && (
                            <Box sx={{ mb: 3, textAlign: 'center' }}>
                                <Avatar 
                                    src={imagePreview}
                                    alt="Vehicle preview"
                                    variant="rounded"
                                    sx={{ 
                                        width: 150, 
                                        height: 150, 
                                        margin: '0 auto',
                                        border: `3px solid ${COLORS.borderColor}`
                                    }}
                                >
                                    <ImageIcon sx={{ fontSize: 60 }} />
                                </Avatar>
                                <Typography variant="caption" sx={{ color: COLORS.secondary, mt: 1, display: 'block' }}>
                                    Ảnh hiện tại của xe
                                </Typography>
                            </Box>
                        )}

                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth label="Biển số xe" name="licensePlate" value={formData.licensePlate} onChange={handleChange} required
                                    InputProps={{ startAdornment: <InputAdornment position="start"><ConfirmationNumberIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                    placeholder="VD: 51A-123.45"
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    select fullWidth label="Loại xe (Chọn trước để lọc hãng)" name="vehicleTypeId" value={formData.vehicleTypeId} onChange={handleChange} required
                                    InputProps={{ startAdornment: <InputAdornment position="start"><DirectionsCarIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                >
                                    {vehicleTypes.map((type) => (
                                        <MenuItem key={type.vehicleTypeId} value={type.vehicleTypeId}>
                                            {type.name || type.Name} ({type.capacity || type.Capacity} chỗ)
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Autocomplete
                                    freeSolo
                                    options={availableBrands}
                                    value={formData.brand}
                                    disabled={!formData.vehicleTypeId}
                                    onChange={(event, newValue) => {
                                        setFormData({ ...formData, brand: newValue || '', model: '' });
                                    }}
                                    onInputChange={(event, newInputValue) => {
                                        setFormData({ ...formData, brand: newInputValue });
                                    }}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label={!formData.vehicleTypeId ? "Chọn loại xe trước" : "Hãng xe"}
                                            required
                                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                            InputProps={{
                                                ...params.InputProps,
                                                startAdornment: (
                                                    <>
                                                        <InputAdornment position="start"><BrandingWatermarkIcon sx={{ color: COLORS.secondary }}/></InputAdornment>
                                                        {params.InputProps.startAdornment}
                                                    </>
                                                )
                                            }}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Autocomplete
                                    freeSolo
                                    options={availableModels}
                                    value={formData.model}
                                    disabled={!formData.brand}
                                    onChange={(event, newValue) => {
                                        setFormData({ ...formData, model: newValue || '' });
                                    }}
                                    onInputChange={(event, newInputValue) => {
                                        setFormData({ ...formData, model: newInputValue });
                                    }}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label={!formData.brand ? "Chọn hãng trước" : "Model"}
                                            required
                                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                            InputProps={{
                                                ...params.InputProps,
                                                startAdornment: (
                                                    <>
                                                        <InputAdornment position="start"><DirectionsCarIcon sx={{ color: COLORS.secondary }}/></InputAdornment>
                                                        {params.InputProps.startAdornment}
                                                    </>
                                                )
                                            }}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth label="Km hiện tại" name="currentMileage" type="number" value={formData.currentMileage} onChange={handleChange} inputProps={{ min: 0 }}
                                    InputProps={{ startAdornment: <InputAdornment position="start"><SpeedIcon sx={{ color: COLORS.success }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth label="Ghi chú" name="notes" value={formData.notes} onChange={handleChange} multiline rows={3}
                                    InputProps={{ startAdornment: <InputAdornment position="start"><NoteIcon sx={{ color: COLORS.secondary, mt: -2 }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions sx={{ px: 4, pb: 3, pt: 2, borderTop: `1px solid ${COLORS.borderColor}` }}>
                        <Button onClick={() => setOpenDialog(false)} sx={{ color: COLORS.secondary, fontWeight: 600, borderRadius: '10px' }}>Hủy</Button>
                        <Button type="submit" variant="contained" sx={{ bgcolor: COLORS.primary, borderRadius: '10px', fontWeight: 700, '&:hover': { bgcolor: '#3311DB' } }}>
                            {editMode ? 'Lưu thay đổi' : 'Lưu xe mới'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Box>
      </Fade>
    </Container>
  );
}

export default VehicleManagement;