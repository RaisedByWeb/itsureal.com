const copy = document.querySelector("[data-copy-invite]");
const url = document.querySelector('link[rel="canonical"]').href;
if (copy && navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    const status = copy.closest(".meet-invite").querySelector("output");
    try {
      const line = document.querySelector(".meet-copy h1").textContent;
      await navigator.clipboard.writeText(line + " " + url);
      status.textContent = "Invitation copied.";
    } catch {
      status.textContent = "Copy this link: " + url;
    }
  });
}
