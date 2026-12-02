import { initTRPC } from "@trpc/server";

// Inicializa a instância principal do tRPC.
// A partir dela, configuramos routers e procedures da aplicação.
const t = initTRPC.create();

// Disponibiliza a criação de routers.
// Routers agrupam procedures relacionadas em uma estrutura hierárquica.
export const router = t.router;

// Disponibiliza procedures públicas.
// Procedures são os endpoints que podem ser chamados pelo cliente.
// Por enquanto, não existe autenticação ou autorização configurada.
export const publicProcedure = t.procedure;
