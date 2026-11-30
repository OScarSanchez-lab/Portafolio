(() => {
  "use strict";
  const USER = "OScarSanchez-lab";

  document.getElementById("year").textContent = new Date().getFullYear();

  const list = document.getElementById("repo-list");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  async function loadRepos() {
    try {
      const res = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=updated`);
      if (!res.ok) throw new Error(res.status);
      const repos = await res.json();
      if (!repos.length) throw new Error("vacío");
      list.innerHTML = repos.map((r) => `
        <li><a class="repo" href="${esc(r.html_url)}" target="_blank" rel="noopener">
          <strong>${esc(r.name)}</strong>
          <span>${esc(r.language || "Sin lenguaje")}${r.description ? " · " + esc(r.description) : ""}</span>
        </a></li>`).join("");
      const count = document.querySelector("[data-count]");
      if (count) count.textContent = repos.length;
    } catch {
      list.innerHTML = `<li class="repos__status">No se pudieron cargar los repositorios. <a href="https://github.com/${USER}?tab=repositories" target="_blank" rel="noopener">Verlos en GitHub</a>.</li>`;
    }
  }
  loadRepos();
})();
