#!/usr/bin/env python3
"""Genera el CV (HTML para imprimir a PDF) SOLO con datos ya publicados en content/es.json y
projects.json, sin teléfono ni dirección. Uso: npm run cv  (necesita Google Chrome).

Diseño: una página A4, barra lateral oscura (foto, contacto, habilidades, idiomas) y
columna principal (perfil, proyectos, experiencia, formación) con acentos en cian.
"""
import html
import json
import sys

root, out = sys.argv[1], sys.argv[2]
d = json.load(open(f'{root}/content/es.json', encoding='utf-8'))
p = json.load(open(f'{root}/content/projects.json', encoding='utf-8'))
e = html.escape
items = d['projects']['items']
email = d['contact']['email']

# Iconos (trazos simples, estilo Lucide).
ICON = {
    'mail': '<path d="M4 4h16v16H4z"/><path d="m4 6 8 7 8-7"/>',
    'web': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    'gh': '<path d="M9 19c-4 1.5-4-2-6-2.5m12 5v-3.5a3 3 0 0 0-1-2.5c3 0 6-1.5 6-6.5a5 5 0 0 0-1.5-3.5 4.5 4.5 0 0 0 0-3.5s-1 0-3.5 1.5a12 12 0 0 0-6 0C6.5 1 5.5 1 5.5 1a4.5 4.5 0 0 0 0 3.5A5 5 0 0 0 4 8c0 5 3 6.5 6 6.5a3 3 0 0 0-1 2.5V21"/>',
    'in': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    'pin': '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
}


def icon(name):
    return f'<svg viewBox="0 0 24 24" aria-hidden="true">{ICON[name]}</svg>'


contact = [
    ('mail', email, f'mailto:{email}'),
    ('web', 'arrobaaas.github.io', 'https://arrobaaas.github.io'),
    ('gh', 'github.com/arrobaaas', 'https://github.com/arrobaaas'),
    ('in', 'in/nicolas-reyes-575777447', 'https://www.linkedin.com/in/nicolas-reyes-575777447'),
    ('pin', 'Santiago, Chile', None),
]
contact_html = ''.join(
    f'<li>{icon(i)}' + (f'<a href="{h}">{e(t)}</a>' if h else e(t)) + '</li>' for i, t, h in contact
)

# Habilidades: los grupos del sitio, sin "IA aplicada" (ya aparece en los proyectos).
skills_html = ''.join(
    f'<h4>{e(g["name"])}</h4><div class="chips">'
    + ''.join(f'<span>{e(x)}</span>' for x in g['items'])
    + '</div>'
    for g in d['skills']['groups']
    if g['name'] != 'IA aplicada'
)


def metric(m):
    return f'<div><b>{e(m["value"])}</b><span>{e(m["label"])}</span></div>'


def project(f):
    it = items[f['id']]
    stack = ''.join(f'<span>{e(s)}</span>' for s in f['stack'][:5])
    return f'''<div class="item">
  <div class="row"><h3>{e(it["title"])}</h3><a href="{e(f["repo"])}">{e(f["repo"].replace("https://github.com/", "github/"))}</a></div>
  <div class="org">{e(it.get("subtitle", ""))}</div>
  <p>{e(it["summary"])}</p>
  <div class="tags">{stack}</div>
</div>'''


def job(x):
    bullets = ''.join(f'<li>{e(b)}</li>' for b in x['bullets'])
    return f'''<div class="item">
  <div class="row"><h3>{e(x["role"])}</h3><span class="date">{e(x["period"])}</span></div>
  <div class="org">{e(x["org"])} · {e(x["meta"])}</div>
  <ul>{bullets}</ul>
</div>'''


projects_html = ''.join(project(f) for f in p['featured'])
others = ' · '.join(e(items[s['id']]['title']) for s in p['secondary'])

