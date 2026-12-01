export interface Category {
  name: string;
  itemCount: number;
  image: string;
}

export interface Product {
  name: string;
  unit: string;
  price: string;
  previousPrice?: string;
  image: string;
}
