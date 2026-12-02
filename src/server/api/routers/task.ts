import z from "zod";
import { publicProcedure, router } from "../trpc";
import { TRPCError } from "@trpc/server";

// Define a estrutura de uma tarefa e seus respectivos tipos.
export type Task = {
  id: string;
  titulo: string;
  descricao?: string;
  dataCriacao: number;
};

// Utiliza o objeto global do Node.js para preservar a referência
// do array durante reavaliações do módulo, como pode ocorrer com HMR.
const globalForTasks = globalThis as typeof globalThis & {
  tasks?: Task[];
};

// Inicializa o array somente se ele ainda não existir.
// O operador ??= evita substituir uma lista já existente.
const tasks = (globalForTasks.tasks ??= []);

// Exporta o array para permitir seu compartilhamento em outros módulos.
export { tasks };

export const taskRouter = router({
  // Lista as tarefas utilizando paginação por cursor.
  list: publicProcedure
    .input(
      z.object({
        // Define a quantidade de tarefas retornadas por página.
        // O valor padrão é 5, limitado entre 1 e 20.
        limit: z.number().int().min(1).max(20).default(5),

        // Define a posição inicial da próxima consulta.
        // null ou undefined indicam o início da listagem.
        cursor: z.number().int().min(0).nullish(),
      }),
    )
    .query(({ input }) => {
      const startIndex = input.cursor ?? 0;

      // Retorna somente o intervalo solicitado, sem modificar o array original.
      const items = tasks.slice(startIndex, startIndex + input.limit);

      // Calcula o cursor da próxima página.
      // Se não houver mais tarefas, retorna undefined.
      const nextCursor =
        startIndex + items.length < tasks.length
          ? startIndex + items.length
          : undefined;

      return { items, nextCursor };
    }),

  // Cria uma nova tarefa após validar os dados recebidos.
  create: publicProcedure
    .input(
      z.object({
        titulo: z.string().trim().min(1, "O título é obrigatório"),
        descricao: z.string().optional(),
      }),
    )
    .mutation(({ input }) => {
      // Gera um identificador único e registra a data de criação.
      const task: Task = {
        id: crypto.randomUUID(),
        titulo: input.titulo,
        descricao: input.descricao,
        dataCriacao: Date.now(),
      };

      // Adiciona a nova tarefa ao armazenamento em memória.
      tasks.push(task);

      return task;
    }),

  // Exclui uma tarefa a partir do seu identificador.
  delete: publicProcedure
    .input(
      z.object({
        id: z.uuid(),
      }),
    )
    .mutation(({ input }) => {
      // Localiza a posição da tarefa no array.
      const taskIndex = tasks.findIndex((task) => task.id === input.id);

      // Retorna um erro significativo caso a tarefa não exista.
      if (taskIndex === -1) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Tarefa não encontrada.",
        });
      }

      // Remove a tarefa e captura o registro excluído.
      const [deletedTask] = tasks.splice(taskIndex, 1);

      return deletedTask;
    }),

  // Atualiza os dados de uma tarefa existente.
  update: publicProcedure
    .input(
      z.object({
        id: z.uuid(),
        titulo: z.string().trim().min(1, "O título é obrigatório."),
        descricao: z.string().optional(),
      }),
    )
    .mutation(({ input }) => {
      // Localiza a tarefa que será atualizada.
      const taskIndex = tasks.findIndex((task) => task.id === input.id);

      // Impede a atualização de uma tarefa inexistente.
      if (taskIndex === -1) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Tarefa não encontrada.",
        });
      }

      // Preserva os dados existentes e substitui título e descrição.
      const updatedTask: Task = {
        ...tasks[taskIndex],
        titulo: input.titulo,
        descricao: input.descricao,
      };

      // Substitui a tarefa antiga pela versão atualizada.
      tasks[taskIndex] = updatedTask;

      return updatedTask;
    }),
});
