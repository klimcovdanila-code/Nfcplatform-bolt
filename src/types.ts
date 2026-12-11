export type BlockType =
  | 'reviews'
  | 'wifi'
  | 'menu'
  | 'booking'
  | 'tips'
  | 'promos'
  | 'messengers'
  | 'contacts'
  | 'links';

export type ReviewServiceKey = 'yandex' | 'google' | 'twogis';

export interface ReviewsConfig {
  yandex: string;
  google: string;
  twogis: string;
  enabled?: Partial<Record<ReviewServiceKey, boolean>>;
}


export interface WifiConfig {
  networkName: string;
  password: string;
  note?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: string;
  category: string;
}

export interface MenuConfig {
  title: string;
  items: MenuItem[];
}

export interface BookingConfig {
  enabled: boolean;
  phone: string;
  url?: string;
  note: string;
}

export interface TipsConfig {
  enabled: boolean;
  amounts: number[];
  note: string;
  paymentUrl?: string;
}

export interface PromoItem {
  id: string;
  title: string;
  description: string;
  badge?: string;
}

export interface MessengersConfig {
  whatsapp: string;
  telegram: string;
  instagram: string;
  vk: string;
}

export interface ContactsConfig {
  phone: string;
  address: string;
  hours: WorkHour[];
}

export interface WorkHour {
  day: string;
  time: string;
}

export interface LinkItem {
  id: string;
  title: string;
  url: string;
}

export interface LinksConfig {
  items: LinkItem[];
}

export interface Branding {
  name: string;
  tagline: string;
  logoText: string;
  primaryColor: string;
  accentColor: string;
  style: 'light' | 'dark';
  backgroundTheme?: 'plain' | 'aurora' | 'sunset' | 'snow';
  logoImage?: string;
  logoSize?: number;
}

export interface NfcTag {
  id: string;
  label: string;
  code: string;
  status: 'active' | 'inactive' | 'ordered';
  scans: number;
  lastScan?: string;
}

export interface Venue {
  id: string;
  name: string;
  type: string;
  slug: string;
  template: string;
  branding: Branding;
  blocks: Record<BlockType, boolean>;
  reviews: ReviewsConfig;
  wifi: WifiConfig;
  menu: MenuConfig;
  booking: BookingConfig;
  tips: TipsConfig;
  promos: PromoItem[];
  messengers: MessengersConfig;
  contacts: ContactsConfig;
  links: LinksConfig;
  nfcTags: NfcTag[];
  views: number;
  createdAt: string;
}
