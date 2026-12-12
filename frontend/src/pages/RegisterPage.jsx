import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { Icon } from '../components/ui/Icon';
import { BrandMark } from '../components/ui/BrandLogo';
import { PasswordInput } from '../components/common/FormControls';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchParams = new URLSearchParams(location.search);
  const redirectParam = searchParams.get('redirect');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      await register(name, email, password, 'ATTENDEE');
      toast.success('Đăng ký tài khoản thành công! Chào mừng bạn gia nhập Ticketflow.', 'Đăng ký');
      if (redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
        navigate(redirectParam, { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Đăng ký tài khoản không thành công.');
      toast.error(err.message || 'Đăng ký tài khoản không thành công.', 'Đăng ký');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-shell">
      <div className="card auth-card">
        <div className="auth-card-header">
          <div className="auth-brand-emblem">
            <BrandMark size={42} />
          </div>
          <h1 className="panel-title">{t('auth.register_title', 'Đăng Ký')}</h1>
          <p className="auth-card-subtitle">
            Tạo tài khoản miễn phí để đặt vé nhanh, lưu mã QR và nhận thông báo mở bán sớm.
          </p>
        </div>

        {error && (
          <div className="alert alert-error">
            <Icon name="alert-circle" size="sm" ariaHidden />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} aria-label="Biểu mẫu đăng ký">
          <div className="form-group">
            <label htmlFor="regName">{t('auth.fullname_label', 'Họ và Tên *')}</label>
            <input
              id="regName"
              type="text"
              className="input"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nguyễn Văn A"
            />
          </div>

          <div className="form-group">
            <label htmlFor="regEmail">{t('auth.email_label', 'Địa Chỉ Email *')}</label>
            <input
              id="regEmail"
              type="email"
              className="input"
              required
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck="false"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="regPassword">{t('auth.password_label', 'Mật Khẩu *')}</label>
            <PasswordInput
              id="regPassword"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              autoComplete="new-password"
              placeholder="Tối thiểu 8 ký tự"
            />
            <p className="auth-password-hint">
              <Icon name="info" size="xs" ariaHidden />
              <span>Mật khẩu tối thiểu 8 ký tự, khuyến nghị có cả chữ cái và số</span>
            </p>
          </div>

          <button type="submit" className="btn btn-primary btn-block auth-submit-btn" disabled={loading}>
            {loading ? (
              <span className="inline-flex items-center justify-center gap-2">
                <span className="spinner spinner-sm" aria-hidden="true" />
                <span>{t('auth.registering', 'Đang Tạo Tài Khoản...')}</span>
              </span>
            ) : (
              <span className="inline-flex items-center justify-center gap-2">
                <span>{t('auth.register_submit', 'Hoàn Tất Đăng Ký')}</span>
                <span aria-hidden="true">&rarr;</span>
              </span>
            )}
          </button>
        </form>

        <p className="note auth-switch-note">
          {t('auth.have_account', 'Đã có tài khoản?')}{' '}
          <Link to={redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : '/login'}>
            {t('nav.login', 'Đăng nhập')}
          </Link>
        </p>
      </div>
    </section>
  );
};

export default RegisterPage;
