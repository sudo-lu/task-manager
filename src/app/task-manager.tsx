"use client";

import { useTRPC } from "@/trpc/client";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import type { SyntheticEvent } from "react";

export default function TaskManager() {
  // Obtém acesso às procedures do tRPC com tipagem automática.
  const trpc = useTRPC();

  // Obtém o QueryClient para controlar o cache das consultas.
  const queryClient = useQueryClient();

  // Estados controlados dos campos do formulário.
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");

  // Mensagens apresentadas ao usuário após operações bem-sucedidas
  // ou quando ocorre algum erro.
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Identifica se o formulário está editando uma tarefa existente.
  // null significa que estamos criando uma nova tarefa.
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  // Armazena o ID da tarefa que está sendo excluída,
  // permitindo exibir o feedback somente no botão correspondente.
  const [deletingTaskId, setdeletingTaskId] = useState<string | null>(null);

  // Controla a exibição do formulário de criação e edição.
  const [showFormTarefa, setShowFormTarefa] = useState(false);

  // Referência ao elemento observado pelo IntersectionObserver.
  // Quando ele entra na área de visualização, buscamos mais tarefas.
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Consulta paginada das tarefas.
  // Cada página retorna até 5 registros e pode informar um cursor
  // para que o TanStack Query solicite a próxima página.
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery(
    trpc.task.list.infiniteQueryOptions(
      {
        limit: 5,
      },
      {
        // Informa como obter o cursor da próxima página
        // a partir do resultado da página atual.
        getNextPageParam: (lastPage) => lastPage.nextCursor,
      },
    ),
  );

  // Implementa o carregamento automático de novas páginas.
  useEffect(() => {
    const element = loadMoreRef.current;

    // Não cria o observador se o elemento não existir,
    // não houver próxima página ou já existir uma busca em andamento.
    if (!element || !hasNextPage || isFetchingNextPage) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        // Quando o elemento observado se aproxima da área visível,
        // solicita a próxima página de tarefas.
        if (entries[0]?.isIntersecting) {
          fetchNextPage();
        }
      },
      {
        // Antecipamos o carregamento em até 200px antes
        // de o usuário alcançar efetivamente o final da lista.
        rootMargin: "200px",
      },
    );

    observer.observe(element);

    // Desconecta o observador quando o efeito é atualizado
    // ou o componente é desmontado.
    return () => {
      observer.disconnect();
    };
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  // Mutation responsável pela criação de tarefas.
  const createTask = useMutation(
    trpc.task.create.mutationOptions({
      // Limpa mensagens anteriores ao iniciar uma operação.
      onMutate: () => {
        setSuccessMessage("");
        setErrorMessage("");
      },

      // Após a criação, invalida o cache da listagem
      // para que os dados sejam atualizados.
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: trpc.task.list.infiniteQueryKey(),
        });

        // Limpa o formulário e apresenta confirmação ao usuário.
        setTitulo("");
        setDescricao("");
        setSuccessMessage("Tarefa cadastrada com sucesso");
      },

      // Apresenta a mensagem retornada pelo backend em caso de falha.
      onError: (error) => {
        setErrorMessage(error.message);
      },
    }),
  );

  // Mutation responsável pela exclusão de tarefas.
  const deleteTask = useMutation(
    trpc.task.delete.mutationOptions({
      onMutate: ({ id }) => {
        // Identifica qual tarefa está sendo excluída.
        setdeletingTaskId(id);
        setSuccessMessage("");
        setErrorMessage("");
      },

      onSuccess: async () => {
        // Atualiza o cache da listagem após a exclusão.
        await queryClient.invalidateQueries({
          queryKey: trpc.task.list.infiniteQueryKey(),
        });

        setSuccessMessage("Tarefa deletada com sucesso");
      },

      onError: (error) => {
        setErrorMessage(error.message);
      },

      // Executado ao final da operação, independentemente
      // de ela ter sido concluída com sucesso ou falhado.
      onSettled: () => {
        setdeletingTaskId(null);
      },
    }),
  );

  // Mutation responsável pela atualização de tarefas.
  const updateTask = useMutation(
    trpc.task.update.mutationOptions({
      onMutate: () => {
        setSuccessMessage("");
        setErrorMessage("");
      },

      onSuccess: async () => {
        // Invalida a listagem para refletir os dados atualizados.
        await queryClient.invalidateQueries({
          queryKey: trpc.task.list.infiniteQueryKey(),
        });

        // Limpa o formulário e encerra o modo de edição.
        setTitulo("");
        setDescricao("");
        setEditingTaskId(null);
        setSuccessMessage("Tarefa atualizada com sucesso");
      },

      onError: (error) => {
        setErrorMessage(error.message);
      },
    }),
  );

  // Preenche o formulário com os dados da tarefa selecionada
  // e ativa o modo de edição.
  function handleEdit(task: {
    id: string;
    titulo: string;
    descricao?: string;
  }) {
    setEditingTaskId(task.id);
    setTitulo(task.titulo);
    setDescricao(task.descricao ?? "");
    setShowFormTarefa(true);
  }

  // Centraliza o envio do formulário para criação e atualização.
  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    // Impede o comportamento padrão de envio e recarregamento da página.
    event.preventDefault();

    // Remove espaços desnecessários antes de validar o título.
    const tituloValidacao = titulo.trim();

    // Impede o envio de títulos vazios ou compostos apenas por espaços.
    if (!tituloValidacao) {
      setSuccessMessage("");
      setErrorMessage("O título da tarefa é obrigatório");
      return;
    }

    setSuccessMessage("");
    setErrorMessage("");

    // Se existe um ID de edição, executa a atualização.
    if (editingTaskId) {
      updateTask.mutate({
        id: editingTaskId,
        titulo: tituloValidacao,
        descricao: descricao || undefined,
      });

      return;
    }

    // Caso contrário, executa a criação de uma nova tarefa.
    createTask.mutate({
      titulo: tituloValidacao,
      descricao: descricao || undefined,
    });
  }

  // Estados de carregamento e erro da consulta inicial.
  if (isLoading) return <p>Carregando tarefas...</p>;

  if (error) return <p>Erro ao carregar tarefas: {error.message}</p>;

  return (
    <main className="w-full py-12 flex items-center flex-col space-y-2">
      <h1 className="text-3xl">Gerenciador de Tarefas</h1>

      {/* Alterna a exibição do formulário de criação e edição. */}
      <button
        className="outline-1 outline-amber-50 px-3 py-1 hover:scale-103 transition-all mt-10"
        onClick={() => {
          // Ao abrir um novo formulário, garante que ele não
          // permaneça preenchido com os dados de uma edição anterior.
          setEditingTaskId(null);
          setTitulo("");
          setDescricao("");
          setShowFormTarefa(!showFormTarefa);
        }}
      >
        {showFormTarefa ? "Cancelar" : "Nova Tarefa"}
      </button>

      {/* Formulário compartilhado entre criação e atualização. */}
      {showFormTarefa && (
        <form onSubmit={handleSubmit} className="my-6 w-[80%] sm:w-[45%]">
          <div className="space-y-4 w-full">
            <div className="flex flex-col">
              <label htmlFor="titulo" className="text-white/60">
                Título
              </label>
              <input
                type="text"
                className="outline-1 outline-white/60 focus:outline-white p-1"
                id="titulo"
                value={titulo}
                onChange={(event) => setTitulo(event.target.value)}
                required
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="descricao" className="text-white/60">
                Descrição
              </label>
              <textarea
                className="outline-1 outline-white/60 focus:outline-white p-1"
                id="descricao"
                value={descricao}
                onChange={(event) => setDescricao(event.target.value)}
              />
            </div>

            {/* Desabilita o envio enquanto uma criação ou atualização
                estiver em andamento e apresenta o estado correspondente. */}
            <button
              type="submit"
              className="outline-1 outline-amber-50 px-3 py-1 hover:scale-103 transition-all "
              disabled={createTask.isPending || updateTask.isPending}
            >
              {updateTask.isPending
                ? "Atualizando..."
                : createTask.isPending
                  ? "Salvando..."
                  : editingTaskId
                    ? "Atualizar tarefa"
                    : "Criar Tarefa"}
            </button>

            {/* Permite cancelar uma edição sem enviar alterações. */}
            {editingTaskId && (
              <button
                className="outline-1 outline-amber-50 px-3 py-1 hover:scale-103 transition-all ml-2"
                type="button"
                onClick={() => {
                  setEditingTaskId(null);
                  setTitulo("");
                  setDescricao("");
                  setShowFormTarefa(false);
                }}
              >
                Cancelar Edição
              </button>
            )}
          </div>
        </form>
      )}

      {/* Exibe mensagens de sucesso e erro.
          Os atributos role melhoram a acessibilidade para leitores de tela. */}
      <div>
        {successMessage && (
          <p role="status" className="text-green-600">
            {successMessage}
          </p>
        )}

        {errorMessage && (
          <p role="alert" className="text-red-600">
            {errorMessage}
          </p>
        )}
      </div>

      {/* Listagem das tarefas retornadas pelas páginas da consulta. */}
      <div className="mt-6 w-[80%] sm:w-[45%]">
        {data?.pages[0]?.items.length === 0 ? (
          <p>Nunhuma tarefa cadastrada.</p>
        ) : (
          <div>
            <ul className="flex flex-col gap-4">
              {/* flatMap reúne os itens de todas as páginas
                  em uma única lista para apresentação. */}
              {data?.pages
                .flatMap((page) => page.items)
                .map((task) => (
                  <li
                    key={task.id}
                    className="w-full outline-1 outline-white/60 p-1 flex justify-between hover:bg-white/10 transition-colors"
                  >
                    <div className="w-[80%] ml-1">
                      <strong className="text-xl">{task.titulo}</strong>
                      <p className="ml-3 text-lg wrap-break-word p-1">
                        {task.descricao}
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-1 px-1">
                      {/* Carrega os dados da tarefa no formulário de edição. */}
                      <button
                        className="bg-white/20 rounded-md py-1 px-2"
                        type="button"
                        onClick={() => handleEdit(task)}
                      >
                        Editar
                      </button>

                      {/* Executa a exclusão e apresenta o estado
                          de carregamento somente na tarefa correspondente. */}
                      <button
                        type="button"
                        className="bg-white/20 rounded-md py-1 px-2"
                        onClick={() => deleteTask.mutate({ id: task.id })}
                        disabled={deleteTask.isPending}
                      >
                        {deletingTaskId === task.id
                          ? "Excluindo..."
                          : "Excluir"}
                      </button>
                    </div>
                  </li>
                ))}
            </ul>

            {/* Elemento observado para disparar o carregamento
                automático da próxima página. */}
            <div className="my-8 text-center">
              {hasNextPage && (
                <div ref={loadMoreRef}>
                  {isFetchingNextPage && <p>Carregando mais tarefas...</p>}
                </div>
              )}

              {/* Informa quando todas as páginas foram carregadas. */}
              {!hasNextPage && (data?.pages[0]?.items.length ?? 0) > 0 && (
                <p>Você chegou ao final da lista.</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div></div>
    </main>
  );
}
