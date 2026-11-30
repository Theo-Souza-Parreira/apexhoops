import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";
import { chamarApi } from "@/services/Api";
import { ExercicioTreino } from "@/types/Treino";

type RespostaCatalogo = {
    tipo: string;
    total: number;
    exercicios: ExercicioTreino[];
};

type FiltroTipo = "todos" | "bola" | "fisico";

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

function formatarMeta(ex: ExercicioTreino): string {
    if (ex.medicao === "concluido") return "concluir";
    if (ex.medicao === "tempo") return `${ex.meta} min`;
    if (ex.medicao === "repeticoes") return `${ex.meta} reps`;
    return `${ex.meta} acertos`;
}

export default function TreinoCriar() {
    const [catalogo, setCatalogo] = useState<ExercicioTreino[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState<string | null>(null);

    const [nome, setNome] = useState("");
    const [filtro, setFiltro] = useState<FiltroTipo>("todos");
    const [selecionados, setSelecionados] = useState<Record<string, ExercicioTreino>>({});
    const [salvando, setSalvando] = useState(false);

    // --------------------------------------------------
    // Carrega o catálogo completo
    // --------------------------------------------------
    useEffect(() => {
        let cancelado = false;

        async function buscar() {
            try {
                const dados = await chamarApi<RespostaCatalogo>("/v1/exercicios");
                if (!cancelado) setCatalogo(dados.exercicios);
            } catch (e: any) {
                if (!cancelado) setErro(e.message);
            } finally {
                if (!cancelado) setCarregando(false);
            }
        }

        buscar();
        return () => { cancelado = true; };
    }, []);

    const filtrados = useMemo(() => {
        if (filtro === "todos") return catalogo;
        return catalogo.filter((e) => e.tipo === filtro);
    }, [catalogo, filtro]);

    const listaSelecionados = Object.values(selecionados);
    const totalSelecionados = listaSelecionados.length;

    const tempoEstimado = useMemo(() => {
        let total = 0;
        for (const ex of listaSelecionados) {
            if (ex.medicao === "tempo") total += ex.meta;
            else total += 2; // estimativa para acertos/repetições/concluído
        }
        return total;
    }, [listaSelecionados]);

    // --------------------------------------------------
    // Ações
    // --------------------------------------------------
    const alternar = (ex: ExercicioTreino) => {
        setSelecionados((atual) => {
            if (atual[ex.id]) {
                const copia = { ...atual };
                delete copia[ex.id];
                return copia;
            }
            return { ...atual, [ex.id]: ex };
        });
    };

    const limparTudo = () => setSelecionados({});

    const salvar = async (iniciarDepois: boolean) => {
        if (totalSelecionados === 0) return;

        setSalvando(true);
        try {
            const resp = await chamarApi<{ id: string }>("/v1/meus-treinos", {
                method: "POST",
                body: {
                    nome: nome.trim(),
                    exercicios: listaSelecionados,
                },
            });

            if (iniciarDepois) {
                router.replace(`/treino-iniciar?treinoId=${resp.id}`);
            } else {
                Alert.alert(
                    "Treino salvo",
                    "Você pode acessá-lo em Meus treinos.",
                    [{ text: "OK", onPress: () => router.back() }]
                );
            }
        } catch (e: any) {
            Alert.alert("Erro", e.message);
        } finally {
            setSalvando(false);
        }
    };

    // --------------------------------------------------
    // Estados de carregamento / erro
    // --------------------------------------------------
    if (carregando) {
        return (
            <LinearGradient
                colors={[Cores.primaria, Cores.preto, Cores.musgo]}
                locations={[0, 0.5, 1]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={estilos.fundo}
            >
                <SafeAreaView style={estilos.container}>
                    <Pressable onPress={() => router.back()}>
                        <Text style={estilos.voltar}>← Voltar</Text>
                    </Pressable>
                    <View style={estilos.centro}>
                        <ActivityIndicator size="large" color={Cores.laranja} />
                        <Text style={estilos.info}>Carregando exercícios...</Text>
                    </View>
                </SafeAreaView>
            </LinearGradient>
        );
    }

    if (erro) {
        return (
            <LinearGradient
                colors={[Cores.primaria, Cores.preto, Cores.musgo]}
                locations={[0, 0.5, 1]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={estilos.fundo}
            >
                <SafeAreaView style={estilos.container}>
                    <Pressable onPress={() => router.back()}>
                        <Text style={estilos.voltar}>← Voltar</Text>
                    </Pressable>
                    <View style={estilos.centro}>
                        <MaterialIcons name="error-outline" size={42} color={Cores.laranja} />
                        <Text style={estilos.erroTitulo}>Erro ao carregar exercícios</Text>
                        <Text style={estilos.info}>{erro}</Text>
                    </View>
                </SafeAreaView>
            </LinearGradient>
        );
    }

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
                        <Text style={estilos.titulo}>Criar treinamento</Text>
                        <Text style={estilos.subtitulo}>
                            Selecione os exercícios que quer incluir
                        </Text>
                    </View>

                    {/* Nome */}
                    <TextInput
                        style={estilos.campoNome}
                        placeholder="Nome do treino (opcional)"
                        placeholderTextColor={Cores.cinza_clara}
                        value={nome}
                        onChangeText={setNome}
                        maxLength={40}
                    />

                    {/* Filtros */}
                    <View style={estilos.filtros}>
                        {(["todos", "bola", "fisico"] as FiltroTipo[]).map((f) => (
                            <Pressable
                                key={f}
                                onPress={() => setFiltro(f)}
                                style={[
                                    estilos.chip,
                                    filtro === f && estilos.chipAtivo,
                                ]}
                            >
                                <Text
                                    style={[
                                        estilos.chipTexto,
                                        filtro === f && estilos.chipTextoAtivo,
                                    ]}
                                >
                                    {f === "todos" ? "Todos" : f === "bola" ? "Com bola" : "Físico"}
                                </Text>
                            </Pressable>
                        ))}
                    </View>

                    {/* Lista de exercícios */}
                    {filtrados.map((ex) => {
                        const marcado = !!selecionados[ex.id];
                        return (
                            <Pressable
                                key={ex.id}
                                onPress={() => alternar(ex)}
                                style={[
                                    estilos.cardExercicio,
                                    marcado && estilos.cardExercicioMarcado,
                                ]}
                            >
                                <View style={estilos.checkbox}>
                                    {marcado && (
                                        <MaterialIcons
                                            name="check"
                                            size={18}
                                            color={Cores.branco}
                                        />
                                    )}
                                </View>

                                <View style={{ flex: 1 }}>
                                    <View style={estilos.linhaSuperior}>
                                        <View
                                            style={[
                                                estilos.badgeAtributo,
                                                { backgroundColor: corDoAtributo(ex.atributo) },
                                            ]}
                                        >
                                            <Text style={estilos.badgeAtributoTexto}>
                                                {ex.atributo}
                                            </Text>
                                        </View>

                                        {ex.nivel && (
                                            <Text style={estilos.nivel}>{ex.nivel}</Text>
                                        )}
                                    </View>

                                    <Text style={estilos.nomeExercicio}>{ex.nome}</Text>
                                    <Text style={estilos.meta}>Meta: {formatarMeta(ex)}</Text>
                                </View>
                            </Pressable>
                        );
                    })}
                </ScrollView>

                {/* Rodapé fixo */}
                <View style={estilos.rodape}>
                    <View style={estilos.resumo}>
                        <Text style={estilos.resumoTexto}>
                            {totalSelecionados} selecionado{totalSelecionados !== 1 ? "s" : ""}
                        </Text>
                        {totalSelecionados > 0 && (
                            <>
                                <Text style={estilos.resumoTexto}>•</Text>
                                <Text style={estilos.resumoTexto}>
                                    ~{tempoEstimado} min
                                </Text>
                            </>
                        )}

                        {totalSelecionados > 0 && (
                            <Pressable onPress={limparTudo}>
                                <Text style={estilos.limpar}>Limpar</Text>
                            </Pressable>
                        )}
                    </View>

                    <View style={estilos.botoes}>
                        <Pressable
                            disabled={totalSelecionados === 0 || salvando}
                            onPress={() => salvar(false)}
                            style={[
                                estilos.botaoSecundario,
                                (totalSelecionados === 0 || salvando) && { opacity: 0.4 },
                            ]}
                        >
                            <Text style={estilos.botaoSecundarioTexto}>Salvar</Text>
                        </Pressable>

                        <Pressable
                            disabled={totalSelecionados === 0 || salvando}
                            onPress={() => salvar(true)}
                            style={[
                                estilos.botaoPrimario,
                                (totalSelecionados === 0 || salvando) && { opacity: 0.4 },
                            ]}
                        >
                            <MaterialIcons name="play-arrow" size={18} color={Cores.branco} />
                            <Text style={estilos.botaoPrimarioTexto}>
                                {salvando ? "Salvando..." : "Salvar e iniciar"}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </SafeAreaView>
        </LinearGradient>
    );
}

const estilos = StyleSheet.create({
    fundo: { flex: 1 },
    container: { flex: 1 },
    scrollConteudo: {
        paddingHorizontal: 24,
        paddingTop: 25,
        paddingBottom: 140,
    },

    voltar: {
        color: Cores.laranja,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.medio1,
        marginBottom: 20,
    },

    cabecalho: { marginBottom: 20 },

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
    },

    campoNome: {
        width: "100%",
        height: 50,
        backgroundColor: `${Cores.cinza_clara}20`,
        color: Cores.branco,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.medio1,
        paddingHorizontal: 15,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: Cores.cinza_escuro,
        marginBottom: 16,
    },

    filtros: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 16,
    },

    chip: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: `${Cores.cinza_clara}15`,
        borderWidth: 1,
        borderColor: Cores.cinza_escuro,
    },

    chipAtivo: {
        backgroundColor: `${Cores.laranja}30`,
        borderColor: Cores.laranja,
    },

    chipTexto: {
        color: Cores.branco,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
    },

    chipTextoAtivo: {
        color: Cores.laranja,
        fontFamily: Fontes.titulo2,
    },

    cardExercicio: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: `${Cores.primaria}50`,
        borderWidth: 1,
        borderColor: `${Cores.laranja}40`,
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
    },

    cardExercicioMarcado: {
        borderColor: Cores.laranja,
        backgroundColor: `${Cores.laranja}15`,
    },

    checkbox: {
        width: 26,
        height: 26,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: Cores.laranja,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "transparent",
    },

    linhaSuperior: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 6,
    },

    badgeAtributo: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
    },

    badgeAtributoTexto: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: 10,
    },

    nivel: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: 11,
    },

    nomeExercicio: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio1,
    },

    meta: {
        color: Cores.cinza_clara,
        fontFamily: Fontes.primaria,
        fontSize: Fontes.pequeno,
        marginTop: 3,
    },

    centro: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        paddingHorizontal: 24,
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

    rodape: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 24,
        backgroundColor: Cores.musgo,
        borderTopWidth: 2,
        borderTopColor: Cores.cinza_escuro,
    },

    resumo: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 10,
    },

    resumoTexto: {
        color: Cores.textoSecundaria,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
    },

    limpar: {
        color: Cores.laranja,
        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,
        marginLeft: "auto",
    },

    botoes: {
        flexDirection: "row",
        gap: 10,
    },

    botaoSecundario: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Cores.laranja,
        alignItems: "center",
        justifyContent: "center",
    },

    botaoSecundarioTexto: {
        color: Cores.laranja,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio1,
    },

    botaoPrimario: {
        flex: 2,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: Cores.laranja,
        paddingVertical: 14,
        borderRadius: 12,
    },

    botaoPrimarioTexto: {
        color: Cores.branco,
        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio1,
    },
});