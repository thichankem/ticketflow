import React from 'react';
import { useToast } from '../context/ToastContext';
import { OrganizerPostsTab } from '../components/organizer/OrganizerPostsTab';
import { Icon } from '../components/ui/Icon';

export const OrganizerNewsPage = () => {
  const toast = useToast();

  const notify = (msg, type = 'success', title = 'Tin Tức Ban Tổ Chức') => {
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
      </div>

      <OrganizerPostsTab notify={notify} />
    </section>
  );
};

export default OrganizerNewsPage;
