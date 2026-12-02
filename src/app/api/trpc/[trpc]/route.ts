import { appRouter } from "@/server/api/root";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";

// Handler responsável por receber as requisições HTTP
// e encaminhá-las para o servidor tRPC.
const handler = (req: Request) =>
  fetchRequestHandler({
    // Caminho base utilizado para acessar a API tRPC.
    endpoint: "/api/trpc",

    // Requisição HTTP recebida pelo Next.js.
    req,

    // Router principal que contém todas as procedures disponíveis.
    router: appRouter,

    // Cria o contexto disponibilizado durante a execução
    // das procedures. Atualmente, não existem dados adicionais.
    createContext: () => ({}),
  });

// Expõe o handler para os métodos GET e POST.
// GET é utilizado principalmente em consultas (queries),
// enquanto POST é utilizado principalmente em alterações (mutations).
export { handler as GET, handler as POST };
