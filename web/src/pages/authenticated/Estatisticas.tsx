import { useEffect, useState } from "react";
import "./Estatisticas.module (1).css";
const classes = new Proxy({}, { get: (_target, key) => String(key) }) as Record<string, string>;
import { useAutenticacao } from "../../hooks/useAutenticacao";
import { buscarRegistros } from "../../services/RegistroService";
import type { RegistroTreino } from "../../types/Treino";

export function Estatisticas() {
  const { usuarioFirebase } = useAutenticacao();
  const [registros, setRegistros] = useState<RegistroTreino[]>([]);
  useEffect(() => { if (usuarioFirebase) buscarRegistros(usuarioFirebase.uid).then(setRegistros).catch(() => setRegistros([])); }, [usuarioFirebase]);
  const fundamentos = [...new Set(registros.flatMap((r) => r.exercicios.map((e) => e.atributo)))];
  return <div className={classes.conteiner}><header className={classes.cabecalhoPagina}><div><p>DESEMPENHO DO ATLETA</p><h1>Suas <span>estatísticas</span></h1><span className={classes.descricaoPagina}>Acompanhe sua evolução com base nos treinos concluídos.</span></div></header>
    <section className={classes.resumo}><article className={classes.cardResumo}><p>Treinos realizados</p><strong>{registros.length}</strong></article><article className={classes.cardResumo}><p>Exercícios realizados</p><strong>{registros.reduce((t, r) => t + r.exercicios.length, 0)}</strong></article></section>
    <main className={classes.gradePrincipal}><section className={classes.fundamentos}><div className={classes.tituloSecao}><div><p>ANÁLISE TÉCNICA</p><h2>Desempenho por fundamento</h2></div></div>{fundamentos.length === 0 ? <p>Nenhum dado de treino ainda.</p> : fundamentos.map((nome) => { const itens = registros.flatMap((r) => r.exercicios).filter((e) => e.atributo === nome); const valor = Math.round(itens.reduce((t, e) => t + (e.meta ? e.realizado / e.meta : 0), 0) / itens.length * 100); return <div className={classes.fundamento} key={nome}><div className={classes.fundamentoCabecalho}><span>{nome}</span><strong>{valor}%</strong></div><div className={classes.trilhoFundamento}><div className={classes.progressoFundamento} style={{ width: `${Math.min(valor, 100)}%` }} /></div></div>; })}</section></main>
  </div>;
}
export default Estatisticas;
