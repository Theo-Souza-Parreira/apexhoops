import { useAutenticacao } from "../hooks/useAutenticacao";
import estilos from "./OrientacaoApp.module.css";

export function OrientacaoApp() {
  const { usuarioFirebase } = useAutenticacao();
  return <section className={estilos.conteiner}>
    <h1>Complete seu perfil no app</h1>
    <p>Os dados do atleta são preenchidos pelo aplicativo.</p>
    <strong>{usuarioFirebase?.email ?? "—"}</strong>
    <ol>
      <li>Abra o projeto Apexhoops no Expo Go.</li>
      <li>Entre com este e-mail e sua senha.</li>
      <li>Conclua o perfil de atleta.</li>
    </ol>
  </section>;
}
