const dialog = document.querySelector("[data-photo-viewer]");
if (typeof dialog.showModal === "function") {
  const links = [...document.querySelectorAll("[data-archive-photo]")];
  const image = document.createElement("img");
  dialog.querySelector("[data-photo-image]").append(image);
  const caption = dialog.querySelector("[data-photo-caption]");
  const count = dialog.querySelector("[data-photo-position]");
  const file = dialog.querySelector("[data-photo-file]");
  let index;
  let opener;

  function show(next) {
    index = (next + links.length) % links.length;
    const link = links[index];
    image.width = Number(link.dataset.width);
    image.height = Number(link.dataset.height);
    image.alt = link.querySelector("img").alt;
    image.src = link.href;
    file.href = link.href;
    caption.textContent = link.nextElementSibling.innerText;
    count.textContent = count.dataset.format.replace("{current}", index + 1).replace("{total}", links.length);
  }

  for (const [position, link] of links.entries()) {
    link.addEventListener("click", event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      show(position);
      dialog.showModal();
    });
  }

  dialog.querySelector("[data-photo-close]").addEventListener("click", () => dialog.close());
  dialog.querySelector("[data-photo-previous]")?.addEventListener("click", () => show(index - 1));
  dialog.querySelector("[data-photo-next]")?.addEventListener("click", () => show(index + 1));
  dialog.addEventListener("keydown", event => {
    if (links.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    show(index + (event.key === "ArrowRight" ? 1 : -1));
  });
  dialog.addEventListener("close", () => {
    image.removeAttribute("src");
    opener?.focus();
  });
}
