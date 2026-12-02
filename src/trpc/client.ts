import { AppRouter } from "@/server/api/root";
import { routerType } from "@trpc/client";
import { createTRPCContext } from "@trpc/tanstack-react-query";

// Cria a integração entre tRPC e TanStack Query.
// Disponibiliza o Provider e os hooks utilizados pelos componentes React.
export const { TRPCProvider, useTRPC, useTRPCClient } = createTRPCContext({
  // Informa ao cliente a estrutura da API definida no backend.
  // Isso permite inferir os tipos das procedures, inputs e outputs.
  router: routerType<AppRouter>(),
});
