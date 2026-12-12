import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/client";
import type { Category } from "@/shared/api/types";
export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => apiRequest<{ categories: Category[] }>("/categories", { signal }),
  });
}
