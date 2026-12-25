// Opens project images in a dialog. Without JavaScript the links open the image file.
const links = document.querySelectorAll("a.zoom");

if (links.length) {
  const dialog = document.createElement("dialog");
  dialog.className = "zoom-dialog";
  dialog.setAttribute("aria-label", "Full-size image");
  const image = document.createElement("img");
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "Close";
  dialog.append(image, close);
  document.body.append(dialog);

  dialog.addEventListener("click", () => dialog.close());

  for (const link of links) {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      dialog.showModal();
    });
  }
}
