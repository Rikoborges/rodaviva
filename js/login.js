document.getElementById("form-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  const erro = document.getElementById("erro-login");
  erro.classList.add("hidden");

  const email = document.getElementById("email").value.trim();
  const senha = document.getElementById("senha").value;

  const { error } = await supabaseClient.auth.signInWithPassword({
    email,
    password: senha,
  });

  if (error) {
    erro.textContent = "E-mail ou senha errados.";
    erro.classList.remove("hidden");
    return;
  }

  window.location.href = "index.html";
});