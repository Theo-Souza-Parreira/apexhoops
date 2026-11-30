import { useEffect, useState } from "react";
import estilos from "./Treinos.module.css";
import { useAutenticacao } from "../../hooks/useAutenticacao";
import { buscarRegistros } from "../../services/RegistroService";
import type { RegistroTreino } from "../../types/Treino";

export function Treinos() {
  const { usuarioFirebase } = useAutenticacao();
  const [registros, setRegistros] = useState<RegistroTreino[]>([]);
  const [mes, setMes] = useState(new Date());
  useEffect(() => { if (usuarioFirebase) buscarRegistros(usuarioFirebase.uid).then(setRegistros).catch(() => setRegistros([])); }, [usuarioFirebase]);
  const datas = registros.map((r) => new Date(r.data)).filter((d) => d.getMonth() === mes.getMonth() && d.getFullYear() === mes.getFullYear()).map((d) => d.getDate());
  return <div className={estilos.conteiner}><header className={estilos.cabecalho}><h1>Meus Treinos</h1><p className={estilos.subtitulo}>Acompanhe sua rotina de treinamento</p></header><section className={estilos.resumo}><div className={estilos.card}><span>Total de treinos</span><strong>{registros.length}</strong></div></section><section className={estilos.conteudo}><div className={estilos.calendario}><div className={estilos.cabecalhoCalendario}><button type="button" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))}>‹</button><h2>{mes.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</h2><button type="button" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))}>›</button></div><div className={estilos.dias}>{Array.from({ length: new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate() }, (_, i) => <div key={i} className={`${estilos.dia} ${datas.includes(i + 1) ? estilos.treinado : estilos.naoTreinado}`}>{i + 1}</div>)}</div></div><div className={estilos.resumoTreinos}><h2>Histórico</h2>{registros.length === 0 ? <p>Nenhum treino concluído ainda.</p> : registros.map((r) => <div className={estilos.itemResumo} key={`${r.treinoId}-${r.data}`}><span>{new Date(r.data).toLocaleDateString("pt-BR")}</span><strong>{r.nomeTreino}</strong></div>)}</div></section></div>;
}
export default Treinos;
