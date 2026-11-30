import { Router } from "express";

import { banco } from "../firebase";
import { autenticar } from "../middleware/autenticar";
import { ExercicioTreino } from "../tipos/Treino";

export const rotaExercicios = Router();

const NIVEL_ORDEM: Record<string, number> = {
    "Iniciante": 1,
    "Intermediário": 2,
    "Avançado": 3,
};

async function lerCatalogo(): Promise<ExercicioTreino[]> {
    const snap = await banco.collection("exercicios").get();
    return snap.docs.map(
        (d) => ({ id: d.id, ...d.data() } as ExercicioTreino)
    );
}

// GET /v1/exercicios?tipo=bola|fisico  (tipo é opcional)
rotaExercicios.get("/exercicios", autenticar, async (req, res) => {
    try {
        const tipoRaw = String(req.query.tipo ?? "").toLowerCase();
        const tipo =
            tipoRaw === "bola" || tipoRaw === "fisico" ? tipoRaw : null;

        const todos = await lerCatalogo();

        const exercicios = todos
            .filter((e) => (tipo ? e.tipo === tipo : true))
            .sort((a, b) => {
                const na = NIVEL_ORDEM[a.nivel ?? "Iniciante"] ?? 99;
                const nb = NIVEL_ORDEM[b.nivel ?? "Iniciante"] ?? 99;
                if (na !== nb) return na - nb;
                return (b.nota ?? 0) - (a.nota ?? 0);
            });

        res.json({
            tipo: tipo ?? "todos",
            total: exercicios.length,
            exercicios,
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao carregar os exercícios" });
    }
});

// GET /v1/exercicios/:id
rotaExercicios.get("/exercicios/:id", autenticar, async (req, res) => {
    try {
        const rawId = req.params.id;
        const id = Array.isArray(rawId) ? rawId[0] : rawId;

        if (!id) {
            res.status(400).json({ erro: "ID inválido" });
            return;
        }

        const snap = await banco.collection("exercicios").doc(id).get();

        if (!snap.exists) {
            res.status(404).json({ erro: "Exercício não encontrado" });
            return;
        }

        const exercicio = { id: snap.id, ...snap.data() } as ExercicioTreino;
        res.json(exercicio);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao carregar o exercício" });
    }
});