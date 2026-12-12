import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { OrganizerPostsTab } from '../components/organizer/OrganizerPostsTab';
import { Icon } from '../components/ui/Icon';

export const OrganizerNewsPage = () => {
  const toast = useToast();
  const [notice, setNotice] = useState(null);

  const notify = (msg, type = 'success', title = 'Tin Tức Ban Tổ Chức') => {
    setNotice({ message: msg, type });
    setTimeout(() => setNotice(null), 2500);
    if (type === 'error') {
      toast.error(msg, title);
    } else if (type === 'warning') {
      toast.warning(msg, title);
    } else {
      toast.success(msg, title);
    }
  };

  return (
    <section className="container py-md stack">
      {notice && (
        <div className={`alert alert-${notice.type} mb-md flex justify-between items-center`}>
          <span>{notice.message}</span>
          <button
            type="button"
            className="btn-close flex items-center justify-center"
            onClick={() => setNotice(null)}
            aria-label="Đóng thông báo"
          >
            <Icon name="x" size="xs" ariaHidden />
          </button>
        </div>
      )}

      <div className="flex justify-between items-center mb-md flex-wrap gap-sm">
        <div>
          <h1 className="text-2xl font-bold m-0 flex items-center gap-xs">
            <Icon name="newspaper" size="lg" ariaHidden className="text-primary mr-1" />
            <span>Quản Lý Tin Tức &amp; Thông Báo</span>
          </h1>
          <p className="text-sm muted m-0 mt-1">
            Soạn bài công bố line-up, lịch trình và cẩm nang check-in. Bài viết gắn sự kiện sẽ tự động đồng bộ lên trang sự kiện và vé của khán giả.
          </p>
        </div>

        <Link
          to="/news"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-sm inline-flex items-center gap-1.5 font-semibold"
        >
          <Icon name="external-link" size="xs" ariaHidden />
          <span>Xem bảng tin công khai</span>
        </Link>
      </div>

      <OrganizerPostsTab notify={notify} />
    </section>
  );
};

export default OrganizerNewsPage;
