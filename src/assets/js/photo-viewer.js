const dialog = document.querySelector("[data-photo-viewer]");
if (typeof dialog.showModal === "function") {
  const links = [...document.querySelectorAll("[data-archive-photo]")];
  const image = document.createElement("img");
  dialog.querySelector("[data-photo-image]").append(image);
  const caption = dialog.querySelector("[data-photo-caption]");
  const credit = dialog.querySelector("[data-photo-credit]");
  const count = dialog.querySelector("[data-photo-position]");
  const number = count.querySelector("[data-photo-number]");
  const announcement = count.querySelector("[data-photo-announcement]");
  const file = dialog.querySelector("[data-photo-file]");
  let index;
  let opener;

  function show(next) {
    index = (next + links.length) % links.length;
    const link = links[index];
    image.width = Number(link.dataset.width);
    image.height = Number(link.dataset.height);
    image.alt = link.querySelector("img").alt;
    if (link.dataset.preview) {
      image.srcset = link.dataset.preview + " " + link.dataset.previewWidth + "w, " + link.href + " " + link.dataset.width + "w";
    }
    image.src = link.href;
    file.href = link.href;
    const description = link.nextElementSibling;
    caption.textContent = description.querySelector("span")?.textContent ?? "";
    credit.textContent = description.querySelector("small").textContent;
    number.textContent = (index + 1) + " / " + links.length;
    announcement.textContent = count.dataset.format.replace("{current}", index + 1).replace("{total}", links.length);
    dialog.scrollTop = 0;
  }

  function open(position) {
    opener = links[position];
    show(position);
    dialog.showModal();
  }

  for (const [position, link] of links.entries()) {
    link.addEventListener("click", event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(position);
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
    image.removeAttribute("srcset");
    opener?.focus();
  });
  const linkedPhoto = links.findIndex(link => "#" + link.id === location.hash);
  if (linkedPhoto >= 0) open(linkedPhoto);
}
