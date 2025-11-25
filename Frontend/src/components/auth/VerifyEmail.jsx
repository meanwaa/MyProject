import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { Container, Paper, Typography, Box, CircularProgress, Button } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';

function VerifyEmail() {
    const [status, setStatus] = useState('loading'); // loading | success | error
    const [message, setMessage] = useState('Đang xác thực tài khoản...');
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const verify = async () => {
            const searchParams = new URLSearchParams(location.search);
            const token = searchParams.get('token');

            if (!token) {
                setStatus('error');
                setMessage('Link xác thực không hợp lệ.');
                return;
            }

            try {

                await api.post('/auth/verify-email', JSON.stringify(token), {
                    headers: { 'Content-Type': 'application/json' }
                });
                
                setStatus('success');
                setMessage('Tài khoản đã được kích hoạt thành công!');
                
                // Tự động chuyển trang sau 5s
                setTimeout(() => navigate('/login'), 5000);
            } catch (err) {
                setStatus('error');
                setMessage(err.response?.data?.message || 'Xác thực thất bại. Vui lòng thử lại.');
            }
        };

        verify();
    }, [location.search, navigate]);

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#F4F7FE' }}>
            <Container maxWidth="xs">
                <Paper elevation={0} sx={{ p: 4, borderRadius: '24px', textAlign: 'center', boxShadow: '0 20px 50px rgba(0,0,0,0.05)' }}>
                    
                    {status === 'loading' && (
                        <>
                            <CircularProgress size={60} sx={{ mb: 2, color: '#4318FF' }} />
                            <Typography variant="h6">Đang xử lý...</Typography>
                        </>
                    )}

                    {status === 'success' && (
                        <>
                            <CheckCircleIcon sx={{ fontSize: 80, color: '#05CD99', mb: 2 }} />
                            <Typography variant="h5" fontWeight="bold" gutterBottom>Thành công!</Typography>
                            <Typography color="textSecondary" paragraph>{message}</Typography>
                            <Button component={Link} to="/login" variant="contained" fullWidth sx={{ mt: 2, bgcolor: '#4318FF', borderRadius: '12px' }}>
                                Đăng nhập ngay
                            </Button>
                        </>
                    )}

                    {status === 'error' && (
                        <>
                            <ErrorIcon sx={{ fontSize: 80, color: '#E03137', mb: 2 }} />
                            <Typography variant="h5" fontWeight="bold" gutterBottom>Lỗi!</Typography>
                            <Typography color="textSecondary" paragraph>{message}</Typography>
                            <Button component={Link} to="/login" variant="outlined" fullWidth sx={{ mt: 2, borderRadius: '12px' }}>
                                Quay về trang chủ
                            </Button>
                        </>
                    )}

                </Paper>
            </Container>
        </Box>
    );
}
export default VerifyEmail;