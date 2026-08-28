const hero = document.getElementById("hero");

if (hero && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  hero.addEventListener("mousemove", (e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;

    document.querySelectorAll(".hero-layer").forEach((layer) => {
      const depth = parseFloat(layer.dataset.depth);
      const baseRotate = layer.dataset.baseRotate || "0deg";
      layer.style.transform = `translate(${dx * depth}px, ${dy * depth}px) rotate(${baseRotate})`;
    });
  });
}