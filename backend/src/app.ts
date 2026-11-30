import cors from "cors";
import express from "express";

import { rotaAtributos } from "./rotas/atributos";
import { rotaTreinos } from "./rotas/treinos";
import { rotaEstatisticas } from "./rotas/estatisticas";
import { rotaRegistros } from "./rotas/registros";
import { rotaExercicios } from "./rotas/exercicios";
import { rotaMeusTreinos } from "./rotas/meus-treinos";

const app = express();

const origensPermitidas = (process.env.ORIGEM_WEB ?? "").split(",").filter(Boolean);

app.use(cors({ origin: origensPermitidas }));
app.use(express.json());

app.get("/health", (_req, res) => {
    res.json({ ok: true });
});

app.use("/v1", rotaAtributos);
app.use("/v1", rotaTreinos);
app.use("/v1", rotaEstatisticas);
app.use("/v1", rotaRegistros);
app.use("/v1", rotaExercicios);
app.use("/v1", rotaMeusTreinos);

export default app;