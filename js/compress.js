const LARGURA_MAXIMA = 1600;
const QUALIDADE_WEBP = 0.8;

async function comprimirImagem(file) {
  const bitmap = await createImageBitmap(file);

  let { width, height } = bitmap;
  if (width > LARGURA_MAXIMA || height > LARGURA_MAXIMA) {
    const escala = LARGURA_MAXIMA / Math.max(width, height);
    width = Math.round(width * escala);
    height = Math.round(height * escala);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, width, height);

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/webp", QUALIDADE_WEBP)
  );

  return blob;
}