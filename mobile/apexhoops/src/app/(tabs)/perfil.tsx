import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useState } from "react";
import { Alert, Image } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { doc, updateDoc } from "firebase/firestore";
import { autenticacao, banco } from "@/services/Firebase";
import { enviarImagem } from "@/services/uploadImagem";


import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";

import { useAutenticacao } from "@/hooks/useAutenticacao";

// Mesmos códigos de posição usados no cadastro (novoUsuario.tsx)
const nomesPosicao: Record<string, string> = {
    PG: "Armador",
    SG: "Ala-armador",
    SF: "Ala",
    PF: "Ala-pivô",
    C: "Pivô",
};

export default function Perfil() {

    const { usuarioContexto, deslogar, deslogarContexto, logarContexto } =
        useAutenticacao();

        const [enviandoFoto, setEnviandoFoto] = useState(false);

        async function alterarFotoPerfil() {
        try {
            const permissao =
            await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permissao.granted) {
            Alert.alert(
                "Permissão necessária",
                "Permita o acesso à galeria para escolher sua foto."
            );
            return;
            }

            const resultado = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
            });

            if (resultado.canceled) return;

            const uid = autenticacao.currentUser?.uid;

            if (!uid || !usuarioContexto) {
            Alert.alert("Erro", "Não foi possível identificar sua conta.");
            return;
            }

            setEnviandoFoto(true);

            const urlFoto = await enviarImagem(resultado.assets[0].uri);

            await updateDoc(doc(banco, "usuarios", uid), {
            fotoPerfil: urlFoto,
            });

            await logarContexto({
            ...usuarioContexto,
            fotoPerfil: urlFoto,
            });

            Alert.alert("Sucesso", "Sua foto de perfil foi atualizada!");
        } catch (erro) {
            console.error("Erro ao atualizar foto:", erro);

            Alert.alert(
            "Não foi possível atualizar",
            erro instanceof Error ? erro.message : "Tente novamente."
            );
        } finally {
            setEnviandoFoto(false);
        }
        }

    const sair = async () => {
        await deslogar();
        await deslogarContexto();
        router.replace("/");
    };

    const posicao = usuarioContexto?.posicao
        ? nomesPosicao[usuarioContexto.posicao] ?? usuarioContexto.posicao
        : "—";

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

                    {/* =========================
                        CABEÇALHO
                    ========================= */}

                    <View style={estilos.cabecalho}>

                        <Pressable
                            style={estilos.perfilIcone}
                            onPress={alterarFotoPerfil}
                            disabled={enviandoFoto}
                            accessibilityLabel="Alterar foto de perfil"
                        >
                            {usuarioContexto?.fotoPerfil ? (
                                <Image
                                source={{ uri: usuarioContexto.fotoPerfil }}
                                style={estilos.fotoPerfil}
                                />
                            ) : (
                                <View style={estilos.iconePerfilPadrao}>
                                <MaterialIcons
                                    name="person"
                                    size={48}
                                    color={Cores.laranja}
                                />
                                </View>
                            )}

                            <View style={estilos.botaoCamera}>
                                <MaterialIcons
                                    name={enviandoFoto ? "hourglass-top" : "camera-alt"}
                                    size={16}
                                    color="#FFFFFF"
                                />
                            </View>
                        </Pressable>

                        <Text style={estilos.nome}>
                            {usuarioContexto?.nome ?? "—"}
                        </Text>

                        <Text style={estilos.email}>
                            {usuarioContexto?.email ?? "—"}
                        </Text>

                    </View>

                    {/* =========================
                        PERFIL DO ATLETA
                    ========================= */}

                    <View style={estilos.card}>

                        <Text style={estilos.cardTitulo}>
                            Perfil do atleta
                        </Text>

                        <View style={estilos.linhaInfo}>
                            <Text style={estilos.infoLabel}>
                                Posição
                            </Text>

                            <Text style={estilos.infoValor}>
                                {posicao}
                            </Text>
                        </View>

                        <View style={estilos.linhaInfo}>
                            <Text style={estilos.infoLabel}>
                                Mão dominante
                            </Text>

                            <Text style={estilos.infoValor}>
                                {usuarioContexto?.mao || "—"}
                            </Text>
                        </View>

                        <View style={estilos.linhaInfo}>
                            <Text style={estilos.infoLabel}>
                                Nível
                            </Text>

                            <Text style={estilos.infoValor}>
                                {usuarioContexto?.nivel || "—"}
                            </Text>
                        </View>

                        <View style={[estilos.linhaInfo, estilos.linhaInfoUltima]}>
                            <Text style={estilos.infoLabel}>
                                Experiência
                            </Text>

                            <Text style={estilos.infoValor}>
                                {usuarioContexto?.experiencia || "—"}
                            </Text>
                        </View>

                    </View>

                    {/* =========================
                        SAIR
                    ========================= */}

                    <Pressable
                        style={({ pressed }) => [
                            estilos.botaoSair,
                            { opacity: pressed ? 0.85 : 1 },
                        ]}
                        onPress={sair}
                    >
                        <MaterialIcons
                            name="logout"
                            size={20}
                            color={Cores.laranja}
                        />

                        <Text style={estilos.botaoSairTexto}>
                            Sair
                        </Text>
                    </Pressable>

                </SafeAreaView>
            </LinearGradient>
        </ScrollView>
    );
}

