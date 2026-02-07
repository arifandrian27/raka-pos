export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  image?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Transaction {
  id: string;
  date: string; // ISO String
  items: CartItem[];
  total: number;
  paymentMethod: 'cash' | 'qris' | 'kasbon';
  status: 'paid' | 'debt'; // Lunas atau Kasbon
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
}

export interface SalesSummary {
  date: string;
  total: number;
}

export interface AIInsight {
  summary: string;
  tips: string[];
}

export interface BusinessSettings {
  businessName: string;
  address: string;
  contact: string;
  email: string;
  cashierName: string;
  cashierId: string;
  footerMessage: string;
}