let usuarioAtual = null;

async function carregarTimeline() {
  const container = document.getElementById("timeline-container");

  const { data: userData } = await supabaseClient.auth.getUser();
  usuarioAtual = userData?.user || null;

  const { data: fotos, error } = await supabaseClient
    .from("fotos")
    .select("*")
    .order("tirada_em", { ascending: true });

  if (error) {
    console.error("Erro ao carregar fotos:", error);
    container.innerHTML = `<p class="empty-state">Não foi possível carregar as fotos agora.</p>`;
    return;
  }

  if (!fotos || fotos.length === 0) {
    container.innerHTML = `<p class="empty-state">Ainda não tem foto nenhuma. Seja a primeira pessoa a adicionar uma lembrança.</p>`;
    return;
  }

  const grupos = agruparPorMes(fotos);
  container.innerHTML = grupos.map(renderizarMarco).join("");

  document.querySelectorAll(".btn-excluir-foto").forEach((botao) => {
    botao.addEventListener("click", aoClicarExcluir);
  });
}

function agruparPorMes(fotos) {
  const mapa = new Map();
  for (const foto of fotos) {
    const data = new Date(foto.tirada_em || foto.enviado_em);
    const chave = `${data.getFullYear()}-${data.getMonth()}`;
    if (!mapa.has(chave)) {
      mapa.set(chave, { label: formatarMesAno(data), fotos: [] });
    }
    mapa.get(chave).fotos.push(foto);
  }
  return Array.from(mapa.values());
}

function agruparPorDia(fotos) {
  const mapa = new Map();
  for (const foto of fotos) {
    const data = new Date(foto.tirada_em || foto.enviado_em);
    const chave = data.toDateString();
    if (!mapa.has(chave)) {
      mapa.set(chave, { label: formatarDia(data), fotos: [] });
    }
    mapa.get(chave).fotos.push(foto);
  }
  return Array.from(mapa.values());
}

function formatarMesAno(data) {
  const meses = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
  ];
  return `${meses[data.getMonth()]} ${data.getFullYear()}`;
}

function formatarDia(data) {
  const meses = [
    "jan", "fev", "mar", "abr", "mai", "jun",
    "jul", "ago", "set", "out", "nov", "dez",
  ];
  return `${data.getDate()} de ${meses[data.getMonth()]}`;
}

const EMAIL_ADMIN = "rico3036@gmail.com";

function podeExcluir(foto) {
  if (!usuarioAtual) return false;
  if (usuarioAtual.email === EMAIL_ADMIN) return true;
  return usuarioAtual.id === foto.user_id;
}

function renderizarMarco(grupo) {
  const gruposPorDia = agruparPorDia(grupo.fotos);
  const diasHtml = gruposPorDia.map(renderizarDia).join("");

  return `
    <div class="milestone">
      <p class="milestone-date">${grupo.label}</p>
      <h2>${grupo.fotos.length} ${grupo.fotos.length === 1 ? "lembrança" : "lembranças"}</h2>
      ${diasHtml}
    </div>`;
}



function renderizarDia(diaGrupo) {
  const fotosHtml = diaGrupo.fotos
    .map((foto, i) => {
      const botaoExcluir = podeExcluir(foto)
        ? `<button class="btn-excluir-foto" data-id="${foto.id}" data-path="${extrairCaminhoStorage(foto.imagem_url)}" aria-label="Excluir foto">
             <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
               <line x1="18" y1="6" x2="6" y2="18"></line>
               <line x1="6" y1="6" x2="18" y2="18"></line>
             </svg>
           </button>`
        : "";

      return `
      <div class="photo-card" style="--i:${i}">
        <img src="${foto.imagem_url}" alt="" loading="lazy">
        <div class="bilhete">${escaparHtml(foto.legenda_final || "")}</div>
        ${botaoExcluir}
      </div>`;
    })
    .join("");

  return `
    <div class="day-group">
      <span class="day-label">${diaGrupo.label}</span>
      <div class="photos">${fotosHtml}</div>
    </div>`;
}

function extrairCaminhoStorage(url) {
  const partes = url.split("/fotos/");
  return partes[1] || "";
}

async function aoClicarExcluir(e) {
  const botao = e.currentTarget;
  const id = botao.dataset.id;
  const caminho = botao.dataset.path;

  if (!confirm("Excluir essa foto? Não dá pra desfazer.")) return;

  botao.disabled = true;

  const { error: erroStorage } = await supabaseClient.storage.from("fotos").remove([caminho]);
  const { error: erroBanco } = await supabaseClient.from("fotos").delete().eq("id", id);

  if (erroStorage || erroBanco) {
    alert("Não foi possível excluir. Tenta de novo.");
    botao.disabled = false;
    return;
  }

  await carregarTimeline();
}

function escaparHtml(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}