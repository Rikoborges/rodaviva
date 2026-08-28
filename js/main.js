document.addEventListener("DOMContentLoaded", async () => {
  const { data: { session } } = await supabaseClient.auth.getSession();
  const nomeSalvo = localStorage.getItem("roda_nome");

  if (!session && !nomeSalvo) {
    document.getElementById("btn-adicionar-foto")?.classList.add("hidden");
  }

  await carregarTimeline();
});