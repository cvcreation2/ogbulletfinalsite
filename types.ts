
export interface Review {
  user: string;
  date: string;
  rating: number;
  comment: string;
  verified?: boolean;
  image?: string;
}

export interface CustomizationOption {
  name: string;
  priceMod: number;
  image?: string;
}

export interface ProductCustomization {
  grips: CustomizationOption[];
  engravings: CustomizationOption[];
  finishes: CustomizationOption[];
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  salePrice?: number;
  rating: number;
  image: string;
  description?: string;
  tag?: string;
  isCustomizable?: boolean;
  customizationOptions?: ProductCustomization;
  reviews?: Review[];
}

export interface CartItem extends Product {
  quantity: number;
  selectedOptions?: {
    grip?: CustomizationOption;
    engraving?: CustomizationOption;
    finish?: CustomizationOption;
  };
  finalPrice?: number;
}

export enum Page {
  Home = 'HOME',
  Shop = 'SHOP',
  Customizer = 'CUSTOM GUN',
  Bitcoin = 'BUY BITCOIN',
  HowToPay = 'HOW TO PAY',
  Contact = 'CONTACT',
  Testimonials = 'TESTIMONIALS',
  Checkout = 'CHECKOUT'
}

export type SortOption = 'PRICE_ASC' | 'PRICE_DESC' | 'RATING' | 'NAME';