const estilos = StyleSheet.create({

    fundo: {
        flexGrow: 1,
    },

    container: {
        flexGrow: 1,

        paddingHorizontal: 24,
        paddingTop: 25,
        paddingBottom: 30,
    },

    // =========================
    // CABEÇALHO
    // =========================

    cabecalho: {
        alignItems: "center",

        marginBottom: 25,
    },

    perfilIcone: {
        width: 90,
        height: 90,

        borderWidth: 2,
        borderColor: Cores.laranja,

        borderRadius: 50,

        justifyContent: "center",
        alignItems: "center",

        backgroundColor: `${Cores.primaria}60`,

        marginBottom: 14,
    },

    fotoPerfil: {
        width: 90,
        height: 90,
        borderRadius: 45,
    },

    iconePerfilPadrao: {
        width: 90,
        height: 90,
        borderRadius: 45,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Cores.preto,
    },

    botaoCamera: {
        position: "absolute",
        right: 0,
        bottom: 0,
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Cores.laranja,
        borderWidth: 2,
        borderColor: Cores.preto,
    },

    nome: {
        color: Cores.branco,

        fontFamily: Fontes.titulo2,
        fontSize: Fontes.grande3,

        textAlign: "center",
    },

    email: {
        color: Cores.textoSecundaria,

        fontFamily: Fontes.secundaria,
        fontSize: Fontes.pequeno,

        marginTop: 4,
    },

    // =========================
    // CARD
    // =========================

    card: {
        width: "100%",

        backgroundColor: `${Cores.primaria}50`,

        borderWidth: 1,
        borderColor: `${Cores.laranja}55`,

        borderRadius: 16,

        padding: 20,

        marginBottom: 18,
    },

    cardTitulo: {
        color: Cores.branco,

        fontFamily: Fontes.titulo2,
        fontSize: Fontes.grande1,

        marginBottom: 14,
    },

    linhaInfo: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",

        paddingVertical: 12,

        borderBottomWidth: 1,
        borderBottomColor: `${Cores.cinza_escuro}80`,
    },

    linhaInfoUltima: {
        borderBottomWidth: 0,

        paddingBottom: 0,
    },

    infoLabel: {
        color: Cores.textoSecundaria,

        fontFamily: Fontes.secundaria,
        fontSize: Fontes.medio1,
    },

    infoValor: {
        color: Cores.branco,

        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio1,
    },

    // =========================
    // SAIR
    // =========================

    botaoSair: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",

        borderWidth: 1,
        borderColor: `${Cores.laranja}55`,

        borderRadius: 16,

        paddingVertical: 16,

        gap: 8,
    },

    botaoSairTexto: {
        color: Cores.laranja,

        fontFamily: Fontes.titulo2,
        fontSize: Fontes.medio1,
    },


});