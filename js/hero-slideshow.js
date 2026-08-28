const FOTOS_HERO = [
  "images/jardim1.webp",
  "images/jardim2.webp",
  "images/jardim3.webp",
  "images/jardim4.webp",
  "images/nos.webp",
];

const TROCA_A_CADA_MS = 6000;

function iniciarSlideshowHero() {
  const container = document.getElementById("hero-bg");
  if (!container) return;

  FOTOS_HERO.forEach((src, i) => {
    const slide = document.createElement("div");
    slide.className = "hero-bg-slide" + (i === 0 ? " active" : "");
    slide.style.backgroundImage = `url('${src}')`;
    container.appendChild(slide);
  });

  const slides = container.querySelectorAll(".hero-bg-slide");
  let indiceAtual = 0;

  if (slides.length <= 1) return;

  setInterval(() => {
    slides[indiceAtual].classList.remove("active");
    indiceAtual = (indiceAtual + 1) % slides.length;
    slides[indiceAtual].classList.add("active");
  }, TROCA_A_CADA_MS);
}

document.addEventListener("DOMContentLoaded", iniciarSlideshowHero);