import {
  useContext,
} from "react";

import { Outlet } from "react-router-dom";

import { Header2 } from "./Header2";
import { OrientacaoApp } from "./OrientacaoApp";
import Footer2 from "./Footer2";
import { MenuLateral } from "./MenuLateral";

import { LayoutContexto } from "../contexts/LayoutContexto";



import estilos from "./MainLayout2.module.css";
import { useAutenticacao } from "../hooks/useAutenticacao";

function MainLayout2() {
  const {
    menuAbertoContexto,
  } = useContext(LayoutContexto);
  const { perfil, carregando } = useAutenticacao();


  return (
    <div className={estilos.conteiner}>
      <MenuLateral />

      <main
        className={`${estilos.principal} ${
          menuAbertoContexto
            ? estilos.menuAberto
            : estilos.menuFechado
        }`}
      >
        <Header2 />

        {carregando ? null : perfil?.origem === "web" ? <OrientacaoApp /> : <Outlet />}

        <Footer2 />
      </main>
    </div>
  );
}

export default MainLayout2;
