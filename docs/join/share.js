const url = document.querySelector('link[rel="canonical"]').href;
const status = document.querySelector("#share-status");
const share = document.querySelector("#share-invite");
const copy = document.querySelector("#copy-invite");
if (navigator.share) {
  share.hidden = false;
  share.addEventListener("click", async () => {
    try { await navigator.share({title:"Join Ureal’s campaign team",url}); }
    catch (error) { if (error.name !== "AbortError") status.textContent = "Use the invitation link below."; }
  });
}
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = "Invitation link copied.";
    } catch {
      status.textContent = "Copy the address from the invitation link.";
    }
  });
}
