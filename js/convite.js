document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const token = params.get("t");
  const form = document.getElementById("form-convite");
  const erro = document.getElementById("erro-convite");

  if (!token) {
    erro.textContent = "Link de convite inválido. Peça um novo link.";
    erro.classList.remove("hidden");
    form.querySelector("button").disabled = true;
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    erro.classList.add("hidden");

    const nome = document.getElementById("nome").value.trim();
    if (!nome) return;

    const botao = form.querySelector("button");
    botao.disabled = true;
    botao.textContent = "Entrando...";

    const { data: valido, error: erroValidacao } = await supabaseClient.rpc(
      "validar_convite",
      { token_convite: token }
    );

    if (erroValidacao || !valido) {
      erro.textContent = "Esse convite não é válido ou já foi revogado.";
      erro.classList.remove("hidden");
      botao.disabled = false;
      botao.textContent = "Entrar na Roda";
      return;
    }

    const { data: sessao, error: erroAuth } = await supabaseClient.auth.signInAnonymously();
    if (erroAuth) {
      erro.textContent = "Não deu pra entrar agora. Tenta de novo.";
      erro.classList.remove("hidden");
      botao.disabled = false;
      botao.textContent = "Entrar na Roda";
      return;
    }

    await supabaseClient.rpc("vincular_convidado", {
      token_convite: token,
      novo_nome: nome,
      novo_auth_uid: sessao.user.id,
    });

    localStorage.setItem("roda_nome", nome);
    window.location.href = "index.html";
  });
});