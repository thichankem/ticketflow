import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AttendeeLayout from '../AttendeeLayout';
import OrganizerLayout from '../OrganizerLayout';
import AdminLayout from '../AdminLayout';

/**
 * Selects Attendee, Organizer, or Admin portal chrome for the active user.
 * Enable `allowPublicPreview` on routes supporting `?public=1` guest preview.
 */
export const RolePortalLayout = ({ children, allowPublicPreview = false }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (allowPublicPreview && new URLSearchParams(location.search).get('public') === '1') {
    return <AttendeeLayout forceGuest>{children}</AttendeeLayout>;
  }
  if (user?.role === 'ORGANIZER') return <OrganizerLayout>{children}</OrganizerLayout>;
  if (user?.role === 'ADMIN') return <AdminLayout>{children}</AdminLayout>;
  return <AttendeeLayout>{children}</AttendeeLayout>;
};

export default RolePortalLayout;
