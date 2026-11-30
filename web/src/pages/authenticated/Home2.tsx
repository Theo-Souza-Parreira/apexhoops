import { useEffect, useState } from "react";
import estilos from "./Home2.module.css";
import { useAutenticacao } from "../../hooks/useAutenticacao";
import { buscarRegistros } from "../../services/RegistroService";
import type { RegistroTreino } from "../../types/Treino";

const minutos = (r: RegistroTreino) => r.exercicios.filter((e) => e.medicao === "tempo").reduce((t, e) => t + e.realizado, 0);

export function Home2() {
  const { usuarioFirebase } = useAutenticacao();
  const [registros, setRegistros] = useState<RegistroTreino[]>([]);
  useEffect(() => { if (usuarioFirebase) buscarRegistros(usuarioFirebase.uid).then(setRegistros).catch(() => setRegistros([])); }, [usuarioFirebase]);
  const totalMinutos = registros.reduce((t, r) => t + minutos(r), 0);
  const ultimo = registros[0];
  return <div className={estilos.conteiner}>
    <section className={estilos.resumo}>
      <div className={estilos.card}><div className={estilos.cardTexto}><p>Treinos concluídos</p><strong>{registros.length}</strong></div></div>
      <div className={estilos.card}><div className={estilos.cardTexto}><p>Tempo treinado</p><strong>{Math.floor(totalMinutos / 60)}h {totalMinutos % 60}min</strong></div></div>
      <div className={estilos.card}><div className={estilos.cardTexto}><p>Último treino</p><strong>{ultimo ? ultimo.nomeTreino : "—"}</strong></div></div>
    </section>
    <section className={estilos.recentes}><div className={estilos.tituloSecao}><div><p>HISTÓRICO</p><h2>Treinos recentes</h2></div></div>
      {registros.length === 0 ? <p>Nenhum treino concluído ainda.</p> : <div className={estilos.tabela}>{registros.slice(0, 5).map((r) => <div className={estilos.tabelaLinha} key={`${r.treinoId}-${r.data}`}><strong>{r.nomeTreino}</strong><span>{new Date(r.data).toLocaleDateString("pt-BR")}</span><span>{minutos(r)} min</span></div>)}</div>}
    </section>
  </div>;
}
export default Home2;
