import { Router } from "express";

import { banco } from "../firebase";
import { autenticar } from "../middleware/autenticar";
import { RegistroTreino } from "../tipos/Treino";

export const rotaRegistros = Router();

const MESES_CURTOS = [
    "JAN", "FEV", "MAR", "ABR", "MAI", "JUN",
    "JUL", "AGO", "SET", "OUT", "NOV", "DEZ",
];

type Bucket = {
    minutos: number;
    acertos: number;
    erros: number;
};

rotaRegistros.get("/registros/:atributo", autenticar, async (req, res) => {
    try {
        const uid = res.locals.uid as string;
        const atributo = req.params.atributo;

        // Pega todos os registros do usuário (ordem decrescente).
        // Não limitamos aqui — o gráfico cobre até 12 meses.
        const snap = await banco
            .collection("usuarios")
            .doc(uid)
            .collection("registros")
            .orderBy("data", "desc")
            .limit(100)
            .get();

        const registros = snap.docs.map((d) => d.data() as RegistroTreino);

        // Agrupa por "YYYY-MM"
        const buckets: Record<string, Bucket> = {};

        for (const reg of registros) {
            const data = new Date(reg.data);
            if (isNaN(data.getTime())) continue;
            const chave = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`;

            for (const ex of reg.exercicios ?? []) {
                if (ex.atributo !== atributo) continue;

                const b = (buckets[chave] ??= { minutos: 0, acertos: 0, erros: 0 });

                if (ex.medicao === "tempo") {
                    b.minutos += ex.realizado;
                } else {
                    // acertos, repeticoes ou concluido
                    b.acertos += ex.realizado;
                    b.erros += Math.max(0, ex.meta - ex.realizado);
                }
            }
        }

        // Ordena as chaves (YYYY-MM) asc
        const chaves = Object.keys(buckets).sort();

        // Limita aos últimos 12 meses
        const ultimas = chaves.slice(-12);

        const historico = ultimas.map((chave) => {
            const [, mes] = chave.split("-");
            return {
                periodo: MESES_CURTOS[Number(mes) - 1],
                minutos: buckets[chave].minutos,
            };
        });

        const mensal = ultimas.map((chave) => {
            const [, mes] = chave.split("-");
            return {
                periodo: MESES_CURTOS[Number(mes) - 1],
                acertos: buckets[chave].acertos,
                erros: buckets[chave].erros,
            };
        });

        res.json({
            atributo,
            historico,
            eficiencia: { mensal },
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao carregar o histórico" });
    }
});