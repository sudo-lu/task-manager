import { getQueryClient, trpc } from "@/trpc/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import TaskManager from "./task-manager";

// Força a renderização dinâmica no servidor a cada requisição.
// Isso é importante porque as tarefas ficam armazenadas em memória
// e podem mudar durante a execução da aplicação.
export const dynamic = "force-dynamic";

// Página principal da aplicação.
// Por ser um Server Component, pode buscar os dados diretamente
// no servidor antes de entregar a interface ao navegador.
export default async function Home() {
  // Obtém o QueryClient utilizado durante a renderização no servidor.
  const queryClient = getQueryClient();

  // Executa antecipadamente a primeira consulta da lista de tarefas.
  // O resultado fica armazenado no cache do TanStack Query.
  await queryClient
    .infiniteQuery(
      trpc.task.list.infiniteQueryOptions(
        {
          // Define o número de tarefas retornadas por página.
          limit: 5,
        },
        {
          // Informa ao TanStack Query como obter o cursor
          // necessário para buscar a próxima página.
          getNextPageParam: (lastPage) => lastPage.nextCursor,
        },
      ),
    )
    // Evita que uma falha no prefetch interrompa a renderização
    // da página. O componente poderá tratar o erro no cliente.
    .catch(() => undefined);

  return (
    // Transfere o cache do servidor para o ambiente do navegador.
    // Assim, o TanStack Query pode reutilizar os dados já carregados.
    <HydrationBoundary state={dehydrate(queryClient)}>
      {/* Componente interativo responsável pela gestão das tarefas. */}
      <TaskManager />
    </HydrationBoundary>
  );
}
