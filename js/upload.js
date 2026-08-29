let itensLote = [];

const LIMITE_FOTOS_CONVIDADO = 20;
const EMAIL_ADMIN = "rico3036@gmail.com";

document.addEventListener("DOMContentLoaded", () => {
  const inputArquivo = document.getElementById("input-arquivo");
  const telaSelecao = document.getElementById("tela-selecao");
  const telaRevisao = document.getElementById("tela-revisao");
  const listaFotos = document.getElementById("lista-fotos");
  const botaoPublicar = document.getElementById("btn-publicar");
  const botaoVoltar = document.getElementById("btn-voltar");

  inputArquivo.addEventListener("change", async () => {
    const arquivos = Array.from(inputArquivo.files);
    if (arquivos.length === 0) return;

    const podeSubir = await verificarLimite(arquivos.length);
    if (!podeSubir) {
      alert(`Você já chegou perto do limite de ${LIMITE_FOTOS_CONVIDADO} fotos, ou está tentando subir demais de uma vez.`);
      inputArquivo.value = "";
      return;
    }

    telaSelecao.classList.add("hidden");
    telaRevisao.classList.remove("hidden");
    listaFotos.innerHTML = "";
    itensLote = [];

    for (let i = 0; i < arquivos.length; i++) {
      const file = arquivos[i];
      const dataExif = await lerDataExif(file);
      const comprimida = await comprimirImagem(file);
      const item = { id: i, blob: comprimida, dataExif, legenda: "" };
      itensLote.push(item);
      renderizarItemLote(item, i);
      pedirLegendaIA(comprimida).then((legenda) => {
        item.legenda = legenda;
        const textarea = document.getElementById(`legenda-${i}`);
        const statusIa = document.getElementById(`status-${i}`);
        if (textarea) textarea.value = legenda;
        if (statusIa) statusIa.textContent = legenda ? "Sugestão gerada" : "Escreva a legenda";
      });
    }
  });

  botaoVoltar.addEventListener("click", () => {
    telaRevisao.classList.add("hidden");
    telaSelecao.classList.remove("hidden");
    inputArquivo.value = "";
    itensLote = [];
  });

  botaoPublicar.addEventListener("click", async () => {
    botaoPublicar.disabled = true;
    botaoPublicar.textContent = "Publicando...";

    const nome = localStorage.getItem("roda_nome") || "Alguém da roda";
    const { data: userData } = await supabaseClient.auth.getUser();

    for (const item of itensLote) {
      const textarea = document.getElementById(`legenda-${item.id}`);
      const legendaFinal = textarea ? textarea.value.trim() : item.legenda;
      const nomeArquivo = `${Date.now()}-${item.id}-${Math.random().toString(36).slice(2)}.webp`;

      const { error: erroUpload } = await supabaseClient.storage
        .from("fotos")
        .upload(nomeArquivo, item.blob, { contentType: "image/webp" });

      if (erroUpload) continue;

      const { data: urlPublica } = supabaseClient.storage.from("fotos").getPublicUrl(nomeArquivo);

      await supabaseClient.from("fotos").insert({
        imagem_url: urlPublica.publicUrl,
        enviado_por: nome,
        user_id: userData.user.id,
        tirada_em: item.dataExif ? item.dataExif.toISOString() : null,
        legenda_ia: item.legenda,
        legenda_final: legendaFinal,
      });
    }

    window.location.href = "index.html";
  });
});

function renderizarItemLote(item, i) {
  const listaFotos = document.getElementById("lista-fotos");
  const div = document.createElement("div");
  div.className = "item-foto-lote";
  div.innerHTML = `
    <img src="${URL.createObjectURL(item.blob)}" alt="">
    <div class="campos">
      <span class="status-ia" id="status-${i}">Gerando sugestão...</span>
      <textarea id="legenda-${i}" placeholder="Legenda dessa foto"></textarea>
    </div>
  `;
  listaFotos.appendChild(div);
}

async function verificarLimite(quantidadeNova) {
  const { data: userData } = await supabaseClient.auth.getUser();
  if (!userData?.user) return false;
  if (userData.user.email === EMAIL_ADMIN) return true;

  const { count, error } = await supabaseClient
    .from("fotos")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userData.user.id);

  if (error) return true;
  return count + quantidadeNova <= LIMITE_FOTOS_CONVIDADO;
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