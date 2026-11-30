import { Router } from "express";

import { banco } from "../firebase";
import { autenticar } from "../middleware/autenticar";
import { calcularAtributos } from "../servicos/atributos";
import { recomendarTreino, PerfilUsuario } from "../servicos/recomendacao";
import { ExercicioTreino, RegistroTreino } from "../tipos/Treino";
import { CONFIG } from "../config";

export const rotaTreinos = Router();

async function lerCatalogo(): Promise<ExercicioTreino[]> {
    const snap = await banco.collection("exercicios").get();
    return snap.docs.map(
        (d) => ({ id: d.id, ...d.data() } as ExercicioTreino)
    );
}

rotaTreinos.get("/treinos/recomendado", autenticar, async (_req, res) => {
    try {
        const uid = res.locals.uid as string;

        // 1. Perfil do usuário
        const perfilSnap = await banco.collection("usuarios").doc(uid).get();
        if (!perfilSnap.exists) {
            res.status(404).json({ erro: "Usuário não encontrado" });
            return;
        }
        const perfil = perfilSnap.data() as PerfilUsuario;

        // 2. Últimos registros → atributos
        const registrosSnap = await banco
            .collection("usuarios")
            .doc(uid)
            .collection("registros")
            .orderBy("data", "desc")
            .limit(CONFIG.registrosConsiderados)
            .get();

        const registros = registrosSnap.docs.map(
            (d) => d.data() as RegistroTreino
        );
        const atributos = calcularAtributos(registros);

        // 3. Catálogo (do Firestore, fonte única da verdade)
        const catalogo = await lerCatalogo();

        // 4. Recomendação
        const treino = recomendarTreino(perfil, atributos, catalogo);

        res.json(treino);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao recomendar o treino" });
    }
});