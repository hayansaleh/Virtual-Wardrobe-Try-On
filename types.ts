export enum ClothingCategory {
  TOPS = 'Tops',
  BOTTOMS = 'Bottoms',
  SHOES = 'Shoes',
  DRESS = 'Dress',
  BIKINI = 'Bikini',
  SLEEPWEAR = 'Sleep wear',
  LINGERIE = 'Lingerie',
  CUSTOM = 'Custom',
}

export interface ClothingItem {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  category: ClothingCategory;
}

export interface SelectedClothes {
  top: ClothingItem | null;
  bottom: ClothingItem | null;
  shoes: ClothingItem | null;
  dress: ClothingItem | null;
  bikini: ClothingItem | null;
  sleepwear: ClothingItem | null;
  lingerie: ClothingItem | null;
}
