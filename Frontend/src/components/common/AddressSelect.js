import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Grid, TextField, MenuItem, CircularProgress } from '@mui/material';

const AddressSelect = ({ onChange, initialValue = '', error }) => {
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);

  // State lưu trữ lựa chọn
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedWard, setSelectedWard] = useState('');
  const [specificAddress, setSpecificAddress] = useState('');

  const [loadingProvinces, setLoadingProvinces] = useState(false);

  // Load danh sách Tỉnh/Thành 
  useEffect(() => {
    const fetchProvinces = async () => {
      setLoadingProvinces(true);
      try {
        const response = await axios.get('https://provinces.open-api.vn/api/?depth=1');
        setProvinces(response.data);
      } catch (error) {
        console.error('Lỗi tải tỉnh thành:', error);
      } finally {
        setLoadingProvinces(false);
      }
    };
    fetchProvinces();
  }, []);

  // Xử lý khi chọn Tỉnh -> Load Quận/Huyện
  const handleProvinceChange = async (e) => {
    const provinceCode = e.target.value;
    const province = provinces.find(p => p.code === provinceCode);
    
    setSelectedProvince(provinceCode);
    setSelectedDistrict('');
    setSelectedWard('');
    setDistricts([]);
    setWards([]);

    try {
      const response = await axios.get(`https://provinces.open-api.vn/api/p/${provinceCode}?depth=2`);
      setDistricts(response.data.districts);
      updateFullAddress(province.name, '', '', specificAddress);
    } catch (error) {
      console.error('Lỗi tải quận huyện:', error);
    }
  };

  // Xử lý khi chọn Quận -> Load Phường/Xã
  const handleDistrictChange = async (e) => {
    const districtCode = e.target.value;
    const district = districts.find(d => d.code === districtCode);
    
    setSelectedDistrict(districtCode);
    setSelectedWard('');
    setWards([]);

    try {
      const response = await axios.get(`https://provinces.open-api.vn/api/d/${districtCode}?depth=2`);
      setWards(response.data.wards);
      
      const provinceName = provinces.find(p => p.code === selectedProvince)?.name;
      updateFullAddress(provinceName, district.name, '', specificAddress);
    } catch (error) {
      console.error('Lỗi tải phường xã:', error);
    }
  };

  // Xử lý khi chọn Phường
  const handleWardChange = (e) => {
    const wardCode = e.target.value;
    const ward = wards.find(w => w.code === wardCode);
    setSelectedWard(wardCode);

    const provinceName = provinces.find(p => p.code === selectedProvince)?.name;
    const districtName = districts.find(d => d.code === selectedDistrict)?.name;
    
    updateFullAddress(provinceName, districtName, ward.name, specificAddress);
  };

  // Xử lý khi nhập số nhà
  const handleSpecificChange = (e) => {
    const val = e.target.value;
    setSpecificAddress(val);

    const provinceName = provinces.find(p => p.code === selectedProvince)?.name;
    const districtName = districts.find(d => d.code === selectedDistrict)?.name;
    const wardName = wards.find(w => w.code === selectedWard)?.name;

    updateFullAddress(provinceName, districtName, wardName, val);
  };

  const updateFullAddress = (province, district, ward, specific) => {
    if (!province) return;
    
    // Format: "Số 123 Đường A, Phường B, Quận C, Tỉnh D"
    let fullAddress = '';
    if (specific) fullAddress += `${specific}, `;
    if (ward) fullAddress += `${ward}, `;
    if (district) fullAddress += `${district}, `;
    if (province) fullAddress += `${province}`;

    onChange(fullAddress); 
  };

  return (
    <Grid container spacing={2}>
      {/* Chọn Tỉnh/Thành */}
      <Grid item xs={12} md={4}>
        <TextField
          select
          fullWidth
          label="Tỉnh / Thành phố"
          value={selectedProvince}
          onChange={handleProvinceChange}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
          InputProps={{
            endAdornment: loadingProvinces && <CircularProgress size={20} sx={{ mr: 2 }} />
          }}
        >
          {provinces.map((p) => (
            <MenuItem key={p.code} value={p.code}>{p.name}</MenuItem>
          ))}
        </TextField>
      </Grid>

      {/* Chọn Quận/Huyện */}
      <Grid item xs={12} md={4}>
        <TextField
          select
          fullWidth
          label="Quận / Huyện"
          value={selectedDistrict}
          onChange={handleDistrictChange}
          disabled={!selectedProvince}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
        >
          {districts.map((d) => (
            <MenuItem key={d.code} value={d.code}>{d.name}</MenuItem>
          ))}
        </TextField>
      </Grid>

      {/* Chọn Phường/Xã */}
      <Grid item xs={12} md={4}>
        <TextField
          select
          fullWidth
          label="Phường / Xã"
          value={selectedWard}
          onChange={handleWardChange}
          disabled={!selectedDistrict}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
        >
          {wards.map((w) => (
            <MenuItem key={w.code} value={w.code}>{w.name}</MenuItem>
          ))}
        </TextField>
      </Grid>

      {/* Nhập số nhà/đường */}
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Số nhà, tên đường"
          placeholder="Ví dụ: 123 Đường Nguyễn Huệ"
          value={specificAddress}
          onChange={handleSpecificChange}
          disabled={!selectedWard}
          error={!!error}
          helperText={error}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
        />
      </Grid>
    </Grid>
  );
};

export default AddressSelect;