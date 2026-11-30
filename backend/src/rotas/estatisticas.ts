import { Router } from "express";

import { banco } from "../firebase";
import { autenticar } from "../middleware/autenticar";
import { calcularAtributos } from "../servicos/atributos";
import { recomendarTreino, PerfilUsuario } from "../servicos/recomendacao";
import { ExercicioTreino, RegistroTreino } from "../tipos/Treino";

export const rotaEstatisticas = Router();

async function lerCatalogo(): Promise<ExercicioTreino[]> {
    const snap = await banco.collection("exercicios").get();
    return snap.docs.map(
        (d) => ({ id: d.id, ...d.data() } as ExercicioTreino)
    );
}

function metaSemanal(frequencia?: string): number {
    if (frequencia === "1-2") return 2;
    if (frequencia === "3-4") return 4;
    if (frequencia === "5+")  return 5;
    return 3;
}

function ultimos7Dias(): { label: string; iso: string }[] {
    const labels = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const dias = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(hoje);
        d.setDate(d.getDate() - i);
        dias.push({
            label: labels[d.getDay()],
            iso: d.toISOString().split("T")[0],
        });
    }
    return dias;
}

// Sequência: dias consecutivos com pelo menos 1 treino.
// Regra: começa de hoje. Se hoje não tem treino, permite começar de ontem
// (streak "viva", o usuário ainda pode treinar hoje).
function calcularSequencia(treinosPorDia: Set<string>): number {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    let diaCheck = new Date(hoje);

    // Se hoje ainda não tem treino, parte de ontem
    if (!treinosPorDia.has(diaCheck.toISOString().split("T")[0])) {
        diaCheck.setDate(diaCheck.getDate() - 1);
    }

    let sequencia = 0;
    while (treinosPorDia.has(diaCheck.toISOString().split("T")[0])) {
        sequencia++;
        diaCheck.setDate(diaCheck.getDate() - 1);
    }

    return sequencia;
}

rotaEstatisticas.get("/estatisticas", autenticar, async (_req, res) => {
    try {
        const uid = res.locals.uid as string;

        // 1. Perfil
        const perfilSnap = await banco.collection("usuarios").doc(uid).get();
        if (!perfilSnap.exists) {
            res.status(404).json({ erro: "Usuário não encontrado" });
            return;
        }
        const perfil = perfilSnap.data() as PerfilUsuario;

        // 2. Últimos 100 registros (cobre sequência de até 100 dias)
        const registrosSnap = await banco
            .collection("usuarios")
            .doc(uid)
            .collection("registros")
            .orderBy("data", "desc")
            .limit(100)
            .get();

        const registros = registrosSnap.docs.map(
            (d) => d.data() as RegistroTreino
        );

        // 3. Agrupa por dia dos últimos 7
        const diasBase = ultimos7Dias();
        const porDia: Record<
            string,
            { minutos: number; treinos: number; acertos: number }
        > = {};
        for (const dia of diasBase) {
            porDia[dia.iso] = { minutos: 0, treinos: 0, acertos: 0 };
        }

        const treinosPorDiaSet = new Set<string>();

        for (const reg of registros) {
            const dataISO = reg.data.split("T")[0];
            treinosPorDiaSet.add(dataISO);

            if (!(dataISO in porDia)) continue;

            porDia[dataISO].treinos += 1;

            for (const ex of reg.exercicios ?? []) {
                if (ex.medicao === "tempo") {
                    porDia[dataISO].minutos += ex.realizado;
                } else if (ex.medicao === "acertos") {
                    porDia[dataISO].acertos += ex.realizado;
                }
            }
        }

        const dias = diasBase.map((d) => ({
            label: d.label,
            data: d.iso,
            minutos: porDia[d.iso].minutos,
            treinos: porDia[d.iso].treinos,
            acertos: porDia[d.iso].acertos,
        }));

        const totalMinutos = dias.reduce((s, d) => s + d.minutos, 0);
        const totalTreinos = dias.reduce((s, d) => s + d.treinos, 0);
        const totalAcertos = dias.reduce((s, d) => s + d.acertos, 0);
        const diasTreinados = dias.filter((d) => d.treinos > 0).length;
        const sequencia = calcularSequencia(treinosPorDiaSet);

        // 4. Meta
        const meta = metaSemanal(perfil.frequencia);
        const porcentagem = Math.min(Math.round((totalTreinos / meta) * 100), 100);

        // 5. Próximo treino
        const atributos = calcularAtributos(registros.slice(0, 10));
        const catalogo = await lerCatalogo();
        const proximo = recomendarTreino(perfil, atributos, catalogo);

        res.json({
            semana: {
                dias,
                totalMinutos,
                totalTreinos,
                totalAcertos,
                diasTreinados,
                sequencia,
            },
            meta: {
                realizados: totalTreinos,
                meta,
                porcentagem,
            },
            proximoTreino: {
                id: proximo.id,
                nome: proximo.nome,
                descricao: proximo.descricao,
                totalExercicios: proximo.exercicios.length,
                duracaoEstimada: perfil.tempoTreino
                    ? Number(perfil.tempoTreino)
                    : null,
            },
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao carregar estatísticas" });
    }
});