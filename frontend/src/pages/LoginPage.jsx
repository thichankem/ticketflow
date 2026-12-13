import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { Icon } from '../components/ui/Icon';
import { PasswordInput } from '../components/common/FormControls';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, login, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchParams = new URLSearchParams(location.search);
  const redirectParam = searchParams.get('redirect');

  const redirectAfterLogin = (userRole) => {
    const role = (userRole || '').toUpperCase();
    const safeRedirect = redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//') ? redirectParam : null;

    if (role === 'ADMIN') {
      const canUseRedirect = safeRedirect && (safeRedirect.startsWith('/admin') || safeRedirect.startsWith('/profile') || safeRedirect.startsWith('/notifications'));
      navigate(canUseRedirect ? safeRedirect : '/admin', { replace: true });
      return;
    }

    if (role === 'ORGANIZER') {
      const canUseRedirect = safeRedirect && (safeRedirect.startsWith('/organizer') || safeRedirect.startsWith('/profile') || safeRedirect.startsWith('/notifications'));
      navigate(canUseRedirect ? safeRedirect : '/organizer', { replace: true });
      return;
    }

    navigate(safeRedirect && !safeRedirect.startsWith('/login') ? safeRedirect : '/', { replace: true });
  };

  useEffect(() => {
    if (user && !authLoading) {
      redirectAfterLogin(user.role);
    }
  }, [user, authLoading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const res = await login(email, password);
      toast.success('Đăng nhập thành công! Chào mừng trở lại.', 'Đăng nhập');
      redirectAfterLogin(res?.user?.role);
    } catch (err) {
      setError(err.message || 'Đăng nhập không thành công. Vui lòng kiểm tra lại thông tin.');
      toast.error(err.message || 'Đăng nhập không thành công.', 'Đăng nhập');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-shell">
      <div className="card auth-card">
        <div className="auth-card-header">
          <h1 className="panel-title">{t('auth.login_title', 'Đăng Nhập')}</h1>
        </div>

        {redirectParam && (
          <div className="alert alert-info mb-3 flex items-center gap-2">
            <Icon name="info" size="xs" ariaHidden />
            <span>Vui lòng đăng nhập tài khoản để tiếp tục.</span>
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            <Icon name="alert-circle" size="sm" ariaHidden />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} aria-label="Biểu mẫu đăng nhập">
          <div className="form-group">
            <label htmlFor="email">{t('auth.email_label', 'Địa Chỉ Email')}</label>
            <input
              id="email"
              type="email"
              className="input"
              required
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck="false"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">{t('auth.password_label', 'Mật Khẩu')}</label>
            <PasswordInput
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block auth-submit-btn" disabled={loading}>
            {loading ? (
              <span className="inline-flex items-center justify-center gap-2">
                <span className="spinner spinner-sm" aria-hidden="true" />
                <span>{t('auth.logging_in', 'Đang Đăng Nhập...')}</span>
              </span>
            ) : (
              <span className="inline-flex items-center justify-center gap-2">
                <span>{t('auth.login_btn', 'Đăng Nhập')}</span>
                <span aria-hidden="true">&rarr;</span>
              </span>
            )}
          </button>
        </form>

        <p className="note auth-switch-note">
          {t('auth.no_account', 'Chưa có tài khoản?')}{' '}
          <Link to={redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : '/register'}>
            {t('auth.register_now', 'Đăng ký tài khoản mới')}
          </Link>
        </p>
      </div>
    </section>
  );
};

export default LoginPage;
