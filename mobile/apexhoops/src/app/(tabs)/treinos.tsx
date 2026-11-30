import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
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

type TreinoResumo = {
    id: string;
    nome: string;
    criadoEm: string;
    totalExercicios: number;
    totalBola: number;
    totalFisico: number;
};

type RespostaMeusTreinos = {
    total: number;
    treinos: TreinoResumo[];
};

export default function Treinos() {

    const [meusTreinos, setMeusTreinos] = useState<TreinoResumo[]>([]);
    const [carregando, setCarregando] = useState(true);

    const carregar = useCallback(async () => {
        try {
            const dados = await chamarApi<RespostaMeusTreinos>("/v1/meus-treinos");
            setMeusTreinos(dados.treinos);
        } catch (e: any) {
            console.log("ERRO API (meus-treinos):", e.message);
        } finally {
            setCarregando(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            carregar();
        }, [carregar])
    );

    const excluir = (id: string, nome: string) => {
        Alert.alert(
            "Excluir treino",
            `Deseja excluir "${nome}"? Essa ação não pode ser desfeita.`,
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Excluir",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await chamarApi(`/v1/meus-treinos/${id}`, {
                                method: "DELETE",
                            });
                            setMeusTreinos((atual) =>
                                atual.filter((t) => t.id !== id)
                            );
                        } catch (e: any) {
                            Alert.alert("Erro", e.message);
                        }
                    },
                },
            ]
        );
    };

    return (
        <ScrollView showsVerticalScrollIndicator={false}>
            <LinearGradient
                colors={[Cores.primaria, Cores.preto, Cores.musgo]}
                locations={[0, 0.5, 1]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={estilos.fundo}
            >
                <SafeAreaView style={estilos.container}>

                    <View style={estilos.cabecalho}>
                        <Text style={estilos.titulo}>Treinos</Text>
                        <Text style={estilos.subtitulo}>
                            Escolha um treino e evolua
                        </Text>
                    </View>

                    {/* TREINO DE HOJE */}
                    <View style={estilos.cardDestaque}>
                        <Text style={estilos.label}>TREINO DE HOJE</Text>
                        <Text style={estilos.cardDestaqueTitulo}>Plano de treino</Text>
                        <Text style={estilos.cardDestaqueTexto}>
                            Treino completo desenvolvido para você.
                        </Text>

                        <Pressable
                            style={({ pressed }) => [
                                estilos.botaoIniciar,
                                { opacity: pressed ? 0.9 : 1 },
                            ]}
                            onPress={() => router.push("/treino-iniciar")}
                        >
                            <Text style={estilos.botaoIniciarTexto}>
                                Iniciar treino
                            </Text>
                        </Pressable>
                    </View>

                    {/* CRIAR TREINAMENTO */}
                    <Pressable
                        style={({ pressed }) => [
                            estilos.linha,
                            { opacity: pressed ? 0.85 : 1 },
                        ]}
                        onPress={() => router.push("/treino-criar")}
                    >
                        <View>
                            <Text style={estilos.linhaTitulo}>
                                Criar treinamento
                            </Text>
                            <Text style={estilos.linhaSubtitulo}>
                                Monte seu próprio treino
                            </Text>
                        </View>

                        <View style={estilos.iconeMais}>
                            <MaterialIcons name="add" size={20} color={Cores.branco} />
                        </View>
                    </Pressable>

                    {/* MEUS TREINOS */}
                    {carregando && (
                        <View style={estilos.centro}>
                            <ActivityIndicator size="small" color={Cores.laranja} />
                        </View>
                    )}

                    {!carregando && meusTreinos.length > 0 && (
                        <>
                            <Text style={estilos.secaoTitulo}>Meus treinos</Text>

                            {meusTreinos.map((t) => (
                                <View key={t.id} style={estilos.cardMeuTreino}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={estilos.meuTreinoNome}>
                                            {t.nome}
                                        </Text>
                                        <Text style={estilos.meuTreinoMeta}>
                                            {t.totalExercicios} exercício
                                            {t.totalExercicios !== 1 ? "s" : ""}
                                            {t.totalBola > 0 && ` • ${t.totalBola} com bola`}
                                            {t.totalFisico > 0 && ` • ${t.totalFisico} físico`}
                                        </Text>
                                    </View>

                                    <Pressable
                                        onPress={() =>
                                            router.push(
                                                `/treino-iniciar?treinoId=${t.id}`
                                            )
                                        }
                                        style={({ pressed }) => [
                                            estilos.botaoPlay,
                                            { opacity: pressed ? 0.85 : 1 },
                                        ]}
                                    >
                                        <MaterialIcons
                                            name="play-arrow"
                                            size={22}
                                            color={Cores.branco}
                                        />
                                    </Pressable>

                                    <Pressable
                                        onPress={() => excluir(t.id, t.nome)}
                                        style={({ pressed }) => [
                                            estilos.botaoLixeira,
                                            { opacity: pressed ? 0.85 : 1 },
                                        ]}
                                    >
                                        <MaterialIcons
                                            name="delete-outline"
                                            size={20}
                                            color={Cores.cinza_clara}
                                        />
                                    </Pressable>
                                </View>
                            ))}
                        </>
                    )}

                    {/* CATEGORIAS */}
                    <Text style={estilos.secaoTitulo}>Categorias</Text>

                    <Pressable
                        style={({ pressed }) => [
                            estilos.linha,
                            { opacity: pressed ? 0.85 : 1 },
                        ]}
                        onPress={() => router.push("/treino-categoria/bola")}
                    >
                        <View>
                            <Text style={estilos.linhaTitulo}>Ex com bola</Text>
                            <Text style={estilos.linhaSubtitulo}>
                                Controle de bola e mudança de direção
                            </Text>
                        </View>

                        <MaterialIcons
                            name="chevron-right"
                            size={26}
                            color={Cores.laranja}
                        />
                    </Pressable>

                    <Pressable
                        style={({ pressed }) => [
                            estilos.linha,
                            { opacity: pressed ? 0.85 : 1 },
                        ]}
                        onPress={() => router.push("/treino-categoria/fisico")}
                    >
                        <View>
                            <Text style={estilos.linhaTitulo}>Ex físicos</Text>
                            <Text style={estilos.linhaSubtitulo}>
                                Exercícios para melhorar o corpo
                            </Text>
                        </View>

                        <MaterialIcons
                            name="chevron-right"
                            size={26}
                            color={Cores.laranja}
                        />
                    </Pressable>

                </SafeAreaView>
            </LinearGradient>
        </ScrollView>
    );
}

