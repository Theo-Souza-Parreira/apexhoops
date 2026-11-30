export type UsuarioTipo = {
    codigo: string
    origem?: "web" | "app"
    nome: string
    email: string
    senha: string
    permissao: string

    dataNascimento: string
    altura: string
    peso: string

    posicao: string
    mao: string
    nivel: string

    experiencia: string

      // Foto de perfil armazenada no Cloudinary
    fotoPerfil?: string

    foco?: string                   // "basquete" | "fisico" | "ambos"
    habilidadesBasquete?: string[]  // nomes dos atributos do radar
    habilidadesFisico?: string[]    // "resistencia" | "forca" | "agilidade" | "explosao"
    frequencia?: string
    tempoTreino?: string
    locais?: string[]

    autenticacao: string
}
