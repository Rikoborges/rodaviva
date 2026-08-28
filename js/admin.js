document.addEventListener("DOMContentLoaded", async () => {
  const { data: { session } } = await supabaseClient.auth.getSession();

  if (!session || session.user.email !== "rico3036@gmail.com") {
    alert("Essa página é só pro admin.");
    window.location.href = "index.html";
    return;
  }

  document.getElementById("btn-criar-convite").addEventListener("click", criarConvite);
  await carregarConvites();
});

async function criarConvite() {
  const botao = document.getElementById("btn-criar-convite");
  const nome = document.getElementById("nome-convite").value.trim();

  botao.disabled = true;
  botao.textContent = "Gerando...";

  const { data: token, error } = await supabaseClient.rpc("criar_convite", {
    nome_convidado: nome || null,
  });

  botao.disabled = false;
  botao.textContent = "Gerar novo convite";

  if (error) {
    alert("Não foi possível gerar o convite.");
    console.error(error);
    return;
  }

  const link = `${window.location.origin}/convite.html?t=${token}`;
  const mensagem = `Oi! Te convidei pra Roda, nosso álbum de recordações: ${link}`;

  document.getElementById("link-gerado").value = link;
  document.getElementById("link-whatsapp").href = `https://wa.me/?text=${encodeURIComponent(mensagem)}`;
  document.getElementById("link-email").href = `mailto:?subject=${encodeURIComponent("Convite pra Roda")}&body=${encodeURIComponent(mensagem)}`;
  document.getElementById("resultado-convite").classList.remove("hidden");
  document.getElementById("nome-convite").value = "";

  await carregarConvites();
}

document.addEventListener("click", (e) => {
  if (e.target.id === "btn-copiar") {
    const input = document.getElementById("link-gerado");
    input.select();
    navigator.clipboard.writeText(input.value);
    e.target.textContent = "Copiado!";
    setTimeout(() => (e.target.textContent = "Copiar link"), 2000);
  }
});

async function carregarConvites() {
  const container = document.getElementById("lista-convites");
  const { data: convites, error } = await supabaseClient.rpc("listar_convites");

  if (error) {
    container.innerHTML = "<p>Não foi possível carregar os convites.</p>";
    console.error(error);
    return;
  }

  if (!convites || convites.length === 0) {
    container.innerHTML = "<p>Nenhum convite criado ainda.</p>";
    return;
  }

  container.innerHTML = convites
    .map(
      (c) => `
    <div class="item-convite">
      <span class="${c.revogado ? "revogado" : ""}">${c.nome || "(sem nome)"} ${c.auth_uid ? "· já entrou" : "· aguardando"}</span>
      ${!c.revogado ? `<button class="btn-ghost" data-revogar="${c.id}">Revogar</button>` : ""}
    </div>`
    )
    .join("");

  document.querySelectorAll("[data-revogar]").forEach((botao) => {
    botao.addEventListener("click", async () => {
      if (!confirm("Revogar esse convite?")) return;
      await supabaseClient.rpc("revogar_convite", { convite_id: botao.dataset.revogar });
      await carregarConvites();
    });
  });
}