"use client";

import { createContext, useContext } from "react";
import type { Product } from "@/config/products";

const ProductsContext = createContext<Product[]>([]);
export const useProducts = () => useContext(ProductsContext);

export function ProductsProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  return <ProductsContext.Provider value={products}>{children}</ProductsContext.Provider>;
}
