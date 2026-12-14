import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { Icon } from '../ui/Icon';
import { PasswordInput } from '../common/FormControls';

export const PasswordChangeCard = ({ changePassword }) => {
  const { t } = useLanguage();
  const toast = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  const hasMinLength = newPassword.length >= 8;
  const hasLetterAndNumber = /(?=.*[a-zA-Z])(?=.*[0-9])/.test(newPassword);
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;
  const isPasswordValid = hasMinLength && hasLetterAndNumber && passwordsMatch;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword) {
      setPasswordError('Vui lòng nhập mật khẩu hiện tại');
      return;
    }
    if (!isPasswordValid) {
      if (!hasMinLength) setPasswordError('Mật khẩu mới phải có tối thiểu 8 ký tự');
      else if (!hasLetterAndNumber) setPasswordError('Mật khẩu mới phải bao gồm cả chữ cái và chữ số');
      else setPasswordError('Mật khẩu xác nhận không trùng khớp');
      return;
    }

    try {
      setPasswordLoading(true);
      const res = await changePassword({ currentPassword, newPassword });
      const successMsg = res?.message || t('profile.password_success', 'Đổi mật khẩu thành công!');
      setPasswordSuccess(successMsg);
      toast.success(successMsg, 'Bảo mật tài khoản');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const errMsg = err.message || 'Đổi mật khẩu thất bại. Vui lòng kiểm tra lại mật khẩu hiện tại.';
      setPasswordError(errMsg);
      toast.error(errMsg, 'Lỗi đổi mật khẩu');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="card profile-card">
      <div className="profile-card-header flex items-center justify-between flex-wrap gap-sm">
        <h2 className="flex items-center gap-2 m-0 font-bold text-lg">
          <Icon name="lock" size="md" ariaHidden className="text-primary" />
          <span>{t('profile.security_info', 'Đổi mật khẩu')}</span>
        </h2>
      </div>

      {passwordSuccess && (
        <div className="alert alert-success flex items-center gap-2 mb-md" role="alert">
          <Icon name="check" size="xs" ariaHidden />
          <span>{passwordSuccess}</span>
        </div>
      )}

      {passwordError && (
        <div className="alert alert-error flex items-center gap-2 mb-md" role="alert">
          <Icon name="alert-circle" size="xs" ariaHidden />
          <span>{passwordError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="current-password">{t('profile.current_password', 'Mật khẩu hiện tại *')}</label>
          <PasswordInput id="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" />
        </div>

        <div className="form-group">
          <label htmlFor="new-password">{t('profile.new_password', 'Mật khẩu mới *')}</label>
          <PasswordInput id="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" />
        </div>

        <div className="form-group">
          <label htmlFor="confirm-password">{t('profile.confirm_password', 'Xác nhận mật khẩu mới *')}</label>
          <PasswordInput id="confirm-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" />
        </div>

        <ul className="pw-requirements-list">
          {[
            [hasMinLength, 'Độ dài tối thiểu 8 ký tự'],
            [hasLetterAndNumber, 'Bao gồm cả chữ cái và chữ số'],
            [passwordsMatch, 'Hai mật khẩu mới trùng khớp'],
          ].map(([ok, label]) => (
            <li key={label} className={`pw-req-item flex items-center gap-2 ${ok ? 'is-valid' : ''}`}>
              <Icon name={ok ? 'check-circle' : 'circle'} size="xs" ariaHidden className={ok ? 'text-good' : 'text-muted'} />
              <span>{label}</span>
            </li>
          ))}
        </ul>

        <div className="profile-actions-row mt-md">
          <button
            type="submit"
            className="btn btn-primary w-full flex items-center justify-center gap-2"
            disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword || !isPasswordValid}
          >
            <Icon name="lock" size={14} ariaHidden />
            <span>{passwordLoading ? t('profile.changing_password_btn', 'Đang cập nhật...') : t('profile.change_password_btn', 'Cập nhật mật khẩu')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default PasswordChangeCard;
