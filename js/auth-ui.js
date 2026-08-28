async function atualizarUIConta() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  const contaNome = document.getElementById("conta-nome");
  const btnConta = document.getElementById("btn-conta");
  if (!btnConta) return;

  if (session) {
    const nome = localStorage.getItem("roda_nome") || session.user.email || "Logado";
    if (contaNome) {
      contaNome.textContent = nome;
      contaNome.classList.remove("hidden");
    }
    btnConta.setAttribute("aria-label", `Sair (${nome})`);
    btnConta.onclick = async () => {
      if (confirm("Sair da Roda?")) {
        await supabaseClient.auth.signOut();
        localStorage.removeItem("roda_nome");
        window.location.href = "login.html";
      }
    };
  } else {
    btnConta.setAttribute("aria-label", "Entrar");
    btnConta.onclick = () => {
      window.location.href = "login.html";
    };
  }
}

document.addEventListener("DOMContentLoaded", atualizarUIConta);