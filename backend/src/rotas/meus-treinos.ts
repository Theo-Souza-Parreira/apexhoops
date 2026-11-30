import { Router } from "express";

import { banco } from "../firebase";
import { autenticar } from "../middleware/autenticar";
import { ExercicioTreino, TreinoPersonalizado } from "../tipos/Treino";
export const rotaMeusTreinos = Router();

// POST /v1/meus-treinos — cria um treino personalizado
rotaMeusTreinos.post("/meus-treinos", autenticar, async (req, res) => {
    try {
        const uid = res.locals.uid as string;
        const { nome, exercicios } = req.body as {
            nome?: string;
            exercicios?: ExercicioTreino[];
        };

        if (!Array.isArray(exercicios) || exercicios.length === 0) {
            res.status(400).json({ erro: "É preciso selecionar pelo menos 1 exercício" });
            return;
        }

        const nomeFinal =
            (nome ?? "").trim() || `Treino de ${exercicios.length} exercícios`;

        const docRef = await banco
            .collection("usuarios")
            .doc(uid)
            .collection("treinos")
            .add({
                nome: nomeFinal,
                exercicios,
                criadoEm: new Date().toISOString(),
            });

        res.status(201).json({ id: docRef.id });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao salvar o treino" });
    }
});

// GET /v1/meus-treinos — lista resumida
rotaMeusTreinos.get("/meus-treinos", autenticar, async (_req, res) => {
    try {
        const uid = res.locals.uid as string;
        const snap = await banco
            .collection("usuarios")
            .doc(uid)
            .collection("treinos")
            .orderBy("criadoEm", "desc")
            .get();

        const treinos = snap.docs.map((doc) => {
            const dados = doc.data() as Omit<TreinoPersonalizado, "id">;
            return {
                id: doc.id,
                nome: dados.nome,
                criadoEm: dados.criadoEm,
                totalExercicios: dados.exercicios.length,
                totalBola: dados.exercicios.filter((e) => e.tipo === "bola").length,
                totalFisico: dados.exercicios.filter((e) => e.tipo === "fisico").length,
            };
        });

        res.json({ total: treinos.length, treinos });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao carregar os treinos" });
    }
});

// GET /v1/meus-treinos/:id — busca completa (para iniciar)
rotaMeusTreinos.get("/meus-treinos/:id", autenticar, async (req, res) => {
    try {
        const uid = res.locals.uid as string;
        const rawId = req.params.id;
        const id = Array.isArray(rawId) ? rawId[0] : rawId;

        if (!id) {
            res.status(400).json({ erro: "ID inválido" });
            return;
        }

        const snap = await banco
            .collection("usuarios")
            .doc(uid)
            .collection("treinos")
            .doc(id)
            .get();

        if (!snap.exists) {
            res.status(404).json({ erro: "Treino não encontrado" });
            return;
        }

        const dados = snap.data() as Omit<TreinoPersonalizado, "id">;
        res.json({ id: snap.id, ...dados });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao carregar o treino" });
    }
});

// DELETE /v1/meus-treinos/:id
rotaMeusTreinos.delete("/meus-treinos/:id", autenticar, async (req, res) => {
    try {
        const uid = res.locals.uid as string;
        const rawId = req.params.id;
        const id = Array.isArray(rawId) ? rawId[0] : rawId;

        if (!id) {
            res.status(400).json({ erro: "ID inválido" });
            return;
        }

        await banco
            .collection("usuarios")
            .doc(uid)
            .collection("treinos")
            .doc(id)
            .delete();

        res.status(204).send();
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao excluir o treino" });
    }
});