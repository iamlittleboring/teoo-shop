// Apply the stored theme before first paint to avoid a flash.
try {
  var m = localStorage.getItem("teoo-theme") || "system";
  var d = m === "dark" || (m === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = d ? "dark" : "light";
} catch {
  // storage blocked: keep the default theme
}
