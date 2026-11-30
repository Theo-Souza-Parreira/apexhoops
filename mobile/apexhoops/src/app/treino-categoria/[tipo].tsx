import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";
import { chamarApi } from "@/services/Api";
import { ExercicioTreino } from "@/types/Treino";

type RespostaExercicios = {
    tipo: "bola" | "fisico";
    total: number;
    exercicios: ExercicioTreino[];
};

const COR_ATRIBUTO: Record<string, string> = {
    Arremesso: "#FF6200",
    Finalização: "#00A86B",
    Passe: "#3B82F6",
    Drible: "#A855F7",
    Condicionamento: "#EF4444",
    "Mão Fraca": "#EAB308",
    Defesa: "#14B8A6",
};

function corDoAtributo(atributo: string): string {
    return COR_ATRIBUTO[atributo] ?? Cores.laranja;
}

export default function TreinoCategoria() {
    const { tipo } = useLocalSearchParams<{ tipo: string }>();

    const tipoValido = tipo === "bola" || tipo === "fisico";

    const [exercicios, setExercicios] = useState<ExercicioTreino[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState<string | null>(null);

    useEffect(() => {
        if (!tipoValido) {
            setCarregando(false);
            setErro("Tipo inválido. Use 'bola' ou 'fisico'.");
            return;
        }

        let cancelado = false;

        async function buscar() {
            try {
                setErro(null);
                const dados = await chamarApi<RespostaExercicios>(
                    `/v1/exercicios?tipo=${tipo}`
                );
                if (!cancelado) setExercicios(dados.exercicios);
            } catch (e: any) {
                if (!cancelado) {
                    console.log("ERRO API (categoria):", e.message);
                    setErro(e.message);
                }
            } finally {
                if (!cancelado) setCarregando(false);
            }
        }

        buscar();
        return () => { cancelado = true; };
    }, [tipo, tipoValido]);

    const titulo = tipo === "bola" ? "Exercícios com bola" : "Exercícios físicos";
    const subtitulo =
        tipo === "bola"
            ? "Controle de bola, arremesso, passe, drible e defesa"
            : "Preparação física, agilidade e condicionamento";

    return (
        <LinearGradient
            colors={[Cores.primaria, Cores.preto, Cores.musgo]}
            locations={[0, 0.5, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={estilos.fundo}
        >
            <SafeAreaView style={estilos.container}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={estilos.scrollConteudo}
                >
                    <Pressable onPress={() => router.back()}>
                        <Text style={estilos.voltar}>← Voltar</Text>
                    </Pressable>

                    <View style={estilos.cabecalho}>
                        <Text style={estilos.titulo}>{titulo}</Text>
                        <Text style={estilos.subtitulo}>{subtitulo}</Text>
                    </View>

                    {carregando && (
                        <View style={estilos.centro}>
                            <ActivityIndicator size="large" color={Cores.laranja} />
                            <Text style={estilos.info}>Carregando exercícios...</Text>
                        </View>
                    )}

                    {!carregando && erro && (
                        <View style={estilos.centro}>
                            <MaterialIcons
                                name="error-outline"
                                size={42}
                                color={Cores.laranja}
                            />
                            <Text style={estilos.erroTitulo}>
                                Não foi possível carregar.
                            </Text>
                            <Text style={estilos.erroDetalhe}>{erro}</Text>
                        </View>
                    )}

                    {!carregando && !erro && exercicios.length === 0 && (
                        <View style={estilos.centro}>
                            <MaterialIcons
                                name="inbox"
                                size={42}
                                color={Cores.cinza_clara}
                            />
                            <Text style={estilos.info}>
                                Nenhum exercício nesta categoria ainda.
                            </Text>
                        </View>
                    )}

                    {!carregando &&
                        !erro &&
                        exercicios.map((exercicio) => (
                            <View key={exercicio.id} style={estilos.card}>
                                <View style={estilos.cardCabecalho}>
                                    <View
                                        style={[
                                            estilos.badgeAtributo,
                                            { backgroundColor: corDoAtributo(exercicio.atributo) },
                                        ]}
                                    >
                                        <Text style={estilos.badgeAtributoTexto}>
                                            {exercicio.atributo}
                                        </Text>
                                    </View>

                                    {exercicio.nivel && (
                                        <Text style={estilos.nivel}>
                                            {exercicio.nivel}
                                        </Text>
                                    )}
                                </View>

                                <Text style={estilos.nomeExercicio}>
                                    {exercicio.nome}
                                </Text>

                                {exercicio.objetivo && (
                                    <Text style={estilos.objetivo} numberOfLines={2}>
                                        {exercicio.objetivo}
                                    </Text>
                                )}

                                <View style={estilos.rodape}>
                                    <Text style={estilos.meta}>
                                        Meta: {formatarMeta(exercicio)}
                                    </Text>

                                    <Pressable
                                        onPress={() =>
                                            router.push(
                                                `/treino-iniciar?exercicioId=${encodeURIComponent(exercicio.id)}`
                                            )
                                        }
                                        style={({ pressed }) => [
                                            estilos.botaoIniciar,
                                            { opacity: pressed ? 0.85 : 1 },
                                        ]}
                                    >
                                        <MaterialIcons
                                            name="play-arrow"
                                            size={18}
                                            color={Cores.branco}
                                        />
                                        <Text style={estilos.botaoIniciarTexto}>
                                            Iniciar
                                        </Text>
                                    </Pressable>
                                </View>
                            </View>
                        ))}
                </ScrollView>
            </SafeAreaView>
        </LinearGradient>
    );
}

function formatarMeta(ex: ExercicioTreino): string {
    if (ex.medicao === "concluido") return "concluir";
    if (ex.medicao === "tempo") return `${ex.meta} min`;
    if (ex.medicao === "repeticoes") return `${ex.meta} reps`;
    return `${ex.meta} acertos`;
}

const estilos = StyleSheet.create({
    fundo: {
        flex: 1,
    },

    container: {
        flex: 1,
    },

    scrollConteudo: {
        paddingHorizontal: 24,
        paddingTop: 25,
        paddingBottom: 30,
    },

    voltar: {
        color: Cores.laranja,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.medio1,
        marginBottom: 20,
    },

    cabecalho: {
        marginBottom: 25,
    },

    titulo: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.grande3,
    },

    subtitulo: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        marginTop: 6,
        lineHeight: 18,
    },

    centro: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 60,
        gap: 12,
    },

    info: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        textAlign: "center",
    },

    erroTitulo: {
        color: Cores.laranja,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio1,
    },

    erroDetalhe: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        textAlign: "center",
    },

    card: {
        width: "100%",
        backgroundColor: `${Cores.primaria}50`,
        borderWidth: 1,
        borderColor: `${Cores.laranja}55`,
        borderRadius: 16,
        padding: 18,
        marginBottom: 14,
    },

    cardCabecalho: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
    },

    badgeAtributo: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },

    badgeAtributoTexto: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: 11,
        letterSpacing: 0.5,
    },

    nivel: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
    },

    nomeExercicio: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio2,
        marginBottom: 6,
    },

    objetivo: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        lineHeight: 18,
        marginBottom: 14,
    },

    rodape: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    meta: {
        color: Cores.cinza_clara,
        fontFamily: Fontes.primaria,
        fontSize: Fontes.pequeno,
    },

    botaoIniciar: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: Cores.laranja,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
    },

    botaoIniciarTexto: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.pequeno,
    },
});