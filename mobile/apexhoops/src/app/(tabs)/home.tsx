import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";

import { BarChart } from "react-native-gifted-charts";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";
import { useAutenticacao } from "@/hooks/useAutenticacao";
import { chamarApi } from "@/services/Api";

type DiaSemana = {
    label: string;
    data: string;
    minutos: number;
    treinos: number;
    acertos: number;
};

type Estatisticas = {
    semana: {
        dias: DiaSemana[];
        totalMinutos: number;
        totalTreinos: number;
        totalAcertos: number;
        diasTreinados: number;
        sequencia: number;
    };
    meta: {
        realizados: number;
        meta: number;
        porcentagem: number;
    };
    proximoTreino: {
        id: string;
        nome: string;
        descricao: string;
        totalExercicios: number;
        duracaoEstimada: number | null;
    };
};

export default function Home() {
    const { usuarioContexto, carregando: carregandoAuth } = useAutenticacao();

    const [dados, setDados] = useState<Estatisticas | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState<string | null>(null);

    const carregar = useCallback(async () => {
        if (!usuarioContexto) return;
        try {
            setErro(null);
            console.log("🟢 [Home] Chamando /v1/estatisticas...");
            const resp = await chamarApi<Estatisticas>("/v1/estatisticas");
            console.log(
                "🟢 [Home] RESPOSTA resumo: treinos=",
                resp.semana.totalTreinos,
                "acertos=",
                resp.semana.totalAcertos,
                "min=",
                resp.semana.totalMinutos
            );
            setDados(resp);
        } catch (e: any) {
            console.log("🔴 [Home] ERRO API:", e.message);
            setErro(e.message);
        } finally {
            setCarregando(false);
        }
    }, [usuarioContexto]);

    // Toda vez que a tela ganha foco, recarrega
    useFocusEffect(
        useCallback(() => {
            console.log(
                "🟢 [Home] Foco — carregandoAuth=",
                carregandoAuth,
                "usuario=",
                usuarioContexto?.codigo
            );
            if (!carregandoAuth && usuarioContexto) {
                carregar();
            }
        }, [carregar, carregandoAuth, usuarioContexto])
    );

    if (carregandoAuth || (carregando && !dados)) {
        return (
            <View style={estilos.loadingArea}>
                <ActivityIndicator size="large" color={Cores.laranja} />
                <Text style={estilos.loadingTexto}>Carregando...</Text>
            </View>
        );
    }

    if (erro || !dados) {
        return (
            <SafeAreaView style={estilos.container}>
                <View style={estilos.loadingArea}>
                    <MaterialIcons
                        name="error-outline"
                        size={42}
                        color={Cores.laranja}
                    />
                    <Text style={estilos.loadingTexto}>
                        Não foi possível carregar seus dados.
                    </Text>
                    <Text style={estilos.loadingDetalhe}>{erro}</Text>
                    <Pressable
                        onPress={() => {
                            setCarregando(true);
                            carregar();
                        }}
                        style={estilos.botaoTentar}
                    >
                        <Text style={estilos.botaoTentarTexto}>Tentar novamente</Text>
                    </Pressable>
                </View>
            </SafeAreaView>
        );
    }

    const { semana, meta, proximoTreino } = dados;

    const dadosGrafico = semana.dias.map((d) => ({
        value: d.treinos,
        label: d.label,
    }));

    const todosZero = dadosGrafico.every((d) => d.value === 0);
    const maxValue = todosZero ? 2 : undefined;

    const descricaoProximo =
        proximoTreino.duracaoEstimada !== null
            ? `${proximoTreino.totalExercicios} exercícios • ${proximoTreino.duracaoEstimada} min`
            : `${proximoTreino.totalExercicios} exercícios`;

    return (
        <ScrollView showsVerticalScrollIndicator={false}>
            <SafeAreaView style={estilos.container}>

                <View style={estilos.cabecalho}>
                    <View>
                        <Text style={estilos.ola}>Bem-vindo,</Text>
                        <Text style={estilos.nome}>{usuarioContexto?.nome}</Text>
                    </View>

                    <View style={estilos.perfilIcone}>
                        <View style={estilos.perfilCabeca} />
                        <View style={estilos.perfilCorpo} />
                    </View>
                </View>

                <View style={estilos.card}>
                    <View style={estilos.cardCabecalho}>
                        <Text style={estilos.cardTitulo}>Última semana</Text>
                        <Text style={estilos.cardPeriodo}>7 dias</Text>
                    </View>

                    <View style={estilos.grafico}>
                        <BarChart
                            data={dadosGrafico}
                            barWidth={16}
                            barBorderRadius={3.5}
                            height={175}
                            spacing={15}
                            frontColor={Cores.laranja}
                            xAxisThickness={1}
                            xAxisColor={Cores.cinza_clara}
                            yAxisThickness={0}
                            yAxisTextStyle={{
                                color: Cores.cinza_clara,
                                fontFamily: Fontes.primaria,
                                fontSize: 10,
                            }}
                            xAxisLabelTextStyle={{
                                color: Cores.cinza_clara,
                                fontFamily: Fontes.titulo1,
                                fontSize: 10,
                            }}
                            rulesColor={Cores.cinza_clara}
                            rulesType="dashed"
                            noOfSections={4}
                            maxValue={maxValue}
                            isAnimated
                            animationDuration={800}
                        />
                    </View>

                    <View style={estilos.estatisticas}>
                        <View style={estilos.estatistica}>
                            <Text style={estilos.estatisticaTitulo}>Acertos</Text>
                            <Text style={estilos.valor}>{semana.totalAcertos}</Text>
                        </View>

                        <View style={estilos.estatistica}>
                            <Text style={estilos.estatisticaTitulo}>Minutos</Text>
                            <Text style={estilos.valor}>{semana.totalMinutos}</Text>
                        </View>

                        <View style={estilos.estatistica}>
                            <Text style={estilos.estatisticaTitulo}>Sequência</Text>
                            <Text style={estilos.valor}>
                                {semana.sequencia}
                                <Text style={estilos.valorUnidade}>d</Text>
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={estilos.card}>
                    <View style={estilos.cardCabecalho}>
                        <Text style={estilos.cardTitulo}>Meta de treinos</Text>
                        <Text style={estilos.porcentagem}>{meta.porcentagem}%</Text>
                    </View>

                    <Text style={estilos.metaDescricao}>
                        {meta.porcentagem >= 100
                            ? "Meta atingida! Continue mantendo o ritmo."
                            : "Você está indo bem! Continue mantendo o ritmo."}
                    </Text>

                    <View style={estilos.linha}>
                        <View
                            style={[
                                estilos.progresso,
                                { width: `${meta.porcentagem}%` },
                            ]}
                        />
                    </View>

                    <View style={estilos.metaRodape}>
                        <Text style={estilos.metaTexto}>
                            {meta.realizados} de {meta.meta} treinos
                        </Text>
                        <Text style={estilos.metaTexto}>{meta.porcentagem}%</Text>
                    </View>
                </View>

                <Pressable
                    style={({ pressed }) => [
                        estilos.proximoTreino,
                        { opacity: pressed ? 0.9 : 1 },
                    ]}
                    onPress={() => router.push("/treino-iniciar")}
                >
                    <View style={{ flex: 1 }}>
                        <Text style={estilos.proximoLabel}>PRÓXIMO TREINO</Text>
                        <Text style={estilos.proximoTitulo}>{proximoTreino.nome}</Text>
                        <Text style={estilos.proximoDescricao}>{descricaoProximo}</Text>
                    </View>

                    <View style={estilos.seta}>
                        <Text style={estilos.setaTexto}>→</Text>
                    </View>
                </Pressable>

            </SafeAreaView>
        </ScrollView>
    );
}

