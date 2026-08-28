let arquivoComprimido = null;
let dataExif = null;

const LIMITE_FOTOS_CONVIDADO = 20;
const EMAIL_ADMIN = "rico3036@gmail.com";

document.addEventListener("DOMContentLoaded", () => {
  const inputArquivo = document.getElementById("input-arquivo");
  const preview = document.getElementById("preview-foto");
  const telaSelecao = document.getElementById("tela-selecao");
  const telaRevisao = document.getElementById("tela-revisao");
  const legendaTextarea = document.getElementById("legenda");
  const iaTag = document.getElementById("ia-tag");
  const botaoPublicar = document.getElementById("btn-publicar");
  const botaoVoltar = document.getElementById("btn-voltar");

  inputArquivo.addEventListener("change", async () => {
    const file = inputArquivo.files[0];
    if (!file) return;

    const podeSubir = await verificarLimite();
    if (!podeSubir) {
      alert(`Você já chegou no limite de ${LIMITE_FOTOS_CONVIDADO} fotos. Peça pro admin se precisar subir mais.`);
      inputArquivo.value = "";
      return;
    }

    dataExif = await lerDataExif(file);
    arquivoComprimido = await comprimirImagem(file);

    preview.src = URL.createObjectURL(arquivoComprimido);
    telaSelecao.classList.add("hidden");
    telaRevisao.classList.remove("hidden");

    iaTag.textContent = "Gerando sugestão...";
    legendaTextarea.value = "";
    legendaTextarea.disabled = true;

    const legendaSugerida = await pedirLegendaIA(arquivoComprimido);
    legendaTextarea.value = legendaSugerida;
    legendaTextarea.disabled = false;
    iaTag.textContent = "Sugestão gerada";
  });

  botaoVoltar.addEventListener("click", () => {
    telaRevisao.classList.add("hidden");
    telaSelecao.classList.remove("hidden");
    inputArquivo.value = "";
    arquivoComprimido = null;
    dataExif = null;
  });

  botaoPublicar.addEventListener("click", async () => {
    botaoPublicar.disabled = true;
    botaoPublicar.textContent = "Publicando...";

    const nome = localStorage.getItem("roda_nome") || "Alguém da roda";
    const nomeArquivo = `${Date.now()}-${Math.random().toString(36).slice(2)}.webp`;

    const { error: erroUpload } = await supabaseClient.storage
      .from("fotos")
      .upload(nomeArquivo, arquivoComprimido, { contentType: "image/webp" });

    if (erroUpload) {
      alert("Não foi possível publicar a foto. Tenta de novo.");
      botaoPublicar.disabled = false;
      botaoPublicar.textContent = "Publicar foto";
      return;
    }

    const { data: urlPublica } = supabaseClient.storage.from("fotos").getPublicUrl(nomeArquivo);
    const { data: userData } = await supabaseClient.auth.getUser();

    const { error: erroInsercao } = await supabaseClient.from("fotos").insert({
      imagem_url: urlPublica.publicUrl,
      enviado_por: nome,
      user_id: userData.user.id,
      tirada_em: dataExif ? dataExif.toISOString() : null,
      legenda_ia: legendaTextarea.dataset.sugestaoOriginal || "",
      legenda_final: legendaTextarea.value.trim(),
    });

    if (erroInsercao) {
      alert("Foto subiu, mas não deu pra salvar os dados. Chama o admin.");
      return;
    }

    window.location.href = "index.html";
  });
});

async function verificarLimite() {
  const { data: userData } = await supabaseClient.auth.getUser();
  if (!userData?.user) return false;

  if (userData.user.email === EMAIL_ADMIN) return true;

  const { count, error } = await supabaseClient
    .from("fotos")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userData.user.id);

  if (error) {
    console.error("Erro ao checar limite:", error);
    return true;
  }

  return count < LIMITE_FOTOS_CONVIDADO;
}

async function pedirLegendaIA(blobImagem) {
  try {
    const base64 = await blobParaBase64(blobImagem);
    const { data, error } = await supabaseClient.functions.invoke("gerar-legenda", {
      body: { imagem_base64: base64 },
    });
    if (error || !data?.legenda) throw error || new Error("sem legenda");
    return data.legenda;
  } catch (e) {
    console.error("Erro ao gerar legenda:", e);
    return "";
  }
}

function blobParaBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}