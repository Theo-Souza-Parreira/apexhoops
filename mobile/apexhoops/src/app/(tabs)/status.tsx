import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";

import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";

import GraficoRadar from "@/components/GraficoRadar";
import PainelAtributo from "@/components/PainelAtributo";

import { chamarApi } from "@/services/Api";
import { useAutenticacao } from "@/hooks/useAutenticacao";
import { AtributoTreino } from "@/types/Treino";

type DadoHistorico = { periodo: string; minutos: number };
type DadoDesempenhoMensal = { periodo: string; acertos: number; erros: number };
type DadosEficiencia = { mensal: DadoDesempenhoMensal[] };

type RespostaAtributos = {
    versaoCalculo: number;
    registrosConsiderados: number;
    atributos: Record<AtributoTreino, number | null>;
};

type RespostaHistorico = {
    atributo: AtributoTreino;
    historico: DadoHistorico[];
    eficiencia: DadosEficiencia;
};

const ATRIBUTOS_VAZIOS: Record<AtributoTreino, number | null> = {
    Arremesso: null,
    Finalização: null,
    Passe: null,
    Drible: null,
    Condicionamento: null,
    "Mão Fraca": null,
    Defesa: null,
};

export default function Status() {

    const { usuarioContexto, carregando } = useAutenticacao();

    const [atributos, setAtributos] = useState<Record<AtributoTreino, number | null>>(ATRIBUTOS_VAZIOS);
    const [atributoSelecionado, setAtributoSelecionado] = useState<AtributoTreino | null>(null);

    const [carregandoAtributos, setCarregandoAtributos] = useState(true);
    const [erroAtributos, setErroAtributos] = useState<string | null>(null);

    const [historico, setHistorico] = useState<DadoHistorico[]>([]);
    const [eficiencia, setEficiencia] = useState<DadosEficiencia | null>(null);
    const [carregandoHistorico, setCarregandoHistorico] = useState(false);

    // --------------------------------------------------
    // 1) Busca os atributos SEMPRE que a tela ganha foco
    // --------------------------------------------------
    useFocusEffect(
        useCallback(() => {
            if (carregando || !usuarioContexto) return;

            let cancelado = false;
            setCarregandoAtributos(true);
            setErroAtributos(null);
            console.log("🟢 [Status] Foco — chamando /v1/atributos...");

            chamarApi<RespostaAtributos>("/v1/atributos")
                .then((dados) => {
                    console.log("🟢 [Status] RESPOSTA:", JSON.stringify(dados));
                    if (!cancelado) setAtributos(dados.atributos);
                })
                .catch((erro: any) => {
                    console.log("🔴 [Status] ERRO:", erro.message);
                    if (!cancelado) setErroAtributos(erro.message);
                })
                .finally(() => {
                    if (!cancelado) setCarregandoAtributos(false);
                });

            return () => { cancelado = true; };
        }, [carregando, usuarioContexto])
    );

    // --------------------------------------------------
    // 2) Busca o histórico quando um atributo é selecionado
    // --------------------------------------------------
    useFocusEffect(
        useCallback(() => {
            if (!atributoSelecionado) {
                setHistorico([]);
                setEficiencia(null);
                return;
            }

            let cancelado = false;
            setCarregandoHistorico(true);
            setHistorico([]);
            setEficiencia(null);

            chamarApi<RespostaHistorico>(
                `/v1/registros/${encodeURIComponent(atributoSelecionado)}`
            )
                .then((dados) => {
                    if (!cancelado) {
                        setHistorico(dados.historico);
                        setEficiencia(dados.eficiencia);
                    }
                })
                .catch((erro: any) => {
                    if (!cancelado) {
                        console.log("ERRO API (histórico):", erro.message);
                    }
                })
                .finally(() => {
                    if (!cancelado) setCarregandoHistorico(false);
                });

            return () => { cancelado = true; };
        }, [atributoSelecionado])
    );

    if (carregando || (carregandoAtributos && !erroAtributos)) {
        return (
            <SafeAreaView style={estilos.container}>
                <View style={estilos.centro}>
                    <ActivityIndicator size="large" color={Cores.laranja} />
                    <Text style={estilos.info}>Carregando estatísticas...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (erroAtributos) {
        return (
            <SafeAreaView style={estilos.container}>
                <View style={estilos.centro}>
                    <Text style={estilos.erro}>
                        Não foi possível carregar suas estatísticas.
                    </Text>
                    <Text style={estilos.erroDetalhe}>{erroAtributos}</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={estilos.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ flexGrow: 1 }}
            >
                <View style={estilos.cabecalho}>
                    <Text style={estilos.titulo}>Estatísticas</Text>
                </View>

                <GraficoRadar
                    onSelecionarAtributo={(nome) =>
                        setAtributoSelecionado(nome as AtributoTreino)
                    }
                    valores={atributos}
                    tamanho={260}
                />

                {atributoSelecionado && carregandoHistorico && (
                    <View style={estilos.centroHistorico}>
                        <ActivityIndicator size="small" color={Cores.laranja} />
                        <Text style={estilos.info}>Carregando histórico...</Text>
                    </View>
                )}

                {atributoSelecionado && !carregandoHistorico && (
                    <PainelAtributo
                        atributo={atributoSelecionado}
                        dadosHistorico={historico}
                        dadosEficiencia={eficiencia ?? undefined}
                        onFechar={() => setAtributoSelecionado(null)}
                    />
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const estilos = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 24, paddingTop: 10 },
    centro: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },
    centroHistorico: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 40,
        gap: 10,
    },
    cabecalho: {
        marginBottom: 30,
        marginTop: 15,
        alignItems: "center",
    },
    titulo: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.grande4,
    },
    info: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        textAlign: "center",
    },
    erro: {
        color: Cores.laranja,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio1,
        textAlign: "center",
    },
    erroDetalhe: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        textAlign: "center",
    },
});