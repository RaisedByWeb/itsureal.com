const button = document.querySelector("[data-share-film]");
if (navigator.share && button) {
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.share({title:document.title, url:document.querySelector('link[rel="canonical"]').href});
    } catch (error) {
      if (error.name !== "AbortError") document.querySelector(".film-page .status").textContent = "Use WhatsApp or save the reel to share.";
    }
  });
}
