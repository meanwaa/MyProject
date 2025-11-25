import React from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Typography,
  IconButton,
  Stack,
  Divider
} from '@mui/material';

// Icons
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import InstagramIcon from '@mui/icons-material/Instagram';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';

// Bảng màu Soft UI 
const COLORS = {
  primary: '#4318FF',
  secondary: '#A3AED0',
  textDark: '#1B2559',
  background: '#FFFFFF',
  hoverBg: '#F4F7FE'
};

function Footer() {
  // Component con cho Tiêu đề cột
  const FooterTitle = ({ children }) => (
    <Typography 
      variant="h6" 
      sx={{ 
        fontWeight: 700, 
        mb: 3, 
        color: COLORS.textDark,
        fontSize: '1.1rem'
      }}
    >
      {children}
    </Typography>
  );

  // Component con cho Link
  const FooterLink = ({ to, children }) => (
    <Link 
      to={to} 
      style={{ textDecoration: 'none' }}
    >
      <Typography 
        variant="body2" 
        sx={{ 
          color: COLORS.secondary, 
          mb: 1.5, 
          fontWeight: 500,
          transition: 'all 0.2s',
          '&:hover': { color: COLORS.primary, transform: 'translateX(5px)' }
        }}
      >
        {children}
      </Typography>
    </Link>
  );

  // Component con cho thông tin liên hệ
  const ContactItem = ({ icon, text }) => (
    <Box sx={{ display: 'flex', alignItems: 'start', mb: 2 }}>
      <Box sx={{ color: COLORS.primary, mr: 1.5, mt: 0.3 }}>
        {icon}
      </Box>
      <Typography variant="body2" sx={{ color: COLORS.secondary, fontWeight: 500, lineHeight: 1.6 }}>
        {text}
      </Typography>
    </Box>
  );

  return (
    <Box 
      component="footer" 
      sx={{ 
        bgcolor: COLORS.background, 
        pt: 8, 
        pb: 4,
        borderTop: '1px solid #E9EDF7', 
        mt: 'auto' 
      }}
    >
      <Container maxWidth="xl">
        <Grid container spacing={5}>
          
          {/* Cột 1: Brand & Social */}
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Box 
                sx={{ 
                  width: 40, height: 40, 
                  bgcolor: COLORS.primary, 
                  borderRadius: '50%', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  mr: 1.5
                }}
              >
                <DirectionsCarIcon sx={{ color: 'white' }} />
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: COLORS.textDark }}>
                SWEP - Car Rental
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: COLORS.secondary, mb: 3, maxWidth: 300, lineHeight: 1.6 }}>
              Giải pháp thuê xe tự lái hàng đầu với trải nghiệm hiện đại, nhanh chóng và minh bạch.
            </Typography>
            <Stack direction="row" spacing={1}>
              {[<FacebookIcon />, <TwitterIcon />, <InstagramIcon />, <LinkedInIcon />].map((icon, index) => (
                <IconButton 
                  key={index}
                  sx={{ 
                    color: COLORS.primary,
                    bgcolor: COLORS.hoverBg,
                    transition: 'all 0.3s',
                    '&:hover': { bgcolor: COLORS.primary, color: 'white', transform: 'translateY(-3px)' }
                  }}
                >
                  {icon}
                </IconButton>
              ))}
            </Stack>
          </Grid>

          {/* Cột 2: Liên kết nhanh */}
          <Grid item xs={12} sm={6} md={2}>
            <FooterTitle>Về chúng tôi</FooterTitle>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <FooterLink to="/">Trang chủ</FooterLink>
              <FooterLink to="/about">Giới thiệu</FooterLink>
              <FooterLink to="/vehicles">Danh sách xe</FooterLink>
              <FooterLink to="/pricing">Bảng giá</FooterLink>
              <FooterLink to="/contact">Liên hệ</FooterLink>
            </Box>
          </Grid>

          {/* Cột 3: Hỗ trợ */}
          <Grid item xs={12} sm={6} md={3}>
            <FooterTitle>Hỗ trợ khách hàng</FooterTitle>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <FooterLink to="/user/dashboard">Tài khoản của tôi</FooterLink>
              <FooterLink to="/terms">Điều khoản sử dụng</FooterLink>
              <FooterLink to="/privacy">Chính sách bảo mật</FooterLink>
              <FooterLink to="/faq">Câu hỏi thường gặp</FooterLink>
              <FooterLink to="/support">Hướng dẫn đặt xe</FooterLink>
            </Box>
          </Grid>

          {/* Cột 4: Liên hệ */}
          <Grid item xs={12} md={3}>
            <FooterTitle>Liên hệ</FooterTitle>
            <ContactItem 
              icon={<LocationOnIcon fontSize="small" />} 
              text="123 Đường Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh" 
            />
            <ContactItem 
              icon={<PhoneIcon fontSize="small" />} 
              text="1900 1234 567 (Hotline 24/7)" 
            />
            <ContactItem 
              icon={<EmailIcon fontSize="small" />} 
              text="support@carrental.com" 
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 4, borderColor: '#E9EDF7' }} />

        {/* Copyright Section */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" sx={{ color: COLORS.secondary }}>
            © 2024 Car Rental System. All Rights Reserved.
          </Typography>
          <Box sx={{ mt: { xs: 2, sm: 0 } }}>
            <Typography variant="caption" sx={{ color: COLORS.secondary, mx: 1, cursor: 'pointer', '&:hover': { color: COLORS.primary } }}>
              Privacy
            </Typography>
            <Typography variant="caption" sx={{ color: COLORS.secondary, mx: 1, cursor: 'pointer', '&:hover': { color: COLORS.primary } }}>
              Terms
            </Typography>
            <Typography variant="caption" sx={{ color: COLORS.secondary, mx: 1, cursor: 'pointer', '&:hover': { color: COLORS.primary } }}>
              Sitemap
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

export default Footer;