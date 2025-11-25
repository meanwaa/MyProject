import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Container, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, Box, TextField, Grid, MenuItem, 
  Chip, IconButton, Fade, Avatar, Divider, InputAdornment, Tooltip, CircularProgress, 
  FormControlLabel, Checkbox, Alert
} from '@mui/material';

// Icons
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DescriptionIcon from '@mui/icons-material/Description';
import PersonIcon from '@mui/icons-material/Person';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PaymentIcon from '@mui/icons-material/Payment';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import NoteIcon from '@mui/icons-material/Note';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import RefreshIcon from '@mui/icons-material/Refresh';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

import { format } from 'date-fns';

// --- DANH SÁCH CÁC ĐIỂM GIAO NHẬN XE CỐ ĐỊNH ---
const OFFICE_LOCATIONS = [
    "TP.HCM - Trụ sở chính (Q. Tân Bình)",
    "TP.HCM - Sân bay Tân Sơn Nhất",
    "Hà Nội - Chi nhánh Cầu Giấy",
    "Hà Nội - Sân bay Nội Bài",
    "Đà Nẵng - Văn phòng Hải Châu",
    "Đà Nẵng - Sân bay Đà Nẵng",
    "Cần Thơ - Bến Ninh Kiều",
    "Lâm Đồng - Chợ Đà Lạt"
];

const COLORS = {
  primary: '#4318FF', secondary: '#A3AED0', textDark: '#1B2559', background: '#F4F7FE',
  success: '#05CD99', successBg: 'rgba(5, 205, 153, 0.1)',
  warning: '#FFB547', warningBg: 'rgba(255, 181, 71, 0.1)',
  error: '#E03137', errorBg: 'rgba(224, 49, 55, 0.1)',
  info: '#3399FF', infoBg: 'rgba(51, 153, 255, 0.1)',
  tableHeader: '#FAFCFE', borderColor: '#E9EDF7'
};

