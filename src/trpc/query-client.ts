import { QueryClient } from "@tanstack/react-query";

// Cria uma instância do QueryClient responsável por gerenciar
// o cache, as consultas e o estado assíncrono dos dados.
export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Define por 30 segundos o período em que os dados
        // são considerados recentes (fresh) pelo TanStack Query.
        staleTime: 30 * 1000,
      },
    },
  });
}
