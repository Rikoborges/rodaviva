const btnMenu = document.getElementById("btn-menu");
const menuMobile = document.getElementById("menu-mobile");

if (btnMenu && menuMobile) {
  btnMenu.addEventListener("click", () => {
    const aberto = !menuMobile.classList.contains("hidden");
    menuMobile.classList.toggle("hidden");
    btnMenu.setAttribute("aria-expanded", String(!aberto));
  });

  document.addEventListener("click", (e) => {
    if (!menuMobile.contains(e.target) && !btnMenu.contains(e.target)) {
      menuMobile.classList.add("hidden");
      btnMenu.setAttribute("aria-expanded", "false");
    }
  });
}