function ContractManagement() {
  const [contracts, setContracts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [loading, setLoading] = useState(false);

  // Dialog states
  const [openDialog, setOpenDialog] = useState(false);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [selectedContract, setSelectedContract] = useState(null);
  const [contractPayments, setContractPayments] = useState([]); 

  // Logic Gộp đơn
  const [rawCustomerBookings, setRawCustomerBookings] = useState([]);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [addedBookingIds, setAddedBookingIds] = useState([]); // Theo dõi Booking ID đã thêm

  // Manual Selection states
  const [useManualSelection, setUseManualSelection] = useState(false);
  const [availableVehiclesMap, setAvailableVehiclesMap] = useState({});
  const [selectedVehiclesMap, setSelectedVehiclesMap] = useState({});
  const [loadingVehicles, setLoadingVehicles] = useState({});

  const [formData, setFormData] = useState({
    customerId: '', startDate: '', endDate: '', pickupLocation: '', returnLocation: '',
    paymentMethod: 'Tiền mặt', notes: '',
    contractDetails: [{ vehicleTypeId: '', quantity: 1 }]
  });

  useEffect(() => {
    loadContracts();
    loadCustomers();
    loadVehicleTypes();
  }, []);

  // Logic 1: Lấy booking của khách hàng
  useEffect(() => {
    if (formData.customerId) {
        const fetchBookings = async () => {
            try {
                const res = await api.get(`/bookings/customer/${formData.customerId}`);
                const confirmedList = res.data.filter(b => b.bookingStatus === 'Confirmed');
                setRawCustomerBookings(confirmedList);
            } catch (err) {
                setRawCustomerBookings([]);
            }
        };
        fetchBookings();
    } else {
        setRawCustomerBookings([]);
        setPendingBookings([]);
        setAddedBookingIds([]);
    }
  }, [formData.customerId]);

  // Logic 2: Lọc booking gợi ý (Trùng ngày + Chưa gộp)
  useEffect(() => {
      if (rawCustomerBookings.length === 0) {
          setPendingBookings([]);
          return;
      }
      
      // FIX 1: Lọc dựa vào AddedBookingIds (không dùng Notes nữa)
      let filteredList = rawCustomerBookings.filter(b => !addedBookingIds.includes(b.bookingId));

      // Lọc theo ngày (Nếu form đã chọn ngày)
      if (formData.startDate && formData.endDate) {
          const formStart = new Date(formData.startDate).getTime();
          const formEnd = new Date(formData.endDate).getTime();
          
          filteredList = filteredList.filter(b => {
              const bookStart = new Date(b.desiredFrom).getTime();
              const bookEnd = new Date(b.desiredTo).getTime();
              // Yêu cầu phải khớp ngày 100% để gộp
              return bookStart === formStart && bookEnd === formEnd;
          });
      }
      setPendingBookings(filteredList);
  }, [rawCustomerBookings, formData.startDate, formData.endDate, addedBookingIds]); // Added addedBookingIds dependency


  // --- HÀM GỘP BOOKING ---
  const handleImportBooking = (booking) => {
      // FIX 2: Kiểm tra ngày tháng trước khi gộp
      if (formData.startDate && formData.endDate) {
          const formStart = new Date(formData.startDate).getTime();
          const bookingStart = new Date(booking.desiredFrom).getTime();
          const bookingEnd = new Date(booking.desiredTo).getTime();
          const formEnd = new Date(formData.endDate).getTime();

          if (formStart !== bookingStart || formEnd !== bookingEnd) {
             alert("Không thể gộp: Ngày bắt đầu/kết thúc của Booking không khớp với hợp đồng hiện tại.");
             return;
          }
      }

      setFormData(prev => {
          let newStartDate = prev.startDate;
          let newEndDate = prev.endDate;
          if (!newStartDate) newStartDate = booking.desiredFrom;
          if (!newEndDate) newEndDate = booking.desiredTo;

          let newDetails = [...prev.contractDetails];
          if (newDetails.length === 1 && !newDetails[0].vehicleTypeId) {
              newDetails = [{
                  vehicleTypeId: booking.vehicleTypeId,
                  quantity: booking.quantity
              }];
          } else {
              const existingIndex = newDetails.findIndex(d => d.vehicleTypeId === booking.vehicleTypeId && !useManualSelection);
              if (existingIndex >= 0) {
                  newDetails[existingIndex] = {
                      ...newDetails[existingIndex],
                      quantity: newDetails[existingIndex].quantity + booking.quantity
                  };
              } else {
                  newDetails.push({
                      vehicleTypeId: booking.vehicleTypeId,
                      quantity: booking.quantity
                  });
              }
          }

          // Cập nhật Note để lưu vết (Không dùng để lọc)
          const appendNote = `[Gộp từ Yêu cầu #${booking.bookingId}: ${booking.brand || ''} ${booking.model || ''}]`;
          const newNotes = prev.notes ? `${prev.notes}\n${appendNote}` : appendNote;

          return {
              ...prev,
              startDate: newStartDate,
              endDate: newEndDate,
              contractDetails: newDetails,
              notes: newNotes
          };
      });
      
      // QUAN TRỌNG: Cập nhật state ID đã thêm -> trigger useEffect để ẩn chip
      setAddedBookingIds(prev => [...prev, booking.bookingId]);
  };

  // --- API CALLS ---
  const loadContracts = async () => {
    setLoading(true);
    try {
      const response = await api.get('/rentalcontracts');
      setContracts(response.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const loadCustomers = async () => { try { const res = await api.get('/customers'); setCustomers(res.data); } catch (e) {} };
  const loadVehicleTypes = async () => { try { const res = await api.get('/vehicletypes'); setVehicleTypes(res.data); } catch (e) {} };

  const loadAvailableVehicles = async (index) => {
    const detail = formData.contractDetails[index];
    if (!detail.vehicleTypeId) return;
    if (!formData.startDate || !formData.endDate) { alert("Vui lòng chọn ngày trước."); return; }
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    if (start >= end) { alert("Ngày kết thúc phải sau ngày bắt đầu!"); return; }

    setLoadingVehicles(prev => ({ ...prev, [index]: true }));
    try {
        const response = await api.get('/vehicles/available-by-type', {
            params: { vehicleTypeId: detail.vehicleTypeId, startDate: formData.startDate, endDate: formData.endDate }
        });
        const vehiclesList = response.data.vehicles || (Array.isArray(response.data) ? response.data : []);
        setAvailableVehiclesMap(prev => ({ ...prev, [index]: vehiclesList }));
        setSelectedVehiclesMap(prev => ({ ...prev, [index]: [] }));
        if (vehiclesList.length === 0) alert("Không tìm thấy xe nào rảnh.");
    } catch (err) {
        console.error(err);
        if (err.response?.data?.message) alert(err.response.data.message);
        else alert("Lỗi hệ thống.");
    } finally { setLoadingVehicles(prev => ({ ...prev, [index]: false })); }
  };

  // --- HANDLERS ---
  const handleViewDetails = async (contractId) => {
    try {
      const contractRes = await api.get(`/rentalcontracts/${contractId}`);
      setSelectedContract(contractRes.data);
      try {
        const paymentsRes = await api.get(`/rentalcontracts/${contractId}/payments`);
        setContractPayments(paymentsRes.data);
      } catch (e) { setContractPayments([]); }
      setOpenDetailDialog(true);
    } catch { alert('Lỗi tải chi tiết'); }
  };
  const handleCompleteContract = async (id) => { if (!window.confirm('Xác nhận hoàn thành?')) return; try { await api.put(`/rentalcontracts/${id}/complete`); alert('Thành công!'); setOpenDetailDialog(false); loadContracts(); } catch (err) { alert('Lỗi'); } };
  const handleCancelContract = async (id) => { 
    if (!window.confirm('Bạn có chắc chắn muốn hủy hợp đồng này? Hành động này không thể hoàn tác!')) return; 
    try { 
        await api.put(`/rentalcontracts/${id}/cancel`); 
        alert('Đã hủy hợp đồng thành công!'); 
        loadContracts(); // Reload danh sách
    } catch (err) { 
        alert(err.response?.data?.message || 'Lỗi khi hủy hợp đồng'); 
    } 
};

  // --- FORM HANDLERS ---
  const handleChange = (e) => { setFormData(prev => ({ ...prev, [e.target.name]: e.target.value })); };

  // Logic: Chọn 1 địa điểm -> Gán cho cả Nhận và Trả
  const handleUnifiedLocationChange = (e) => {
      const value = e.target.value;
      setFormData(prev => ({
          ...prev,
          pickupLocation: value,
          returnLocation: value
      }));
  };

  const handleDetailChange = (index, field, value) => {
    const newDetails = formData.contractDetails.map((detail, i) => {
        if (i === index) return { ...detail, [field]: value };
        return detail;
    });
    setFormData(prev => ({ ...prev, contractDetails: newDetails }));
    if (field === 'vehicleTypeId') {
        setAvailableVehiclesMap(prev => { const n = { ...prev }; delete n[index]; return n; });
        setSelectedVehiclesMap(prev => { const n = { ...prev }; delete n[index]; return n; });
    }
  };

  const handleSelectVehicle = (index, vehicleId) => {
      setSelectedVehiclesMap(prev => {
          const currentList = prev[index] || [];
          const newList = currentList.includes(vehicleId) ? currentList.filter(id => id !== vehicleId) : [...currentList, vehicleId];
          const newDetails = formData.contractDetails.map((detail, i) => {
              if (i === index) return { ...detail, quantity: newList.length };
              return detail;
          });
          setFormData(prev => ({ ...prev, contractDetails: newDetails }));
          return { ...prev, [index]: newList };
      });
  };

  const addDetail = () => { setFormData(prev => ({ ...prev, contractDetails: [...prev.contractDetails, { vehicleTypeId: '', quantity: 1 }] })); };
  const removeDetail = (index) => {
    const newDetails = formData.contractDetails.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, contractDetails: newDetails }));
    setAvailableVehiclesMap(prev => { const n = { ...prev }; delete n[index]; return n; });
    setSelectedVehiclesMap(prev => { const n = { ...prev }; delete n[index]; return n; });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (useManualSelection) {
        for (let i = 0; i < formData.contractDetails.length; i++) {
            const selected = selectedVehiclesMap[i] || [];
            if (selected.length === 0) { alert(`Vui lòng chọn ít nhất 1 xe cho dòng số ${i + 1}`); return; }
        }
    }
    try {
      const payload = {
          ...formData,
          customerId: parseInt(formData.customerId),
          sourceBookingIds: addedBookingIds, 
          contractDetails: formData.contractDetails.map((detail, index) => ({
              vehicleTypeId: parseInt(detail.vehicleTypeId),
              quantity: parseInt(detail.quantity), 
              specificVehicleIds: useManualSelection ? (selectedVehiclesMap[index] || []) : null
          }))
      };
      await api.post('/rentalcontracts', payload);
      alert('Tạo hợp đồng thành công');
      setOpenDialog(false);
      resetForm();
      loadContracts();
    } catch (err) { alert(err.response?.data?.message || 'Lỗi tạo hợp đồng'); }
  };

  const resetForm = () => {
    setFormData({ customerId: '', startDate: '', endDate: '', pickupLocation: '', returnLocation: '', paymentMethod: 'Tiền mặt', notes: '', contractDetails: [{ vehicleTypeId: '', quantity: 1 }] });
    setUseManualSelection(false);
    setAvailableVehiclesMap({});
    setSelectedVehiclesMap({});
    setPendingBookings([]);
    setAddedBookingIds([]); // FIX: Đảm bảo Added IDs được reset
  };

  const formatDate = (d) => { try { return format(new Date(d), 'dd/MM/yyyy'); } catch { return d; } };
  const formatDateTime = (d) => { try { return format(new Date(d), 'dd/MM/yyyy HH:mm'); } catch { return d; } };
  const getStatusConfig = (status) => { switch (status) { case 'Active': return { label: 'Đang thuê', color: COLORS.success, bg: COLORS.successBg, icon: <CheckCircleIcon fontSize="small"/> }; case 'Completed': return { label: 'Hoàn thành', color: COLORS.info, bg: COLORS.infoBg, icon: <CheckCircleIcon fontSize="small"/> }; case 'Cancelled': return { label: 'Đã hủy', color: COLORS.error, bg: COLORS.errorBg, icon: <CancelIcon fontSize="small"/> }; default: return { label: status, color: COLORS.secondary, bg: '#F4F7FE', icon: <DescriptionIcon fontSize="small"/> }; } };

  return (
    <Container maxWidth="xl" sx={{ mt: 5, mb: 8 }}>
      <Fade in={true} timeout={800}>
        <Box>
            {/* HEADER & TABLE */}
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box><Typography variant="h4" sx={{ fontWeight: 800, color: COLORS.textDark }}>Quản lý hợp đồng</Typography><Typography variant="body1" sx={{ color: COLORS.secondary, mt: 1 }}>Theo dõi hợp đồng, thanh toán và trạng thái thuê xe</Typography></Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)} sx={{ bgcolor: COLORS.primary, borderRadius: '12px', fontWeight: 600 }}>Tạo hợp đồng mới</Button>
            </Box>

            <Paper elevation={0} sx={{ width: '100%', overflow: 'hidden', borderRadius: '20px', border: `1px solid ${COLORS.borderColor}`, boxShadow: '0px 20px 50px rgba(0, 0, 0, 0.05)' }}>
                <TableContainer sx={{ maxHeight: 650 }}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>{['Số HĐ', 'Khách hàng', 'Ngày bắt đầu', 'Ngày kết thúc', 'Tổng tiền', 'Trạng thái', 'Thao tác'].map((head, index) => (<TableCell key={head} align={index === 4 ? 'right' : index === 5 || index === 6 ? 'center' : 'left'} sx={{ bgcolor: COLORS.tableHeader, color: COLORS.secondary, fontWeight: 700, borderBottom: `1px solid ${COLORS.borderColor}`, py: 2 }}>{head}</TableCell>))}</TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? <TableRow><TableCell colSpan={7} align="center" sx={{ py: 5 }}><CircularProgress /></TableCell></TableRow> : contracts.length === 0 ? <TableRow><TableCell colSpan={7} align="center" sx={{ py: 8 }}><Typography color="textSecondary">Chưa có hợp đồng nào</Typography></TableCell></TableRow> : contracts.map((contract) => (
                                <TableRow key={contract.contractId} hover>
                                    <TableCell sx={{ fontWeight: 600, color: COLORS.primary }}>{contract.contractNumber}</TableCell>
                                    <TableCell><Box><Typography variant="body2" fontWeight={600} color={COLORS.textDark}>{contract.customerName}</Typography><Typography variant="caption" color={COLORS.secondary}>{contract.customerPhone}</Typography></Box></TableCell>
                                    <TableCell>{formatDate(contract.startDate)}</TableCell>
                                    <TableCell>{formatDate(contract.endDate)}</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700, color: COLORS.textDark }}>{contract.totalAmount.toLocaleString('vi-VN')}</TableCell>
                                    <TableCell align="center"><Chip icon={getStatusConfig(contract.contractStatus).icon} label={getStatusConfig(contract.contractStatus).label} size="small" sx={{ bgcolor: getStatusConfig(contract.contractStatus).bg, color: getStatusConfig(contract.contractStatus).color, fontWeight: 700, borderRadius: '8px' }} /></TableCell>
                                    <TableCell align="center">
    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
        <Tooltip title="Xem chi tiết">
            <IconButton 
                size="small" 
                onClick={() => handleViewDetails(contract.contractId)} 
                sx={{ color: COLORS.info, bgcolor: 'rgba(51, 153, 255, 0.1)' }}
            >
                <VisibilityIcon fontSize="small" />
            </IconButton>
        </Tooltip>
        
        {contract.contractStatus === 'Active' && (
            <Tooltip title="Hủy hợp đồng">
                <IconButton 
                    size="small" 
                    onClick={() => handleCancelContract(contract.contractId)} 
                    sx={{ color: COLORS.error, bgcolor: COLORS.errorBg }}
                >
                    <CancelIcon fontSize="small" />
                </IconButton>
            </Tooltip>
        )}
    </Box>
</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* DIALOG TẠO HỢP ĐỒNG */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="lg" fullWidth PaperProps={{ sx: { borderRadius: '24px' } }}>
                <DialogTitle sx={{ borderBottom: `1px solid ${COLORS.borderColor}`, p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: COLORS.textDark }}>Tạo hợp đồng thuê xe mới</Typography>
                </DialogTitle>
                <form onSubmit={handleSubmit}>
                    <DialogContent sx={{ p: 4 }}>
                        <Grid container spacing={3}>
                            <Grid item xs={12}><Typography variant="subtitle2" sx={{ color: COLORS.secondary, textTransform: 'uppercase' }}>Thông tin chung</Typography></Grid>
                            <Grid item xs={12}>
                                <TextField select fullWidth label="Khách hàng" name="customerId" value={formData.customerId} onChange={handleChange} required sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}>
                                    {customers.map((customer) => <MenuItem key={customer.customerId} value={customer.customerId}>{customer.fullName} - {customer.phone}</MenuItem>)}
                                </TextField>
                            </Grid>

                            {/* gợi ý booking*/}
                            {pendingBookings.length > 0 && (
                                <Grid item xs={12}>
                                    <Fade in={true}>
                                        <Box sx={{ p: 2, bgcolor: '#FFF8E1', borderRadius: '12px', border: '1px dashed #FFC107' }}>
                                            <Typography variant="subtitle2" color="warning.main" sx={{ display: 'flex', alignItems: 'center', mb: 1, fontWeight: 700 }}>
                                                <AutoAwesomeIcon fontSize="small" sx={{ mr: 1 }} /> 
                                                Tìm thấy {pendingBookings.length} yêu cầu đặt xe đã được duyệt. Bấm để thêm:
                                            </Typography>
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                                {pendingBookings.map(booking => (
                                                    <Chip 
                                                        key={booking.bookingId}
                                                        label={`#${booking.bookingId}: ${booking.vehicleTypeName} ${booking.brand ? `(${booking.brand})` : ''} - ${formatDate(booking.desiredFrom)}`}
                                                        onClick={() => handleImportBooking(booking)}
                                                        color="warning" variant="outlined" icon={<PlaylistAddIcon />}
                                                        sx={{ cursor: 'pointer', bgcolor: 'white', fontWeight: 600 }}
                                                    />
                                                ))}
                                            </Box>
                                        </Box>
                                    </Fade>
                                </Grid>
                            )}

                            <Grid item xs={12} md={6}><TextField fullWidth label="Ngày bắt đầu" name="startDate" type="datetime-local" value={formData.startDate} onChange={handleChange} InputLabelProps={{ shrink: true }} required sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }} /></Grid>
                            <Grid item xs={12} md={6}><TextField fullWidth label="Ngày kết thúc" name="endDate" type="datetime-local" value={formData.endDate} onChange={handleChange} InputLabelProps={{ shrink: true }} required sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }} /></Grid>
                            
                            <Grid item xs={12}>
                                <TextField 
                                    select fullWidth label="Địa điểm giao/nhận xe" 
                                    value={formData.pickupLocation} onChange={handleUnifiedLocationChange} required 
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                    InputProps={{ startAdornment: <InputAdornment position="start"><LocationOnIcon sx={{ color: COLORS.primary }} /></InputAdornment> }}
                                >
                                    {OFFICE_LOCATIONS.map((loc, i) => <MenuItem key={i} value={loc}>{loc}</MenuItem>)}
                                </TextField>
                            </Grid>
                            
                            <Grid item xs={12}><TextField select fullWidth label="Phương thức thanh toán" name="paymentMethod" value={formData.paymentMethod} onChange={handleChange} required sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}><MenuItem value="Tiền mặt">Tiền mặt</MenuItem><MenuItem value="Chuyển khoản">Chuyển khoản</MenuItem><MenuItem value="Thẻ">Thẻ</MenuItem></TextField></Grid>

                            <Grid item xs={12}>
                                <Divider sx={{ my: 1 }} />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, mb: 2 }}>
                                    <Typography variant="subtitle2" sx={{ color: COLORS.secondary, textTransform: 'uppercase' }}>Chi tiết xe thuê</Typography>
                                    <Box>
                                        <FormControlLabel control={<Checkbox checked={useManualSelection} onChange={(e) => setUseManualSelection(e.target.checked)} />} label={<Typography variant="body2" fontWeight={600}>Chọn xe cụ thể (Thủ công)</Typography>} />
                                        <Button size="small" startIcon={<AddIcon />} onClick={addDetail} sx={{ ml: 2 }}>Thêm dòng xe</Button>
                                    </Box>
                                </Box>

                                {formData.contractDetails.map((detail, index) => (
                                    <Paper key={index} variant="outlined" sx={{ p: 2, mb: 2, borderRadius: '16px', bgcolor: '#F8F9FA', borderColor: COLORS.borderColor }}>
                                        <Grid container spacing={2} alignItems="center">
                                            <Grid item xs={1}><Avatar sx={{ width: 32, height: 32, bgcolor: COLORS.primary, fontSize: '0.8rem' }}>{index + 1}</Avatar></Grid>
                                            <Grid item xs={useManualSelection ? 4 : 6}>
                                                <TextField select label="Loại xe" value={detail.vehicleTypeId} onChange={(e) => handleDetailChange(index, 'vehicleTypeId', e.target.value)} required size="small" fullWidth sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px', bgcolor: '#fff' } }}>
                                                    {vehicleTypes.map((type) => <MenuItem key={type.vehicleTypeId} value={type.vehicleTypeId}>{type.name} ({type.capacity} chỗ)</MenuItem>)}
                                                </TextField>
                                            </Grid>
                                            {useManualSelection ? (
                                                <>
                                                    <Grid item xs={2}><Button variant="outlined" size="small" fullWidth onClick={() => loadAvailableVehicles(index)} disabled={!detail.vehicleTypeId || loadingVehicles[index]}>{loadingVehicles[index] ? <CircularProgress size={16}/> : "Tìm xe"}</Button></Grid>
                                                    <Grid item xs={12}>
                                                        {availableVehiclesMap[index] && availableVehiclesMap[index].length > 0 ? (
                                                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                                                                {availableVehiclesMap[index].map(vehicle => (
                                                                    <Chip key={vehicle.vehicleId} label={`${vehicle.licensePlate} (${vehicle.brand})`} onClick={() => handleSelectVehicle(index, vehicle.vehicleId)} color={(selectedVehiclesMap[index] || []).includes(vehicle.vehicleId) ? "primary" : "default"} variant={(selectedVehiclesMap[index] || []).includes(vehicle.vehicleId) ? "filled" : "outlined"} sx={{ cursor: 'pointer', fontWeight: 600 }} />
                                                                ))}
                                                            </Box>
                                                        ) : <Typography variant="caption" sx={{ ml: 1 }}>Chọn loại xe & ngày để tải danh sách.</Typography>}
                                                    </Grid>
                                                </>
                                            ) : (
                                                <Grid item xs={3}><TextField label="Số lượng" type="number" value={detail.quantity} onChange={(e) => handleDetailChange(index, 'quantity', parseInt(e.target.value))} inputProps={{ min: 1 }} required size="small" fullWidth sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px', bgcolor: '#fff' } }} /></Grid>
                                            )}
                                            <Grid item xs={1} sx={{ textAlign: 'right' }}>{formData.contractDetails.length > 1 && <IconButton color="error" onClick={() => removeDetail(index)} size="small"><DeleteIcon /></IconButton>}</Grid>
                                        </Grid>
                                    </Paper>
                                ))}
                            </Grid>
                            <Grid item xs={12}><TextField fullWidth label="Ghi chú" name="notes" value={formData.notes} onChange={handleChange} multiline rows={3} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }} /></Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions sx={{ px: 4, pb: 3, pt: 2, borderTop: `1px solid ${COLORS.borderColor}` }}>
                        <Button onClick={() => setOpenDialog(false)} sx={{ color: COLORS.secondary }}>Hủy</Button>
                        <Button type="submit" variant="contained" sx={{ bgcolor: COLORS.primary }}>Tạo hợp đồng</Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* Detail Dialog */}
            <Dialog open={openDetailDialog} onClose={() => setOpenDetailDialog(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: '24px' } }}>
                <DialogTitle sx={{ borderBottom: `1px solid ${COLORS.borderColor}`, p: 3 }}><Box sx={{ display: 'flex', alignItems: 'center' }}><DescriptionIcon sx={{ color: COLORS.primary, mr: 1.5 }} /><Typography variant="h6" sx={{ fontWeight: 800, color: COLORS.textDark }}>Chi tiết hợp đồng #{selectedContract?.contractNumber}</Typography></Box></DialogTitle>
                <DialogContent sx={{ p: 4 }}>
                    {selectedContract && (
                        <Grid container spacing={4}>
                             <Grid item xs={12} md={6}>
                                <Box sx={{ mb: 3 }}><Typography variant="subtitle2" color="textSecondary" gutterBottom>TRẠNG THÁI</Typography><Chip label={getStatusConfig(selectedContract.contractStatus).label} icon={getStatusConfig(selectedContract.contractStatus).icon} sx={{ bgcolor: getStatusConfig(selectedContract.contractStatus).bg, color: getStatusConfig(selectedContract.contractStatus).color, fontWeight: 700 }} /></Box>
                                <Box sx={{ mb: 3 }}><Typography variant="subtitle2" color="textSecondary" gutterBottom>KHÁCH HÀNG</Typography><Typography variant="body1" fontWeight={600}>{selectedContract.customer?.fullName}</Typography></Box>
                                <Box><Typography variant="subtitle2" color="textSecondary" gutterBottom>ĐỊA ĐIỂM</Typography><Typography variant="body2">Giao/Nhận: {selectedContract.pickupLocation}</Typography></Box>
                             </Grid>
                             <Grid item xs={12} md={6}>
                                <Box sx={{ mb: 3 }}><Typography variant="subtitle2" color="textSecondary" gutterBottom>XE THUÊ</Typography>{selectedContract.contractDetails?.map((d,i)=><Typography key={i} variant="body2" fontWeight={600}>- {d.vehicle?.vehicleType?.name} ({d.vehicle?.licensePlate})</Typography>)}</Box>
                                <Box><Typography variant="subtitle2" color="textSecondary" gutterBottom>THANH TOÁN</Typography><Typography variant="h5" fontWeight={700} color={COLORS.primary}>{selectedContract.totalAmount?.toLocaleString()} VND</Typography></Box>
                             </Grid>
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 4, pb: 3 }}><Button onClick={() => setOpenDetailDialog(false)}>Đóng</Button>{selectedContract?.contractStatus === 'Active' && <Button onClick={() => handleCompleteContract(selectedContract.contractId)} variant="contained" color="success">Hoàn thành</Button>}</DialogActions>
            </Dialog>
        </Box>
      </Fade>
    </Container>
  );
}

export default ContractManagement;