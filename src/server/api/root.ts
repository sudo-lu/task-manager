import { taskRouter } from "./routers/task";
import { router } from "./trpc";

// Router principal da aplicação.
// Agrupa os routers específicos em uma única API.
export const appRouter = router({
  // Todas as procedures de tarefas ficam disponíveis
  // dentro do namespace "task".
  task: taskRouter,
});

// Exporta o tipo da API completa.
// O frontend utiliza esse tipo para inferir os inputs,
// outputs e procedures disponíveis, mantendo a tipagem
// compartilhada entre cliente e servidor.
export type AppRouter = typeof appRouter;
