"use client";

import type { AppRouter } from "@/server/api/root";
import { TRPCProvider } from "@/trpc/client";
import { makeQueryClient } from "@/trpc/query-client";
import { QueryClientProvider } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink, routerType } from "@trpc/client";
import { useState } from "react";

// Mantém uma referência global ao QueryClient do navegador.
// Isso evita criar uma nova instância a cada renderização.
let browserQueryClient: ReturnType<typeof makeQueryClient>;

function getQueryClient() {
  // Durante a renderização no servidor, cria uma instância
  // independente para evitar compartilhar cache entre requisições.
  if (typeof window === "undefined") {
    return makeQueryClient();
  }

  // No navegador, reutiliza a mesma instância do QueryClient.
  // Se ainda não existir, cria e armazena a primeira instância.
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }

  return browserQueryClient;
}

// Define a URL utilizada pelo cliente tRPC para acessar a API.
function getUrl() {
  // No navegador, utiliza o caminho relativo da própria aplicação.
  if (typeof window !== "undefined") {
    return "/api/trpc";
  }

  // Em produção na Vercel, utiliza o domínio disponibilizado
  // pela variável de ambiente VERCEL_URL.
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}/api/trpc`;
  }

  // Em ambiente local, utiliza o servidor de desenvolvimento.
  return "http://localhost:3000/api/trpc";
}

// Provider responsável por disponibilizar tRPC e TanStack Query
// para todos os componentes descendentes da aplicação.
export function Providers({ children }: { children: React.ReactNode }) {
  // Obtém a instância adequada do QueryClient para o ambiente atual.
  const queryClient = getQueryClient();

  // Cria o cliente tRPC uma única vez durante o ciclo de vida
  // desta instância do Provider.
  const [trpcClient] = useState(() =>
    createTRPCClient({
      // Vincula o cliente à estrutura tipada da API do backend.
      router: routerType<AppRouter>(),

      // Configura a comunicação HTTP entre frontend e backend.
      links: [
        httpBatchLink({
          // Define o endereço do endpoint tRPC.
          // O batch permite agrupar múltiplas operações HTTP.
          url: getUrl(),
        }),
      ],
    }),
  );

  return (
    // Disponibiliza o QueryClient para os hooks do TanStack Query.
    <QueryClientProvider client={queryClient}>
      {/* Disponibiliza o cliente e o contexto tRPC para os componentes. */}
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        {children}
      </TRPCProvider>
    </QueryClientProvider>
  );
}
