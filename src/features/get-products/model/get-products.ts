import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/client";
import type { Product } from "@/shared/api/types";
interface ProductParams {
  search?: string;
  category?: string;
  featured?: boolean;
  bestSellers?: boolean;
  page?: number;
  limit?: number;
}
export function useProducts(params: ProductParams = {}, enabled = true) {
  return useQuery({
    queryKey: ["products", params],
    enabled,
    queryFn: ({ signal }) => {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== "") query.set(key, String(value));
      });
      return apiRequest<{ products: Product[]; total: number; page: number; totalPages: number }>(
        "/products?" + query, { signal },
      );
    },
  });
}
