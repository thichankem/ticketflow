import React from 'react';
import { useNotify } from '../context/ToastContext';
import { OrganizerPostsTab } from '../components/organizer/OrganizerPostsTab';
import { PageHeader } from '../components/common/PageHeader';

export const OrganizerNewsPage = () => {
  const notify = useNotify('Tin Tức Ban Tổ Chức');

  return (
    <section className="container py-md stack">
      <PageHeader
        icon="newspaper"
        title="Quản Lý Tin Tức & Thông Báo"
      />

      <OrganizerPostsTab notify={notify} />
    </section>
  );
};

export default OrganizerNewsPage;
