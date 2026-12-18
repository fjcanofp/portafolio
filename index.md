---
layout: default
title: Docencia, desarrollo y tecnología
description: Portfolio de Fco. Javier Cano Granado, ingeniero informático y docente de FP. Recursos de informática, proyectos y experiencias tecnológicas.
---

<div class="home-v2">

  <section class="hero home-v2-hero">
    <div class="container home-v2-grid">

      <div class="home-v2-intro">

        <p class="eyebrow">
          DOCENCIA · DESARROLLO · TECNOLOGÍA
        </p>

        <h1>Fco. Javier Cano Granado</h1>

        <p class="home-v2-role">
          Ingeniero informático y docente de
          Formación Profesional.
        </p>

        <p class="lead">
          Materiales docentes, laboratorios y proyectos
          de software conectados con la realidad profesional.
        </p>

        <div class="button-row">
          <a class="button"
             href="{{ '/docencia/' | relative_url }}">
            Explorar docencia
          </a>

          <a class="button ghost"
             href="{{ '/sobre-mi/' | relative_url }}">
            Sobre mí
          </a>
        </div>

      </div>

      <aside class="terminal-card home-v2-classroom">

        <h2>Acceso a mis módulos</h2>

        <a class="home-v2-course"
           href="{{ '/docencia/smr/ser/' | relative_url }}">

          <span class="home-v2-course-code">SER</span>

          <span>
            <strong>Servicios en Red</strong>
            <small>2.º SMR</small>
          </span>

          <span aria-hidden="true">↗</span>
        </a>

        <a class="home-v2-course"
           href="{{ '/docencia/asir/sri/' | relative_url }}">

          <span class="home-v2-course-code">SRI</span>

          <span>
            <strong>Servicios de Red e Internet</strong>
            <small>2.º ASIR</small>
          </span>

          <span aria-hidden="true">↗</span>
        </a>

        <a class="home-v2-course"
           href="{{ '/docencia/asir/iaw/' | relative_url }}">

          <span class="home-v2-course-code">IAW</span>

          <span>
            <strong>Implantación de Aplicaciones Web</strong>
            <small>2.º ASIR</small>
          </span>

          <span aria-hidden="true">↗</span>
        </a>

        <a class="home-v2-all"
           href="{{ '/docencia/' | relative_url }}">
          Ver todos los ciclos y módulos →
        </a>

      </aside>

    </div>
  </section>

  <section class="section">
    <div class="container home-v2-features">

      <article class="card home-v2-feature">
        <h2>Proyectos propios</h2>

        <p>
          HomeLab &amp; EduAI Lab, FinLab y LinguaTrack.
          Experimentación, innovación y desarrollo
          de soluciones tecnológicas.
        </p>

        <a href="{{ '/proyectos/' | relative_url }}">
          Explorar proyectos →
        </a>
      </article>

      {% assign latest_post = site.posts.first %}
      {% if latest_post %}

      <article class="card home-v2-feature">

        <h2>Último artículo</h2>

        <small>
          {{ latest_post.date | date: "%d/%m/%Y" }}
        </small>

        <h3>{{ latest_post.title | escape }}</h3>

        <a href="{{ latest_post.url | relative_url }}">
          Leer artículo →
        </a>

      </article>

      {% endif %}

    </div>
  </section>

</div>
