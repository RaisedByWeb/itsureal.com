const printRider = document.querySelector(".print-rider");
printRider.hidden = false;
printRider.addEventListener("click", () => window.print());

const connect = document.querySelector("[data-connect]");
if (window.isSecureContext && crypto.randomUUID) {
  connect.hidden = false;
  connect.addEventListener("click", () => {
    const stream = crypto.randomUUID().replaceAll("-", "");
    const password = crypto.randomUUID().replaceAll("-", "");
    for (const [selector, role] of [["[data-studio]", "push"], ["[data-venue]", "view"]]) {
      const link = new URL("https://vdo.ninja/");
      link.searchParams.set(role, stream);
      link.hash = new URLSearchParams({p:password}).toString();
      document.querySelector(selector).href = link.href;
    }
    const url = document.querySelector("[data-view-url]");
    url.value = document.querySelector("[data-venue]").href;
    document.querySelector("[data-feed-links]").hidden = false;
    connect.hidden = true;
    url.focus({preventScroll:true});
    url.select();
  });
}