doc = f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>CV · Nicolás Reyes Orellana</title>
<style>
@font-face {{ font-family: Inter; src: url("file://{root}/assets/fonts/inter-var-latin.woff2"); font-weight: 100 900; }}
@page {{ size: A4; margin: 0; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
:root {{ --navy: #0b1220; --navy2: #111b2e; --cyan: #22d3ee; --teal: #0e7490; --ink: #0b1220; --muted: #526177; --line: #e2e8f0; }}
body {{ font-family: Inter, sans-serif; color: var(--ink); font-size: 8.7pt; line-height: 1.36;
       -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
.page {{ display: grid; grid-template-columns: 66mm 1fr; width: 210mm; height: 297mm; overflow: hidden; }}

/* Barra lateral */
aside {{ background: linear-gradient(180deg, var(--navy) 0%, var(--navy2) 100%); color: #dbe4f0; padding: 13mm 7mm 10mm 8mm; }}
.photo {{ width: 34mm; height: 34mm; border-radius: 50%; object-fit: cover; display: block; margin: 0 auto 7mm;
          border: 2.5px solid var(--cyan); }}
aside h2 {{ color: var(--cyan); font-size: 8.4pt; letter-spacing: .14em; text-transform: uppercase; font-weight: 700;
            margin: 6mm 0 2.5mm; padding-bottom: 1.5mm; border-bottom: 1px solid #22304a; }}
aside h4 {{ font-size: 7.8pt; color: #fff; font-weight: 600; margin: 2.6mm 0 1.3mm; }}
.contact {{ list-style: none; }}
.contact li {{ display: flex; align-items: center; gap: 2mm; margin-bottom: 2mm; font-size: 7.4pt; color: #dbe4f0; white-space: nowrap; }}
.contact a {{ color: #dbe4f0; text-decoration: none; }}
.contact svg {{ flex: none; width: 3.6mm; height: 3.6mm; fill: none; stroke: var(--cyan); stroke-width: 2;
                stroke-linecap: round; stroke-linejoin: round; }}
.chips {{ display: flex; flex-wrap: wrap; gap: 1.2mm; }}
.chips span {{ font-size: 7.2pt; padding: .5mm 1.8mm; border-radius: 99px; background: #1a2740; color: #e4eaf2; }}
.plain {{ list-style: none; font-size: 8pt; color: #dbe4f0; }}
.plain li {{ margin-bottom: 1.2mm; padding-left: 3mm; position: relative; }}
.plain li::before {{ content: ""; position: absolute; left: 0; top: 1.6mm; width: 1.2mm; height: 1.2mm; border-radius: 50%; background: var(--cyan); }}

/* Columna principal */
main {{ padding: 11mm 11mm 8mm 10mm; }}
h1 {{ font-size: 25pt; line-height: 1.05; letter-spacing: -.025em; font-weight: 800; }}
h1 span {{ color: var(--teal); }}
.role {{ font-size: 10.5pt; font-weight: 600; color: var(--teal); margin-top: 1.5mm; }}
.sub {{ font-size: 8.6pt; color: var(--muted); margin-top: .6mm; }}
.avail {{ display: inline-block; margin-top: 2.5mm; font-size: 7.8pt; font-weight: 600; color: #fff; background: var(--teal);
          padding: .7mm 2.6mm; border-radius: 99px; }}
main h2 {{ font-size: 9.2pt; letter-spacing: .14em; text-transform: uppercase; font-weight: 700; color: var(--ink);
           margin: 4.5mm 0 2.2mm; display: flex; align-items: center; gap: 2.5mm; }}
main h2::before {{ content: ""; width: 5mm; height: 1.2mm; background: var(--cyan); border-radius: 2px; }}
main h2::after {{ content: ""; flex: 1; height: 1px; background: var(--line); }}
.lead {{ color: #26334a; }}
.metrics {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; margin-top: 3mm; }}
.metrics div {{ border: 1px solid var(--line); border-top: 2px solid var(--cyan); border-radius: 2mm; padding: 1.8mm 2.2mm; }}
.metrics b {{ display: block; font-size: 13pt; font-weight: 800; color: var(--teal); line-height: 1.1; }}
.metrics span {{ font-size: 7.2pt; color: var(--muted); }}
.item {{ margin-bottom: 2.6mm; break-inside: avoid; }}
.row {{ display: flex; justify-content: space-between; align-items: baseline; gap: 3mm; }}
h3 {{ font-size: 9.8pt; font-weight: 700; }}
.row a {{ font-size: 7.4pt; color: var(--teal); text-decoration: none; white-space: nowrap; }}
.date {{ font-size: 7.8pt; color: var(--muted); white-space: nowrap; }}
.org {{ font-size: 8pt; color: var(--teal); font-weight: 500; margin-bottom: .8mm; }}
.org:empty {{ display: none; }}
.item p {{ color: #26334a; }}
.tags {{ display: flex; flex-wrap: wrap; gap: 1.1mm; margin-top: 1.4mm; }}
.tags span {{ font-size: 7pt; padding: .3mm 1.7mm; border-radius: 99px; background: #ecfeff; color: #0e7490; border: 1px solid #a5f3fc; }}
main ul {{ padding-left: 4mm; color: #26334a; }}
ul li {{ margin-bottom: .5mm; }}
ul li::marker {{ color: var(--teal); }}
.others {{ font-size: 8pt; color: var(--muted); }}
.others b {{ color: var(--ink); }}
</style></head>
<body><div class="page">
<aside>
  <img class="photo" src="file://{root}/assets/img/nicolas-reyes-320.webp" alt="">
  <h2>Contacto</h2>
  <ul class="contact">{contact_html}</ul>
  <h2>Habilidades</h2>
  {skills_html}
  <h2>Idiomas</h2>
  <ul class="plain">{''.join(f'<li>{e(x)}</li>' for x in d['skills']['languages'])}</ul>
  <h2>Competencias</h2>
  <ul class="plain">{''.join(f'<li>{e(x)}</li>' for x in d['skills']['soft'])}</ul>
</aside>
<main>
  <h1>Nicolás <span>Reyes Orellana</span></h1>
  <div class="role">{e(d["hero"]["title"].split(" · ")[-1])}</div>
  <div class="sub">{e(d["hero"]["title"].split(" · ")[0])} · Universidad Mayor</div>
  <div class="avail">{e(d["hero"]["available"])}</div>

  <h2>Perfil</h2>
  <p class="lead">{e(d["about"]["paragraphs"][0])}</p>
  <div class="metrics">{''.join(metric(m) for m in d["metrics"])}</div>

  <h2>Proyectos destacados</h2>
  {projects_html}
  <p class="others"><b>Otros proyectos:</b> {others}.</p>

  <h2>{e(d["experience"]["workTitle"])}</h2>
  {''.join(job(x) for x in d["experience"]["work"])}

  <h2>{e(d["experience"]["educationTitle"])}</h2>
  {''.join(job(x) for x in d["experience"]["education"])}
</main>
</div></body></html>'''

open(out, 'w', encoding='utf-8').write(doc)
