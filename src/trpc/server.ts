import "server-only";
import { makeQueryClient } from "./query-client";
import { cache } from "react";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { appRouter } from "@/server/api/root";

// Garante uma instância de QueryClient reutilizável durante
// a renderização da requisição, sem compartilhar o cache entre requisições.
export const getQueryClient = cache(makeQueryClient);

// Cria um proxy tipado para acessar as procedures do tRPC
// diretamente no servidor, sem realizar uma chamada HTTP.
export const trpc = createTRPCOptionsProxy({
  router: appRouter,
  ctx: {},
  queryClient: getQueryClient,
});
