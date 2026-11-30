import { StyleSheet, View, Text, Pressable } from "react-native";
import Svg, { Polygon, Circle } from "react-native-svg";

import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";
import { AtributoTreino } from "@/types/Treino";

const TOTAL_ATRIBUTOS = 7;
const ANGULO = 360 / TOTAL_ATRIBUTOS; // ~51.43°

type GraficoRadarProps = {
    onSelecionarAtributo: (nome: string) => void;
    valores: Record<AtributoTreino, number | null>;
    tamanho?: number;
};

// Ordem fixa dos eixos (mesma do backend)
const ORDEM: AtributoTreino[] = [
    "Arremesso",
    "Finalização",
    "Passe",
    "Drible",
    "Condicionamento",
    "Mão Fraca",
    "Defesa",
];

export default function GraficoRadar({
    onSelecionarAtributo,
    valores,
    tamanho = 300,
}: GraficoRadarProps) {

    const escala = tamanho / 300;
    const centro = tamanho / 2;

    const calcularPonto = (
        valor: number,
        angulo: number,
        raio: number = 130
    ) => {
        const valorNormalizado = valor / 100;
        const distancia = raio * escala * valorNormalizado;
        const radianos = (angulo * Math.PI) / 180;
        const x = centro + distancia * Math.sin(radianos);
        const y = centro - distancia * Math.cos(radianos);
        return { x, y };
    };

    // null = 0 no desenho (polígono "encolhe" nesse eixo)
    const atributos = ORDEM.map((nome, index) => ({
        nome,
        valor: valores[nome] ?? 0,
        semDados: valores[nome] === null,
        deslocamento: deslocamentoDoEixo(index),
    }));

    const pontos = atributos.map((atributo, index) => {
        const angulo = index * ANGULO;
        return calcularPonto(atributo.valor, angulo);
    });

    const calcularPosicaoTexto = (angulo: number, distancia: number = 175) => {
        const radianos = (angulo * Math.PI) / 180;
        const distanciaEscalada = distancia * escala;
        const x = centro + distanciaEscalada * Math.sin(radianos);
        const y = centro - distanciaEscalada * Math.cos(radianos);
        return { left: x, top: y };
    };

    const criarPoligono = (raio: number) => {
        return Array.from({ length: TOTAL_ATRIBUTOS }, (_, index) => {
            const angulo = index * ANGULO;
            const radianos = (angulo * Math.PI) / 180;
            const distancia = raio * escala;
            const x = centro + distancia * Math.sin(radianos);
            const y = centro - distancia * Math.cos(radianos);
            return `${x},${y}`;
        }).join(" ");
    };

    return (
        <View style={styles.container}>
            <View
                style={[
                    styles.grafico,
                    { width: tamanho, height: tamanho },
                ]}
            >
                <Svg width={tamanho} height={tamanho}>
                    <Polygon points={criarPoligono(130)} fill="none" stroke={Cores.laranja} strokeWidth={2} />
                    <Polygon points={criarPoligono(90)}  fill="none" stroke={Cores.laranja} strokeWidth={2} />
                    <Polygon points={criarPoligono(50)}  fill="none" stroke={Cores.laranja} strokeWidth={2} />
                    <Polygon points={criarPoligono(25)}  fill="none" stroke={Cores.laranja} strokeWidth={2} />

                    <Polygon
                        points={pontos.map((p) => `${p.x},${p.y}`).join(" ")}
                        fill={Cores.azul}
                        fillOpacity={0.35}
                        stroke={Cores.azul}
                        strokeWidth={3}
                    />

                    {pontos.map((ponto, index) => (
                        <Circle
                            key={index}
                            cx={ponto.x}
                            cy={ponto.y}
                            r={5 * escala}
                            fill={atributos[index].semDados ? Cores.cinza_escuro : Cores.azul}
                        />
                    ))}
                </Svg>

                {atributos.map((atributo, index) => {
                    const posicao = calcularPosicaoTexto(index * ANGULO);
                    return (
                        <Pressable
                            key={atributo.nome}
                            style={[
                                styles.atributo,
                                {
                                    left: posicao.left - 65 * escala + atributo.deslocamento.x * escala,
                                    top:  posicao.top  - 8  * escala + atributo.deslocamento.y * escala,
                                    width: 130 * escala,
                                },
                            ]}
                            onPress={() => onSelecionarAtributo(atributo.nome)}
                        >
                            <Text
                                style={[
                                    styles.textoAtributo,
                                    {
                                        fontSize: 11 * escala,
                                        color: atributo.semDados
                                            ? Cores.cinza_clara
                                            : Cores.branco,
                                    },
                                ]}
                            >
                                {atributo.nome}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

// Cada eixo tem um deslocamento para o texto não encostar na borda
function deslocamentoDoEixo(index: number) {
    const mapa = [
        { x: 0,   y: -10 }, // Arremesso (topo)
        { x: 8,   y: -6  }, // Finalização
        { x: 10,  y: 0   }, // Passe
        { x: 6,   y: 6   }, // Drible
        { x: 0,   y: 8   }, // Condicionamento
        { x: -6,  y: 6   }, // Mão Fraca
        { x: -10, y: 0   }, // Defesa
    ];
    return mapa[index] ?? { x: 0, y: 0 };
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        justifyContent: "center",
        paddingTop: 15,
    },
    grafico: {
        position: "relative",
    },
    atributo: {
        position: "absolute",
    },
    textoAtributo: {
        fontFamily: Fontes.secundaria,
        textAlign: "center",
    },
});