const estilos = StyleSheet.create({
    container: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 25,
        paddingBottom: 30,
    },
    loadingArea: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
        gap: 16,
        backgroundColor: Cores.secundaria,
    },
    loadingTexto: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio1,
        textAlign: "center",
    },
    loadingDetalhe: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        textAlign: "center",
    },
    botaoTentar: {
        marginTop: 12,
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Cores.laranja,
    },
    botaoTentarTexto: {
        color: Cores.laranja,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio1,
    },
    cabecalho: {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 35,
    },
    ola: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.titulo1,
        fontSize: Fontes.grande3,
    },
    nome: {
        color: Cores.laranja,
        fontFamily: Fontes.titulo1,
        fontSize: Fontes.grande4,
        marginTop: 2,
    },
    perfilIcone: {
        width: 80,
        height: 80,
        borderWidth: 2,
        borderColor: Cores.laranja,
        borderRadius: 50,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: `${Cores.primaria}60`,
    },
    perfilCabeca: {
        width: 20,
        height: 20,
        borderWidth: 2.5,
        borderColor: Cores.laranja,
        borderRadius: 20,
        marginBottom: 3,
    },
    perfilCorpo: {
        width: 40,
        height: 22,
        borderWidth: 2.5,
        borderColor: Cores.laranja,
        borderBottomWidth: 0,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
    },
    card: {
        width: "100%",
        backgroundColor: `${Cores.primaria}50`,
        borderWidth: 1,
        borderColor: `${Cores.laranja}55`,
        borderRadius: 16,
        padding: 20,
        marginBottom: 18,
    },
    cardCabecalho: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 18,
    },
    cardTitulo: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.grande1,
    },
    cardPeriodo: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
    },
    estatisticas: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 5,
    },
    estatistica: {
        flex: 1,
        alignItems: "center",
    },
    estatisticaTitulo: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        marginBottom: 4,
    },
    valor: {
        color: Cores.branco,
        fontFamily: Fontes.titulo1,
        fontSize: Fontes.medio2,
    },
    valorUnidade: {
        color: Cores.cinza_clara,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
    },
    grafico: {
        marginTop: 20,
        marginBottom: 20,
    },
    porcentagem: {
        color: Cores.laranja,
        fontFamily: Fontes.titulo1,
        fontSize: Fontes.medio2,
    },
    metaDescricao: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        marginBottom: 14,
    },
    linha: {
        width: "100%",
        height: 13,
        backgroundColor: `${Cores.preto}80`,
        borderRadius: 20,
        overflow: "hidden",
    },
    progresso: {
        height: "100%",
        backgroundColor: Cores.laranja,
        borderRadius: 20,
    },
    metaRodape: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 10,
    },
    metaTexto: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
    },
    proximoTreino: {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: Cores.laranja,
        borderRadius: 16,
        padding: 20,
    },
    proximoLabel: {
        color: `${Cores.branco}B0`,
        fontFamily: Fontes.titulo1,
        fontSize: 10,
        letterSpacing: 1,
    },
    proximoTitulo: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.grande1,
        marginTop: 4,
    },
    proximoDescricao: {
        color: `${Cores.branco}CC`,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        marginTop: 3,
    },
    seta: {
        width: 42,
        height: 42,
        borderRadius: 50,
        backgroundColor: `${Cores.preto}30`,
        justifyContent: "center",
        alignItems: "center",
    },
    setaTexto: {
        color: Cores.branco,
        fontSize: 24,
        fontFamily: Fontes.titulo1,
    },
});