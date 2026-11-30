const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

/**
 * Envia uma imagem para o Cloudinary usando XMLHttpRequest.
 * Aceita o formato { uri, name, type } do React Native, contornando
 * a limitação do fetch do Expo SDK 56+ (Unsupported FormDataPart).
 */
export async function enviarImagem(uri: string): Promise<string> {
  const cloudName = CLOUD_NAME;
  const uploadPreset = UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Configure EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME e EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET no arquivo .env."
    );
  }

  // Formato aceito pelo React Native via XMLHttpRequest
  const arquivo = {
    uri,
    name: `perfil-${Date.now()}.jpg`,
    type: "image/jpeg",
  } as any;

  const formulario = new FormData();
  formulario.append("file", arquivo);
  formulario.append("upload_preset", uploadPreset);
  formulario.append("folder", "apexhoops/perfis");

  // Usa XMLHttpRequest em vez de fetch — aceita { uri, name, type }
  const resultado = await new Promise<any>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`
    );

    xhr.onload = () => {
      try {
        const resposta = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(resposta);
        } else {
          reject(
            new Error(
              resposta?.error?.message ?? `Erro ${xhr.status}`
            )
          );
        }
      } catch {
        reject(new Error("Resposta inválida do Cloudinary."));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Falha na rede ao enviar a imagem."));
    };

    xhr.send(formulario);
  });

  if (!resultado.secure_url) {
    throw new Error(
      resultado?.error?.message ?? "Não foi possível enviar a imagem."
    );
  }

  return resultado.secure_url;
}