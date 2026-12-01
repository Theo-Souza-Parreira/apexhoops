import { autenticacao } from "@/services/Firebase";

const URL_BASE = process.env.EXPO_PUBLIC_API_URL;

type OpcoesApi = {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    body?: unknown;
};

export async function chamarApi<T>(
    caminho: string,
    opcoes?: OpcoesApi
): Promise<T> {
    if (!URL_BASE?.trim()) {
        throw new Error("URL da API não configurada. Defina EXPO_PUBLIC_API_URL no arquivo .env.");
    }

    const token = await autenticacao.currentUser?.getIdToken();
    if (!token) throw new Error("Usuário não autenticado");

    const method = opcoes?.method ?? "GET";
    const temBody = opcoes?.body !== undefined;

    const resposta = await fetch(`${URL_BASE}${caminho}`, {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
            ...(temBody ? { "Content-Type": "application/json" } : {}),
        },
        body: temBody ? JSON.stringify(opcoes!.body) : undefined,
    });

    if (!resposta.ok) {
        // Tenta ler mensagem de erro da API
        let mensagem = `Erro ${resposta.status}`;
        try {
            const erro = await resposta.json();
            if (erro?.erro) mensagem = erro.erro;
        } catch {
            // ignora
        }
        throw new Error(mensagem);
    }

    // DELETE pode responder 204 sem body
    if (resposta.status === 204) {
        return undefined as T;
    }

    return resposta.json();
}