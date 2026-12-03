#!/usr/bin/env python3
"""Genera el CV (HTML para imprimir a PDF) SOLO con datos ya publicados en content/es.json y
projects.json, sin teléfono ni dirección. Uso: npm run cv  (necesita Google Chrome).
"""
import json, sys, html
root = sys.argv[1]; out = sys.argv[2]
d = json.load(open(f'{root}/content/es.json')); p = json.load(open(f'{root}/content/projects.json'))
e = html.escape
items = d['projects']['items']
def job(x):
    bl = ''.join(f'<li>{e(b)}</li>' for b in x['bullets'])
    return f'<div class="job"><div class="row"><b>{e(x["role"])}</b><span>{e(x["period"])}</span></div><div class="org">{e(x["org"])} · {e(x["meta"])}</div><ul>{bl}</ul></div>'
projs = ''
for f in p['featured']:
    it = items[f['id']]
    projs += f'<div class="job"><div class="row"><b>{e(it["title"])}</b><span class="mono">{e(f["repo"].replace("https://",""))}</span></div><p>{e(it["summary"])}</p><div class="stack">{e(" · ".join(f["stack"]))}</div></div>'
sec = ' · '.join(e(items[s["id"]]["title"]) for s in p['secondary'])
skills = ''.join(f'<div class="sk"><h4>{e(g["name"])}</h4><p>{e(" · ".join(g["items"]))}</p></div>' for g in d['skills']['groups'])
pill = ''.join(f'<li><b>{e(x["title"])}.</b> {e(x["text"])}</li>' for x in d['about']['pillars'])
email = d['contact']['email']
doc = f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>CV Nicolás Reyes Orellana</title>
<style>
@font-face{{font-family:Inter;src:url("file://{root}/assets/fonts/inter-var-latin.woff2");font-weight:100 900}}
@font-face{{font-family:Mono;src:url("file://{root}/assets/fonts/jetbrains-mono-var-latin.woff2")}}
@page{{size:A4;margin:9mm 12mm}}
*{{box-sizing:border-box}} body{{font-family:Inter,sans-serif;color:#0b1220;font-size:8.6pt;line-height:1.3;margin:0}}
h1{{font-size:21pt;margin:0;letter-spacing:-.02em}} .sub{{color:#0e7490;font-weight:600;font-size:10pt;margin:2px 0 4px}}
.contact{{font-size:8.6pt;color:#475569}} .contact a{{color:#0b1220;text-decoration:none}}
h2{{font-size:9.5pt;text-transform:uppercase;letter-spacing:.08em;color:#0e7490;border-bottom:1.2px solid #dbe2ec;padding-bottom:2px;margin:8px 0 4px}}
h4{{margin:0;font-size:8.6pt}} p{{margin:1px 0}} ul{{margin:2px 0 0;padding-left:14px}} li{{margin:1px 0}}
.row{{display:flex;justify-content:space-between;gap:8px}} .row span{{color:#475569;white-space:nowrap;font-size:8.4pt}}
.org{{color:#475569;font-size:8.5pt}} .job{{margin-bottom:5px;break-inside:avoid}} .stack{{font-family:Mono,monospace;font-size:7.6pt;color:#4f46e5}}
.mono{{font-family:Mono,monospace}} .skills{{display:grid;grid-template-columns:1fr 1fr 1fr;gap:3px 12px}}
.metrics{{display:flex;gap:16px;margin-top:5px}} .metrics div{{font-size:8.2pt;color:#475569}} .metrics b{{display:block;font-size:12pt;color:#0b1220}}
</style></head><body>
<h1>Nicolás Reyes Orellana</h1>
<div class="sub">{e(d["hero"]["title"])}</div>
<div class="contact">{e(d["hero"]["location"])} · <a href="mailto:{email}">{email}</a> · <a href="https://arrobaaas.github.io">arrobaaas.github.io</a> · <a href="https://github.com/arrobaaas">github.com/arrobaaas</a> · <a href="https://www.linkedin.com/in/nicolas-reyes-575777447">linkedin.com/in/nicolas-reyes-575777447</a></div>
<h2>Perfil</h2><p>{e(d["about"]["lead"])} {e(d["about"]["paragraphs"][0])}</p><p>{e(d["contact"]["intro"].split(". Si")[0])}.</p>
<ul>{pill}</ul>
<h2>Proyectos destacados</h2>{projs}
<p style="margin-top:2px"><b>Otros proyectos:</b> {sec}.</p>
<h2>Habilidades técnicas</h2><div class="skills">{skills}</div>
<h2>{e(d["experience"]["workTitle"])}</h2>{"".join(job(x) for x in d["experience"]["work"])}
<h2>{e(d["experience"]["educationTitle"])}</h2>{"".join(job(x) for x in d["experience"]["education"])}
<h2>Competencias e idiomas</h2><p>{e(" · ".join(d["skills"]["soft"]))} — {e(" · ".join(d["skills"]["languages"]))}</p>
</body></html>'''
open(out, 'w').write(doc)
