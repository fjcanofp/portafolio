document.addEventListener("DOMContentLoaded", () => {

  /* =========================================
   ALTURA DINÁMICA DE LA CABECERA
========================================= */

const siteHeader = document.querySelector(".site-header");

if (siteHeader) {
  const updateHeaderHeight = () => {
    document.documentElement.style.setProperty(
      "--header-height",
      `${siteHeader.offsetHeight}px`
    );
  };

  updateHeaderHeight();

  if ("ResizeObserver" in window) {
    new ResizeObserver(updateHeaderHeight).observe(siteHeader);
  } else {
    window.addEventListener("resize", updateHeaderHeight);
  }
}
  
const prefersReducedMotion =
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================
   TABLAS RESPONSIVE
========================================= */

document.querySelectorAll(".prose table").forEach((table) => {

  if (table.parentElement.classList.contains("table-scroll")) {
    return;
  }

  const wrapper = document.createElement("div");

  wrapper.className = "table-scroll";
  wrapper.tabIndex = 0;
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-label", "Tabla desplazable");

  table.parentNode.insertBefore(wrapper, table);
  wrapper.appendChild(table);

});

/* =========================================
   DOCENCIA V2 · AMPLIAR DIAGRAMAS
========================================= */

document.querySelectorAll(
  '.unit-page .prose img[src*="/assets/docencia/"]'
).forEach((img) => {

  if (img.closest("a, button, picture")) return;

  const link = document.createElement("a");
  const name = img.alt.trim() || "Diagrama";

  link.className = "diagram-link";
  link.href = img.src;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.title = "Abrir a tamaño completo en otra pestaña";

  link.setAttribute(
    "aria-label",
    name + ". " + link.title
  );

  img.before(link);
  link.append(img);

});
/* =========================================
   COPIAR BLOQUES DE CÓDIGO
========================================= */

document
  .querySelectorAll(".prose pre")
  .forEach((pre) => {

    if (
      pre.parentElement &&
      pre.parentElement.classList.contains("code-block")
    ) {
      return;
    }

    const wrapper =
      document.createElement("div");

    wrapper.className =
      "code-block";

    pre.parentNode.insertBefore(
      wrapper,
      pre
    );

    wrapper.appendChild(pre);


    const button =
      document.createElement("button");

    button.type = "button";

    button.className =
      "copy-code-button";

    button.textContent =
      "Copiar";

    button.setAttribute(
      "aria-label",
      "Copiar bloque de código"
    );

    wrapper.insertBefore(
      button,
      pre
    );


    button.addEventListener(
      "click",
      async () => {

        const code =
          pre.querySelector("code") || pre;

        const text =
          code.innerText;


        try {

          await navigator.clipboard.writeText(
            text
          );

          button.textContent =
            "Copiado ✓";

          button.classList.add(
            "is-copied"
          );

        } catch {

          button.textContent =
            "No se pudo copiar";

        }


        setTimeout(() => {

          button.textContent =
            "Copiar";

          button.classList.remove(
            "is-copied"
          );

        }, 1600);

      }
    );

  });
  
const backToTop =
  document.querySelector(
    "[data-back-to-top]"
  );


if (backToTop) {

  const updateBackToTop = () => {

    backToTop.classList.toggle(
      "is-visible",
      window.scrollY > 700
    );

  };


  window.addEventListener(
    "scroll",
    updateBackToTop,
    { passive: true }
  );


  updateBackToTop();

}  
  document.querySelectorAll("[data-carousel]").forEach((carousel) => {

  const track = carousel.querySelector("[data-carousel-track]");
  const prev = carousel.querySelector("[data-carousel-prev]");
  const next = carousel.querySelector("[data-carousel-next]");

  if (!track || !prev || !next) {
    return;
  }

  const updateButtons = () => {

    const maxScroll =
      track.scrollWidth - track.clientWidth;

    prev.disabled = track.scrollLeft <= 5;

    next.disabled =
      track.scrollLeft >= maxScroll - 5;
  };


  prev.addEventListener("click", () => {

    track.scrollBy({
      left: -(track.clientWidth * .85),
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });

  });


  next.addEventListener("click", () => {

    track.scrollBy({
      left: track.clientWidth * .85,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });

  });


  track.addEventListener(
    "scroll",
    updateButtons,
    { passive: true }
  );


  window.addEventListener(
    "resize",
    updateButtons
  );


  updateButtons();

});

document
  .querySelectorAll("[data-scrollspy]")
  .forEach((navigation) => {

    const links =
      [...navigation.querySelectorAll('a[href^="#"]')];

    const sections = links
      .map((link) => {

        const id =
          link.getAttribute("href").substring(1);

        return document.getElementById(id);

      })
      .filter(Boolean);


    if (!sections.length) {
      return;
    }


    const activate = (id) => {

      links.forEach((link) => {

        const active =
          link.getAttribute("href") === `#${id}`;

        link.classList.toggle(
          "is-current-section",
          active
        );

      });

    };


    const observer =
      new IntersectionObserver(

        (entries) => {

          const visible = entries
            .filter(entry => entry.isIntersecting)
            .sort(
              (a, b) =>
                a.boundingClientRect.top -
                b.boundingClientRect.top
            );

          if (visible.length) {
            activate(visible[0].target.id);
          }

        },

        {
          rootMargin:
            "-20% 0px -65% 0px"
        }

      );


    sections.forEach(
      section => observer.observe(section)
    );

  });
  const searchInput =
    document.getElementById("site-search");

  const searchResults =
    document.getElementById("search-results");

  const searchStatus =
    document.getElementById("search-status");


  if (searchInput && searchResults) {

    let searchIndex = [];


    const typeLabels = {
      posts: "Artículo",
      units: "Unidad",
      modules: "Módulo",
      cycles: "Ciclo",
      pages: "Página"
    };


    const escapeHtml = (value) =>
      String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");


  searchInput.disabled = true;
  
  if (searchStatus) {
    searchStatus.textContent = "Cargando buscador...";
  }
  
  fetch("/search.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error("No se pudo cargar el índice.");
      }
  
      return response.json();
    })
    .then((data) => {
      if (!Array.isArray(data)) {
        throw new Error("Índice de búsqueda no válido.");
      }
  
      searchIndex = data;
      searchInput.disabled = false;
      searchInput.dispatchEvent(new Event("input"));
    })
    .catch(() => {
      if (searchStatus) {
        searchStatus.textContent =
          "El buscador no está disponible temporalmente.";
      }
    });


    const normalize = (text) =>

      (text || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "");


    searchInput.addEventListener(
      "input",
      () => {

        const query =
          normalize(searchInput.value.trim());


        if (query.length < 2) {

          searchResults.innerHTML = "";

          if (searchStatus) {
            searchStatus.textContent =
              "Escribe al menos dos caracteres para buscar.";
          }

          return;

        }



        const terms = [...new Set(
          query.split(/\s+/).filter(Boolean)
        )];

        const ranked = searchIndex
          .map((item) => {

            const title = normalize(item.title);
            const description = normalize(item.description);
            const content = normalize(item.content);

            const haystack =
              `${title} ${description} ${content}`;

            const isMatch = terms.every(
              term => haystack.includes(term)
            );

            if (!isMatch) {
              return null;
            }

            let score = 0;

            terms.forEach((term) => {

              if (title.includes(term)) {
                score += 10;
              }

              if (description.includes(term)) {
                score += 5;
              }

              if (content.includes(term)) {
                score += 1;
              }

            });

            if (title.includes(query)) {
              score += 20;
            }

            return { item, score };

          })
          .filter(Boolean)
          .sort((a, b) => b.score - a.score);

        const totalMatches = ranked.length;

        const matches = ranked
          .slice(0, 20)
          .map(entry => entry.item);

        if (searchStatus) {

          if (totalMatches === 0) {

            searchStatus.textContent =
              "No se encontraron resultados.";

          } else if (totalMatches === 1) {

            searchStatus.textContent =
              "1 resultado encontrado.";

          } else {

            searchStatus.textContent =
              `${totalMatches} resultados encontrados.` +
              (totalMatches > 20
                ? " Mostrando los primeros 20."
                : "");

          }

        }


        searchResults.innerHTML =
          matches.length
            ? matches
                .map((item) => {

                  const type =
                    typeLabels[item.type] || "Contenido";

                  return `
                    <article class="search-result">

                      <span class="search-result__type">
                        ${escapeHtml(type)}
                      </span>

                      <h2>
                        <a href="${escapeHtml(item.url)}">
                          ${escapeHtml(item.title)}
                        </a>
                      </h2>

                      <p>
                        ${escapeHtml(item.description || "")}
                      </p>

                    </article>
                  `;

                })
                .join("")

            : `<p class="search-empty">
                 No se encontraron resultados.
               </p>`;

      });

  }

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");


  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
      themeToggle.setAttribute(
        "title",
        theme === "light" ? "Cambiar a modo oscuro" : "Cambiar a modo claro"
      );
    }
  }


  const savedTheme = localStorage.getItem("theme") || "dark";
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "dark";
      applyTheme(current === "light" ? "dark" : "light");
    });
  }

});

// Efecto de escritura de la marca.
const brandTypewrite =
  document.getElementById("brand-typewrite");

if (brandTypewrite) {

  const text =
    brandTypewrite.dataset.text ||
    brandTypewrite.textContent ||
    "";

  const reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;


  if (reduceMotion) {

    brandTypewrite.textContent = text;

  } else {

    brandTypewrite.textContent = "";

    let i = 0;
    const speed = 75;


    function typeBrand() {

      if (i < text.length) {

        brandTypewrite.textContent +=
          text.charAt(i);

        i += 1;

        setTimeout(
          typeBrand,
          speed
        );

      }

    }


    typeBrand();

  }

}
