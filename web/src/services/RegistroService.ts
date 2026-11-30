import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { bancoDados } from "../firebase/Firebase";
import type { RegistroTreino } from "../types/Treino";

export async function buscarRegistros(uid: string): Promise<RegistroTreino[]> {
  const registros = await getDocs(query(
    collection(bancoDados, "usuarios", uid, "registros"), orderBy("data", "desc"),
  ));
  return registros.docs.map((registro) => registro.data() as RegistroTreino);
}
