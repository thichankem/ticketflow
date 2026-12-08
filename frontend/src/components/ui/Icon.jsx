import React from 'react';
import {
  HomeIcon,
  CompassIcon,
  CalendarIcon,
  ClockIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  CloseIcon,
  UserIcon,
  LogoutIcon,
  DashboardIcon,
} from './icons/navigation';

import {
  SearchIcon,
  FilterIcon,
  PlusIcon,
  EditIcon,
  TrashIcon,
  RefreshIcon,
  DownloadIcon,
  UploadCloudIcon,
  ImageIcon,
  ShareIcon,
  EyeIcon,
  EyeOffIcon,
  HeartIcon,
  ExternalLinkIcon,
  CopyIcon,
  StarIcon,
} from './icons/actions';

import {
  TicketIcon,
  TicketCheckIcon,
  CreditCardIcon,
  ReceiptIcon,
  RefundIcon,
  DollarSignIcon,
  PercentIcon,
  TagIcon,
  CrownIcon,
  ZapIcon,
  FileIcon,
  FileTextIcon,
  NewspaperIcon,
} from './icons/commerce';

import {
  MapPinIcon,
  UsersIcon,
  MusicIcon,
  PaletteIcon,
  CpuIcon,
  BriefcaseIcon,
  TrophyIcon,
  StoreIcon,
  BuildingIcon,
  RadioIcon,
} from './icons/events';

import {
  CheckIcon,
  CheckCircleIcon,
  CheckCheckIcon,
  AlertTriangleIcon,
  AlertCircleIcon,
  InfoIcon,
  ShieldIcon,
  LockIcon,
  UnlockIcon,
  CircleIcon,
  BellIcon,
  QrCodeIcon,
  ChartIcon,
  TrendingUpIcon,
  TableIcon,
  LayersIcon,
  MailIcon,
  PhoneIcon,
  HelpCircleIcon,
} from './icons/status';

export const ICON_SIZES = { xs: 14, sm: 16, md: 20, lg: 24, xl: 32, '2xl': 48 };

const ICON_REGISTRY = {
  home: HomeIcon,
  compass: CompassIcon,
  calendar: CalendarIcon,
  events: CalendarIcon,
  clock: ClockIcon,
  time: ClockIcon,
  'chevron-down': ChevronDownIcon,
  'chevron-left': ChevronLeftIcon,
  'chevron-right': ChevronRightIcon,
  'arrow-right': ArrowRightIcon,
  'arrow-left': ArrowLeftIcon,
  'arrow-up': ArrowUpIcon,
  'arrow-down': ArrowDownIcon,
  close: CloseIcon,
  x: CloseIcon,
  user: UserIcon,
  logout: LogoutIcon,
  studio: DashboardIcon,
  search: SearchIcon,
  filter: FilterIcon,
  plus: PlusIcon,
  edit: EditIcon,
  trash: TrashIcon,
  refresh: RefreshIcon,
  download: DownloadIcon,
  upload: UploadCloudIcon,
  image: ImageIcon,
  share: ShareIcon,
  eye: EyeIcon,
  'eye-off': EyeOffIcon,
  heart: HeartIcon,
  'external-link': ExternalLinkIcon,
  copy: CopyIcon,
  ticket: TicketIcon,
  checkin: TicketCheckIcon,
  'credit-card': CreditCardIcon,
  receipt: ReceiptIcon,
  refund: RefundIcon,
  dollar: DollarSignIcon,
  discount: PercentIcon,
  tag: TagIcon,
  promo: TagIcon,
  crown: CrownIcon,
  zap: ZapIcon,
  file: FileIcon,
  'file-text': FileTextIcon,
  pdf: FileTextIcon,
  report: FileTextIcon,
  newspaper: NewspaperIcon,
  news: NewspaperIcon,
  location: MapPinIcon,
  'map-pin': MapPinIcon,
  users: UsersIcon,
  attendees: UsersIcon,
  music: MusicIcon,
  design: PaletteIcon,
  tech: CpuIcon,
  business: BriefcaseIcon,
  sports: TrophyIcon,
  community: CompassIcon,
  store: StoreIcon,
  organizer: StoreIcon,
  building: BuildingIcon,
  radio: RadioIcon,
  announcements: RadioIcon,
  check: CheckIcon,
  'check-circle': CheckCircleIcon,
  'check-check': CheckCheckIcon,
  alert: AlertTriangleIcon,
  warning: AlertTriangleIcon,
  'alert-triangle': AlertTriangleIcon,
  'alert-circle': AlertCircleIcon,
  error: AlertCircleIcon,
  info: InfoIcon,
  shield: ShieldIcon,
  admin: ShieldIcon,
  lock: LockIcon,
  unlock: UnlockIcon,
  circle: CircleIcon,
  bell: BellIcon,
  notifications: BellIcon,
  qr: QrCodeIcon,
  qrcode: QrCodeIcon,
  chart: ChartIcon,
  'trending-up': TrendingUpIcon,
  table: TableIcon,
  layers: LayersIcon,
  mail: MailIcon,
  phone: PhoneIcon,
  star: StarIcon,
};

export const Icon = ({
  name,
  size = 'md',
  className = '',
  color = 'currentColor',
  strokeWidth = 2,
  fill = 'none',
  ariaLabel,
  ariaHidden,
  style,
  ...rest
}) => {
  if (!name) return null;

  const key = String(name).toLowerCase().replace(/_/g, '-').trim();
  const IconGeometry = ICON_REGISTRY[key] || ICON_REGISTRY[key.replace(/\s+/g, '-')] || HelpCircleIcon;

  const pixelSize = typeof size === 'number' ? size : ICON_SIZES[size] || 20;
  const isAriaHidden = ariaHidden !== undefined ? ariaHidden : !ariaLabel;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={pixelSize}
      height={pixelSize}
      fill={fill}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`tf-vector-icon ${className}`}
      aria-hidden={isAriaHidden}
      aria-label={ariaLabel}
      role={isAriaHidden ? 'presentation' : 'img'}
      style={{
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
        ...style,
      }}
      {...rest}
    >
      <IconGeometry />
    </svg>
  );
};

export default Icon;
