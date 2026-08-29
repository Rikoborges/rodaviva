document.addEventListener("DOMContentLoaded", async () => {
  const { data: { session } } = await supabaseClient.auth.getSession();
  const fab = document.getElementById("fab-adicionar");

  if (session && fab) {
    fab.classList.remove("hidden");
  }

  await carregarTimeline();
});