const estilos = StyleSheet.create({
    fundo: { flexGrow: 1 },
    container: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 25,
        paddingBottom: 30,
    },

    cabecalho: { marginBottom: 25 },

    titulo: {
        color: Cores.laranja,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.grande4,
    },

    subtitulo: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.medio1,
        marginTop: 4,
    },

    cardDestaque: {
        width: "100%",
        backgroundColor: `${Cores.primaria}50`,
        borderWidth: 1,
        borderColor: `${Cores.laranja}55`,
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
    },

    label: {
        color: Cores.laranja,
        fontFamily: Fontes.titulo1,
        fontSize: 10,
        letterSpacing: 1,
    },

    cardDestaqueTitulo: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.grande2,
        marginTop: 4,
    },

    cardDestaqueTexto: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.medio1,
        marginTop: 6,
        marginBottom: 16,
    },

    botaoIniciar: {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Cores.laranja,
        borderRadius: 30,
        paddingVertical: 14,
    },

    botaoIniciarTexto: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio1,
    },

    secaoTitulo: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.grande1,
        marginTop: 6,
        marginBottom: 14,
    },

    linha: {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: `${Cores.primaria}50`,
        borderWidth: 1,
        borderColor: `${Cores.laranja}30`,
        borderRadius: 16,
        paddingVertical: 18,
        paddingHorizontal: 20,
        marginBottom: 14,
    },

    linhaTitulo: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio2,
    },

    linhaSubtitulo: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        marginTop: 3,
    },

    iconeMais: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Cores.laranja,
        alignItems: "center",
        justifyContent: "center",
    },

    centro: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 20,
    },

    cardMeuTreino: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: `${Cores.primaria}50`,
        borderWidth: 1,
        borderColor: `${Cores.laranja}30`,
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: 16,
        marginBottom: 10,
    },

    meuTreinoNome: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio1,
    },

    meuTreinoMeta: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        marginTop: 3,
    },

    botaoPlay: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: Cores.laranja,
        alignItems: "center",
        justifyContent: "center",
    },

    botaoLixeira: {
        width: 38,
        height: 38,
        borderRadius: 19,
        borderWidth: 1,
        borderColor: `${Cores.cinza_escuro}`,
        alignItems: "center",
        justifyContent: "center",
    },
});