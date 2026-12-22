#!/usr/bin/env python3
"""Radar editorial gratuito para Telegram: fuentes públicas, sin API de pago."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import html
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from zoneinfo import ZoneInfo

MADRID = ZoneInfo("Europe/Madrid")
NEWS_BASE = "https://news.google.com/rss/search"
SCIENCE_BASE = "https://www.ebi.ac.uk/europepmc/webservices/rest/search"
TRENDS_RSS = "https://trends.google.com/trending/rss?geo=ES"
STATE_DEFAULT = "/tmp/trend-radar-telegram.json"
MAX_MESSAGE = 3900

# Propuestas editoriales estables. El radar NO afirma que cada propuesta sea
# un descubrimiento; muestra titulares recientes que justifican el interés.
THEMES = [
    {
        "name": "Memoria y Alzheimer",
        "query": '"Alzheimer" OR "demencia" OR "deterioro cognitivo"',
        "terms": ("alzheimer", "demencia", "memoria", "deterioro cognitivo"),
        "title": "¿Estamos entendiendo bien los primeros signos de deterioro cognitivo?",
        "hook": "No todo olvido es una demencia. ¿Qué señales justifican una valoración?",
        "angle": "Diferenciar envejecimiento, DCL y trastorno neurocognitivo; evitar autodiagnósticos.",
        "format": "Carrusel + artículo SEO",
        "caution": "Un titular sobre biomarcadores no equivale a una prueba diagnóstica disponible.",
        "priority": 4,
    },
    {
        "name": "TDAH en adultos",
        "query": '"TDAH" OR "ADHD" OR "diagnóstico TDAH"',
        "terms": ("tdah", "déficit de atención", "deficit de atencion", "adhd"),
        "title": "TDAH en adultos: qué explica una evaluación clínica completa",
        "hook": "Reconocerte en un vídeo no confirma un TDAH. ¿Qué debe evaluarse?",
        "angle": "Historia evolutiva, diagnóstico diferencial y valoración funcional.",
        "format": "Reel + artículo SEO",
        "caution": "Evitar equiparar cribados online con diagnóstico.",
        "priority": 4,
    },
    {
        "name": "Cerebro, sueño y atención",
        "query": '"sueño" "memoria" OR "cerebro" "atención" OR "insomnio" "cerebro"',
        "terms": ("sueno", "dormir", "insomnio", "cerebro", "atencion"),
        "title": "Sueño y memoria: qué sabemos y qué se exagera",
        "hook": "Dormir mal afecta a la atención, pero ¿qué ocurre realmente en el cerebro?",
        "angle": "Atención, codificación mnésica y diferencias entre correlación y causalidad.",
        "format": "Carrusel + artículo SEO",
        "caution": "No extrapolar hallazgos de laboratorio a diagnósticos individuales.",
        "priority": 3,
    },
    {
        "name": "Ansiedad y estrés",
        "query": '"ansiedad" OR "estrés" OR "burnout"',
        "terms": ("ansiedad", "estres", "burnout", "agotamiento", "salud mental"),
        "title": "Ansiedad o sobrecarga: cuándo hablamos de un problema clínico",
        "hook": "Sentirse desbordado no siempre significa tener un trastorno de ansiedad.",
        "angle": "Delimitar síntomas, deterioro funcional y factores contextuales.",
        "format": "Reel + carrusel",
        "caution": "No medicalizar reacciones habituales al estrés.",
        "priority": 2,
    },
    {
        "name": "Psicología y redes sociales",
        "query": '"TikTok" "salud mental" OR "autodiagnóstico" OR "psicología en redes"',
        "terms": ("tiktok", "instagram", "redes sociales", "autodiagnostico", "viral"),
        "title": "Autodiagnóstico en redes: por qué un vídeo puede convencernos",
        "hook": "¿Por qué tantos síntomas de TikTok parecen describirnos?",
        "angle": "Sesgos de confirmación, prevalencia, falsos positivos y validez clínica.",
        "format": "Reel + carrusel",
        "caution": "No atribuir causalidad ni prevalencia a impresiones en redes.",
        "priority": 4,
    },
    {
        "name": "Depresión y psicoterapia",
        "query": '"depresión" "psicoterapia" OR "terapia psicológica" "depresión"',
        "terms": ("depresion", "psicoterapia", "terapia psicologica", "tratamiento"),
        "title": "Psicoterapia y depresión: qué tratamientos tienen evidencia",
        "hook": "Que una terapia suene convincente no significa que tenga evidencia.",
        "angle": "Diferenciar eficacia, efectividad y elección individual del tratamiento.",
        "format": "Artículo SEO + carrusel",
        "caution": "Las novedades no sustituyen guías clínicas ni evaluación individual.",
        "priority": 3,
    },
    {
        "name": "Envejecimiento y cognición",
        "query": '"envejecimiento cognitivo" OR "memoria mayores" OR "longevidad cerebral"',
        "terms": ("envejecimiento", "mayores", "cognicion", "memoria", "longevidad"),
        "title": "Envejecer no es perder la memoria: qué cambios son esperables",
        "hook": "¿Qué cambia con la edad y qué merece una consulta de memoria?",
        "angle": "Reserva cognitiva, cambios normativos y signos de alarma.",
        "format": "Carrusel educativo",
        "caution": "No prometer prevención o reversión de demencias.",
        "priority": 3,
    },
    {
        "name": "Autismo en adultos",
        "query": '"autismo" "adultos" OR "diagnóstico autismo"',
        "terms": ("autismo", "autista", "tea adultos", "espectro autista"),
        "title": "Autismo en la edad adulta: claves para una evaluación rigurosa",
        "hook": "Identificarse con un rasgo no equivale a cumplir criterios de TEA.",
        "angle": "Historia del desarrollo, enmascaramiento y diagnóstico diferencial.",
        "format": "Carrusel + artículo SEO",
        "caution": "Evitar estereotipos y generalizaciones diagnósticas.",
        "priority": 3,
    },
    {
        "name": "Cine, series y psicología",
        "query": '"cine" "psicología" OR "salud mental" "serie" OR "película" "psicología"',
        "terms": ("pelicula", "cine", "serie", "salud mental", "psicologia"),
        "title": "Lo que el cine nos enseña y nos confunde sobre la salud mental",
        "hook": "¿La pantalla retrata un trastorno o está alimentando un mito?",
        "angle": "Representaciones de psicopatología, empatía y límites de la ficción.",
        "format": "Carrusel + artículo cultural",
        "caution": "No diagnosticar personajes como personas reales.",
        "priority": 2,
    },
]


# Sin preferencias comerciales: cada rama compite por actualidad y novedad.
# Las consultas científicas están en inglés para cubrir literatura internacional.
EXISTING_AREAS = [
    ("envejecimiento", '"Alzheimer disease" OR dementia OR "mild cognitive impairment"'),
    ("neurodesarrollo", 'ADHD OR "attention deficit hyperactivity disorder"'),
    ("neurociencia", 'sleep AND (memory OR attention OR cognition)'),
    ("clinica", 'anxiety OR burnout OR "stress disorders"'),
    ("social", '"social media" AND (psychology OR diagnosis OR mental health)'),
    ("clinica", 'depression AND psychotherapy'),
    ("envejecimiento", '"cognitive aging" OR "cognitive reserve"'),
    ("neurodesarrollo", 'autism OR "autism spectrum disorder"'),
    ("social", ''),
]
for theme, (area, science) in zip(THEMES, EXISTING_AREAS):
    theme.update(area=area, science=science, priority=0)
THEMES[0]["terms"] += ("dementia", "cognitive impairment", "cognitive screening", "alzheimer")
THEMES[2]["terms"] = ("sueno", "dormir", "insomnio", "sleep", "insomnia")
THEMES[3]["terms"] = ("ansiedad", "estres", "burnout", "anxiety", "stress")
THEMES[4]["terms"] = ("tiktok", "instagram", "redes sociales", "social media", "autodiagnostico", "self-diagnosis")
THEMES[5]["terms"] = ("depresion", "psychotherapy", "depression", "psicoterapia")
THEMES[6]["terms"] = ("envejecimiento", "cognitive aging", "cognitive reserve", "reserva cognitiva")
THEMES[7]["terms"] += ("autism", "autistic")
THEMES[8]["terms"] = ("pelicula", "cine", "serie", "film", "movie")

# Nombre, área, búsqueda mediática, términos específicos ES/EN, búsqueda científica.
NEW_AREAS = [
    ("Psicometría y evaluación", "neuropsicologia", '"evaluación neuropsicológica" OR "psicometría" OR "neuropsychological assessment"', ("neuropsicologic", "psicometr", "neuropsychological", "psychometric"), '"neuropsychological assessment" OR psychometrics'),
    ("Daño cerebral y rehabilitación", "neuropsicologia", '"rehabilitación cognitiva" OR "daño cerebral" OR "cognitive rehabilitation"', ("rehabilitacion cognitiva", "dano cerebral", "cognitive rehabilitation", "brain injury", "aphasia", "afasia"), '"cognitive rehabilitation" OR "traumatic brain injury" OR aphasia'),
    ("Funciones ejecutivas y aprendizaje", "neuropsicologia", '"funciones ejecutivas" OR "executive functions" OR "working memory"', ("funciones ejecutivas", "executive function", "working memory", "memoria de trabajo"), '"executive function" OR "working memory"'),
    ("Neuroplasticidad y neuroimagen", "neurociencia", '"neuroplasticidad" OR "neuroimagen" OR "brain connectivity"', ("neuroplastic", "neuroimagen", "neuroimaging", "brain connectivity", "plasticity"), 'neuroplasticity OR neuroimaging OR "brain connectivity"'),
    ("Percepción y consciencia", "neurociencia", '"consciencia cerebral" OR "percepción sensorial" OR "consciousness neuroscience"', ("consciencia", "conciencia", "percepcion sensorial", "consciousness", "sensory perception"), 'consciousness OR "sensory perception"'),
    ("Neurociencia afectiva y decisión", "neurociencia", '"neurociencia afectiva" OR "toma de decisiones" OR "affective neuroscience"', ("neurociencia afectiva", "affective neuroscience", "toma de decisiones", "decision making"), '"affective neuroscience" OR "decision making"'),
    ("Psicosis y trastornos complejos", "clinica", '"psicosis" OR "esquizofrenia" OR "trastorno bipolar" OR psychosis', ("psicosis", "psychosis", "esquizofrenia", "schizophrenia", "bipolar"), 'psychosis OR schizophrenia OR "bipolar disorder"'),
    ("Trauma y tratamientos psicológicos", "tratamientos", '"trauma psicológico" OR "TEPT" OR "psicoterapia" OR PTSD', ("trauma", "tept", "ptsd", "psicoterapia", "psychotherapy"), 'PTSD OR (psychotherapy AND treatment)'),
    ("Conducta alimentaria y adicciones", "clinica", '"trastornos alimentarios" OR "adicciones" OR "eating disorders"', ("trastorno aliment", "eating disorder", "adiccion", "addiction"), '"eating disorders" OR addiction'),
    ("Intervenciones y debates científicos", "tratamientos", '"ensayo clínico" "psicoterapia" OR "psychotherapy trial" OR "mental health guideline"', ("psicoterapia", "psychotherapy", "mental health", "salud mental"), 'psychotherapy AND (trial OR "systematic review" OR guideline)'),
    ("Infancia, adolescencia y desarrollo", "desarrollo", '"psicología infantil" OR "desarrollo infantil" OR "adolescent mental health"', ("desarrollo infantil", "child development", "psicologia infantil", "adolescent", "adolescen"), '"child development" OR "adolescent mental health"'),
    ("Lenguaje, dislexia y educación", "desarrollo", '"dislexia" OR "desarrollo del lenguaje" OR dyslexia', ("dislexia", "dyslexia", "desarrollo del lenguaje", "language development"), 'dyslexia OR "language development" OR "learning disabilities"'),
    ("Psicología social y comportamiento colectivo", "social", '"psicología social" OR "polarización" OR "social psychology" OR soledad', ("psicologia social", "social psychology", "polarizacion", "polarization", "soledad", "loneliness"), '"social psychology" OR loneliness OR "social polarization"'),
    ("Psicología laboral y organizaciones", "aplicada", '"psicología laboral" OR "riesgos psicosociales" OR "occupational psychology"', ("psicologia laboral", "riesgos psicosociales", "occupational psychology", "workplace mental health", "acoso laboral"), '"occupational psychology" OR "workplace mental health" OR "psychosocial risk"'),
    ("Psicología jurídica y forense", "aplicada", '"psicología forense" OR "testimonio ocular" OR "forensic psychology"', ("psicologia forense", "forensic psychology", "testimonio ocular", "eyewitness"), '"forensic psychology" OR eyewitness OR "forensic assessment"'),
    ("Cognición, hormonas y salud femenina", "salud femenina", '"menopausia" "cognición" OR "menopausia" "salud mental" OR "menopause cognition"', ("menopaus", "perimenopaus", "salud mental perinatal", "perinatal mental health"), '(menopause OR perinatal) AND (cognition OR mental health)'),
    ("IA, tecnología y salud digital", "tecnologia", '"inteligencia artificial" "psicología" OR "digital mental health" OR "AI therapy"', ("inteligencia artificial", "artificial intelligence", "digital mental health", "chatbot", "ai therapy"), '"digital mental health" OR (artificial intelligence AND psychology)'),
    ("Psicología de la salud y dolor", "salud", '"dolor crónico" "psicología" OR "health psychology" OR "pain psychology"', ("dolor cronico", "chronic pain", "health psychology", "psicologia de la salud"), '"health psychology" OR ("chronic pain" AND psychology)'),
    ("Métodos, ética y reproducibilidad", "investigacion", '"replicación" "psicología" OR "psychology replication" OR "research ethics psychology"', ("replicacion", "replication", "research ethics", "reproducib"), '(psychology OR neuroscience) AND (replication OR reproducibility OR "research ethics")'),
]
for name, area, query, terms, science in NEW_AREAS:
    THEMES.append(dict(name=name, area=area, query=query, terms=terms, science=science,
                       title=name, hook="¿Qué aporta realmente esta novedad?",
                       angle="Examinar la novedad concreta, población, métodos y relevancia profesional.",
                       format="Artículo o carrusel", caution="No extrapolar ni confundir interés mediático con evidencia clínica.",
                       priority=0))


def normalize(text):
    value = unicodedata.normalize("NFKD", text or "")
    value = "".join(ch for ch in value if not unicodedata.combining(ch))
    return re.sub(r"\s+", " ", value).strip().casefold()


def clean_text(text):
    value = html.unescape(text or "")
    value = re.sub(r"<[^>]+>", "", value)
    return re.sub(r"\s+", " ", value).strip()


def safe_url(value):
    try:
        parsed = urllib.parse.urlsplit(value)
    except (TypeError, ValueError):
        return None
    if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
        return None
    if len(value) > 1000:
        return None
    return value


def http_get(url, timeout=18):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (compatible; CarolEditorialRadar/1.0)",
            "Accept": "application/rss+xml,application/xml,text/xml;q=0.9,*/*;q=0.5",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        content = response.read(1_500_001)
        if len(content) > 1_500_000:
            raise ValueError("Fuente RSS demasiado extensa")
        return content


def parse_news(xml_bytes, now):
    root = ET.fromstring(xml_bytes)
    cutoff = now.astimezone(timezone.utc) - timedelta(days=7)
    result = []
    for item in root.findall("./channel/item"):
        title = clean_text(item.findtext("title"))
        link = safe_url(clean_text(item.findtext("link")))
        source = clean_text(item.findtext("source")) or "Medio no identificado"
        raw_date = item.findtext("pubDate") or ""
        try:
            date = parsedate_to_datetime(raw_date).astimezone(timezone.utc)
        except (ValueError, TypeError, IndexError):
            continue
        if source == "Medio no identificado" or not link or not title or date < cutoff or date > now.astimezone(timezone.utc) + timedelta(hours=3):
            continue
        # RSS de Google Noticias añade a menudo el medio al final del título.
        if title.endswith(" - " + source):
            title = title[: -len(" - " + source)]
        ident = hashlib.sha256(normalize(title).encode()).hexdigest()[:18]
        result.append({"title": title, "url": link, "source": source, "date": date, "id": ident})
    return result


def parse_trends(xml_bytes):
    root = ET.fromstring(xml_bytes)
    return [clean_text(item.findtext("title")) for item in root.findall("./channel/item") if item.findtext("title")]


# Agrupación conceptual local ES/EN: no requiere modelos ni servicios de pago.
# No es un modelo de embeddings: combina conceptos equivalentes y similitud léxica.
CONCEPTS = {
    "alzheimer": ("alzheimer", "demencia", "dementia", "deterioro cognitivo", "cognitive impairment"),
    "adhd": ("tdah", "adhd", "deficit de atencion", "attention deficit hyperactivity disorder"),
    "autism": ("autismo", "autism", "autistic", "autista", "espectro autista"),
    "sleep": ("sueno", "sleep", "insomnio", "insomnia", "dormir"),
    "memory": ("memoria", "memory", "mnemonic"),
    "socialmedia": ("redes sociales", "social media", "tiktok", "instagram"),
    "selfdiagnosis": ("autodiagnostico", "self diagnosis", "selfdiagnosis"),
    "stress": ("estres", "stress", "burnout", "agotamiento"),
    "anxiety": ("ansiedad", "anxiety"),
    "depression": ("depresion", "depression"),
    "menopause": ("menopausia", "menopause", "perimenopausia", "perimenopause"),
    "neuroimaging": ("neuroimagen", "neuroimaging", "fmri", "resonancia magnetica"),
    "rehab": ("rehabilitacion cognitiva", "cognitive rehabilitation"),
    "plasticity": ("neuroplasticidad", "neuroplasticity", "brain plasticity"),
    "loneliness": ("soledad", "loneliness", "social isolation", "aislamiento social"),
    "psychotherapy": ("psicoterapia", "psychotherapy"),
    "artificialintelligence": ("inteligencia artificial", "artificial intelligence", "chatbot"),
    "executive": ("funciones ejecutivas", "executive functions", "executive function"),
    "children": ("infancia", "ninos", "children", "childhood", "infantil"),
    "aging": ("envejecimiento", "aging", "ageing", "mayores", "older adults"),
}
STOP = set("para por con del las los una uno que como sobre entre desde esto esta este nuevo nueva estudio estudios ciencia cientificos investigadores segun puede pueden the and for with from during into about study studies research new effects effect association associated findings adults adult personas people brain cerebro mental health salud psicologia psychology clinical clinica".split())

def topic_signature(title):
    value = re.sub(r"[^a-z0-9 ]", " ", normalize(title))
    value = re.sub(r"\s+", " ", value).strip()
    for concept, variants in CONCEPTS.items():
        for variant in sorted(variants, key=len, reverse=True):
            value = re.sub(r"\b" + re.escape(variant) + r"\b", " " + concept + " ", value)
    words = {w for w in value.split() if len(w) > 2 and w not in STOP}
    return {re.sub(r"(es|s)$", "", w) if len(w) > 5 else w for w in words}

def similar_topic(left, right):
    a, b = topic_signature(left), topic_signature(right)
    shared = a & b
    if not a or not b:
        return False
    # Coincidencia de conceptos en titulares cortos, o de suficientes términos distintivos.
    return a == b or (len(shared) >= 2 and
                     (len(shared) / len(a | b) >= .45 or len(shared) / min(len(a), len(b)) >= .8))

def seen_topic(story, history):
    return any(story["id"] == old.get("id") or
               (old.get("title") and similar_topic(story["title"], old["title"]))
               for old in history)

def parse_science(payload, now):
    result = []
    cutoff = now.date() - timedelta(days=7)
    for row in json.loads(payload).get("resultList", {}).get("result", []):
        if row.get("source") != "MED":
            continue
        title = clean_text(row.get("title"))
        journal = clean_text(row.get("journalTitle"))
        pmid = str(row.get("pmid") or row.get("id") or "")
        kind = clean_text(row.get("pubType"))
        if not title or not journal or not pmid.isdigit() or any(
            forbidden in normalize(kind) for forbidden in ("retract", "editorial", "comment", "letter")
        ):
            continue
        try:
            date = datetime.strptime(row.get("firstPublicationDate", ""), "%Y-%m-%d").replace(tzinfo=timezone.utc)
        except (ValueError, TypeError):
            continue
        if not cutoff <= date.date() <= now.date():
            continue
        result.append(dict(title=title, source=journal, url="https://pubmed.ncbi.nlm.nih.gov/" + pmid + "/",
                           date=date, id="pmid:" + pmid, science=True, kind=kind or "tipo no indicado"))
    return result

# Criterios adicionales para consultas propensas a ruido (no confundir un
# producto, un pleito o un informe bursátil con un avance neuropsicológico).
FOCUS = {
    "Cerebro, sueño y atención": ("memoria", "memory", "cognit", "atencion", "attention", "cerebro", "brain", "envejecimiento", "aging", "older"),
    "Cognición, hormonas y salud femenina": ("cognit", "memoria", "memory", "mental", "psicolog", "psycholog", "depres", "anxiety", "ansiedad", "brain", "cerebro", "sleep", "sueno"),
    "Depresión y psicoterapia": ("depres", "psychotherapy", "psicoterapia"),
    "Autismo en adultos": ("adult", "adulthood", "late diagnosis", "diagnostico tardio", "camouflaging", "masking", "enmascaramiento"),
    "Envejecimiento y cognición": ("cognit", "memoria", "memory", "reserva", "reserve", "brain", "cerebro"),
    "IA, tecnología y salud digital": ("mental", "psicolog", "psycholog", "terapia", "therapy", "cognit", "neuro"),
}
NOISE = ("stock market", "share price", "shares rise", "price target", "earnings report",
         "stock price", "acciones de", "cotizacion", "stock forecast", "simply wall st", "nasdaq",
         "buy now", "best deals", "black friday", "golden globes", "sleep tech leader")
def relevant_story(theme, story):
    headline = normalize(story["title"])
    source = normalize(story.get("source", ""))
    if any(term in headline or term in source for term in NOISE):
        return False
    if not any(normalize(term) in headline for term in theme["terms"]):
        return False
    required = FOCUS.get(theme["name"], ())
    return not required or any(term in headline for term in required)


def fetch_theme(theme, now):
    news, papers, successful = [], [], 0
    # Publicaciones de España y noticias en inglés, sin asumir que una señal sea viral.
    for hl, gl, ceid in (("es", "ES", "ES:es"), ("en-US", "US", "US:en")):
        query = urllib.parse.urlencode(dict(q=(theme.get("science") if hl == "en-US" and theme.get("science") else theme["query"]) + " when:7d", hl=hl, gl=gl, ceid=ceid))
        try:
            news.extend(parse_news(http_get(NEWS_BASE + "?" + query), now))
            successful += 1
        except (ET.ParseError, ValueError, urllib.error.URLError, TimeoutError, OSError):
            pass
    if theme.get("science"):
        date_filter = "FIRST_PDATE:[" + (now.date() - timedelta(days=7)).isoformat() + " TO " + now.date().isoformat() + "]"
        query = urllib.parse.urlencode(dict(query="(" + theme["science"] + ") AND SRC:MED AND " + date_filter + " sort_date:y",
                                           format="json", pageSize=25))
        try:
            papers = parse_science(http_get(SCIENCE_BASE + "?" + query), now)
            successful += 1
        except (ValueError, TypeError, urllib.error.URLError, TimeoutError, OSError):
            pass
    return theme["name"], news, papers, successful

def choose_diverse(candidates, history, limit=5):
    picks = []
    used_areas = set()
    neuro_areas = {"neurociencia", "neuropsicologia", "envejecimiento", "neurodesarrollo"}
    for old in candidates:
        # Preferir categorías menos presentes en el historial inmediato.
        old["recent_area"] = sum(row.get("area") == old["theme"].get("area") for row in history)
    remaining = list(candidates)
    while remaining and len(picks) < limit:
        # Cubrir ciencia y actualidad, y ambas ramas cuando existan candidatos válidos.
        has_neuro = bool(used_areas & neuro_areas)
        has_other = bool(used_areas - neuro_areas)
        science_count = sum(bool(p.get("science_only", False)) for p in picks)
        media_count = len(picks) - science_count
        remaining.sort(key=lambda c: (c["theme"].get("area") in used_areas,
                                   (science_count > media_count and c.get("science_only", False)) or
                                   (science_count <= media_count and not c.get("science_only", False)),
                                   (has_neuro and not has_other and c["theme"].get("area") in neuro_areas) or
                                   (has_other and not has_neuro and c["theme"].get("area") not in neuro_areas),
                                   c["recent_area"], c["theme"]["name"] in {t["name"] for t in THEMES[:9]}, -c["score"], c["theme"]["name"]))
        pick = remaining.pop(0)
        area = pick["theme"].get("area")
        if area in used_areas:
            continue
        if any(seen_topic(story, [s for p in picks for s in p["stories"][:2]]) for story in pick["stories"][:2]):
            continue
        picks.append(pick)
        used_areas.add(area)
    return picks


def score_themes(news_by_theme, trends, already_sent, history=(), papers_by_theme=None, now=None):
    now = now or datetime.now(timezone.utc)
    papers_by_theme = papers_by_theme or {}
    candidates = []
    norm_trends = [normalize(item) for item in trends]
    for theme in THEMES:
        stories = []
        unique = set()
        publishers = set()
        for item in news_by_theme.get(theme["name"], []):
            headline = normalize(item["title"])
            if not relevant_story(theme, item):
                continue
            if not item.get("source") or item["source"] == "Medio no identificado" or item["id"] in already_sent or item["id"] in unique or seen_topic(item, history):
                continue
            unique.add(item["id"])
            stories.append(item)
            publishers.add(normalize(item["source"]))
        # Una única noticia no basta para llamar "tendencia" a un tema.
        if len(stories) < 2 or len(publishers) < 2:
            stories = []
        papers = [p for p in papers_by_theme.get(theme["name"], [])
                  if p["id"] not in already_sent and not seen_topic(p, history) and relevant_story(theme, p)]
        if not stories and not papers:
            continue
        matched = any(
            normalize(term) in trend or trend in normalize(term)
            for trend in norm_trends
            for term in theme["terms"]
            if len(normalize(term)) >= 5 and len(trend) >= 5
        )
        recent = sum((now - story["date"]) < timedelta(days=2) for story in stories)
        score = min(len(publishers), 7) * 2 + min(recent, 3) + theme["priority"] + (7 if matched else 0)
        potential = "ALTO" if matched or len(publishers) >= 5 else "MEDIO"
        # Separate bibliography from media: never imply a paper supports unrelated headlines.
        if stories:
            stories.sort(key=lambda item: (-item["date"].timestamp(), item["source"]))
            first = stories[0]
            second = next(s for s in stories if normalize(s["source"]) != normalize(first["source"]))
            candidates.append({"theme": theme, "stories": [first, second],
                               "publishers": len(publishers), "trends": matched,
                               "score": score, "potential": potential})
        if papers:
            papers.sort(key=lambda item: (-item["date"].timestamp(), item["id"]))
            candidates.append({
            "theme": theme,
            "stories": papers[:1],
            "science_only": True,
            "publishers": 0,
            "trends": False,
            "score": 8,
            "potential": "MEDIO",
        })
    return sorted(candidates, key=lambda c: (-c["score"], c["theme"]["name"]))


def escape_html(value):
    return html.escape(str(value), quote=True)


def render_messages(day, picks, checked, trends_ok):
    introduction = [
        "<b>RADAR DE TENDENCIAS · " + day.strftime("%d/%m/%Y") + "</b>",
        "Psicología, neuropsicología y neurociencia | Actualidad profesional y divulgación",
        "<i>Indicadores: cobertura mediática de 7 días" + (" y coincidencias con Trends España" if trends_ok else "") + ". El potencial es editorial, no una medición de viralidad. Las noticias no demuestran eficacia clínica. Las publicaciones científicas son novedades bibliográficas, no tendencias confirmadas.</i>",
    ]
    blocks = []
    if not picks:
        blocks.append("No hay novedades suficientemente respaldadas por dos medios distintos o un registro científico reciente en las fuentes disponibles. Prefiero no presentar como tendencia algo que no está suficientemente respaldado.")
    for index, pick in enumerate(picks[:5], 1):
        theme = pick["theme"]
        lines = [
            "<b>" + str(index) + ". " + escape_html(theme["name"]) + "</b> · " + pick["potential"],
            ("Señal: novedad bibliográfica (PubMed); solidez no evaluada."
             if pick.get("science_only") else
             "Señal: " + str(pick["publishers"]) + " medios diferentes sobre el área" + (" + coincidencia en Trends" if pick["trends"] else "") + ". Evidencia científica no evaluada."),
            "<b>Novedad concreta:</b> " + escape_html(pick["stories"][0]["title"][:160]),
            "<b>Gancho:</b> " + escape_html("¿Qué aporta esta noticia o publicación y cuáles son sus límites?"),
            "<b>Formato:</b> " + escape_html(theme["format"]),
            "<b>Enfoque:</b> " + escape_html("Analizar qué se ha publicado, a quién afecta, evidencia y relevancia profesional."),
            "<b>Cautela:</b> " + escape_html(theme["caution"]),
        ]
        for story in pick["stories"][:2]:
            title = escape_html(story["title"][:105])
            lines.append('Fuente: <a href="' + escape_html(story["url"]) + '">' + title + "</a> (" + escape_html(story["source"][:45]) + " · " + story["date"].date().isoformat() + ( " · " + escape_html(story.get("kind", "")) if story.get("science") else "") + ")")
        blocks.append("\n".join(lines))
    footer = "Fuentes: Google Noticias (enlaces indexados) y Europe PMC/PubMed (registros bibliográficos). Verificar artículo original y métodos antes de divulgar. No se publica automáticamente."
    messages = []
    current = "\n".join(introduction)
    for block in blocks:
        addition = "\n\n" + block
        if len(current) + len(addition) + 100 > MAX_MESSAGE:
            messages.append(current)
            current = "<b>RADAR · continuación</b>"
        if len(current) + len(addition) + 100 > MAX_MESSAGE:
            raise ValueError("Una propuesta excede el límite de Telegram")
        current += addition
    if len(current) + len(footer) + 2 > MAX_MESSAGE:
        messages.append(current)
        current = "<b>RADAR · continuación</b>"
    current += "\n\n" + footer
    messages.append(current)
    return [("<b>Informe " + str(i) + "/" + str(len(messages)) + "</b>\n" + item)
            for i, item in enumerate(messages, 1)]




def markdown_escape(value):
    return re.sub(r"([\\\[\]()*_~])", r"\\\1", clean_text(str(value)))


def render_editorial_report(now, picks, successes, trends_ok):
    local = now.astimezone(MADRID)
    lines = [
        "# Radar editorial: oportunidades para el blog",
        "",
        "**Actualizado:** " + local.strftime("%Y-%m-%d %H:%M") + " (Europe/Madrid)",
        "**Cobertura:** 7 días | Consultas a fuentes completadas: " + str(successes)
        + " | Google Trends España: " + ("consultado" if trends_ok else "no disponible"),
        "",
        "> Estas son señales de interés mediático o novedades bibliográficas; la cobertura mediática no es evidencia clínica. Las señales de prensa, por sí solas, aportan interés, no evidencia clínica."
        " Los titulares pueden contener errores. La publicación del blog DEBE"
        " comprobar las fuentes científicas originales, vigencia, enlaces y originalidad."
        " El radar NO autoriza conclusiones clínicas ni la publicación de afirmaciones no contrastadas.",
        "",
    ]
    if not picks:
        lines += ["No hay oportunidades nuevas suficientemente respaldadas por fuentes disponibles.", ""]
    for index, item in enumerate(picks[:5], 1):
        theme = item["theme"]
        lines += [
            "## " + str(index) + ". " + markdown_escape(theme["name"]),
            "",
            "- **Potencial editorial:** " + item["potential"] + " (estimación, no cifra de búsquedas ni viralidad).",
            ("- **Señales:** novedad bibliográfica (PubMed); solidez no evaluada."
             if item.get("science_only") else
             "- **Señales:** " + str(item["publishers"]) + " medios diferentes sobre el área"
             + (" y coincidencia en Google Trends ES." if item["trends"] else ".") + " Evidencia científica no evaluada."),
            "- **Novedad concreta (titular original, no copiar):** " + markdown_escape(item["stories"][0]["title"][:160]),
            "- **Gancho de difusión:** " + "¿Qué sabemos realmente de esta novedad?",
            "- **Formato:** " + markdown_escape(theme["format"]),
            "- **Enfoque clínico:** " + "Examinar la novedad concreta, evidencia y relevancia profesional.",
            "- **Advertencia:** " + markdown_escape(theme["caution"]),
            ("- **Registro científico (no equivale a evidencia concluyente):**" if item.get("science_only") else "- **Noticias recientes (no confundir con estudios):**"),
        ]
        for story in item["stories"][:2]:
            title = markdown_escape(story["title"][:135])
            source = markdown_escape(story["source"][:70])
            date = story["date"].astimezone(MADRID).date().isoformat()
            lines.append("  - [" + title + "](" + story["url"] + ") · "
                         + source + " · " + date + (" · " + markdown_escape(story["kind"]) if story.get("science") else ""))
        lines.append("")
    lines.extend([
        "## Reglas para la automatización del blog",
        "",
        "1. Seleccionar una sola oportunidad del radar, siempre que sea reciente, clínicamente útil,"
        " no repita un artículo publicado y respete el equilibrio editorial.",
        "2. Contrastarla mediante al menos 2 referencias científicas primarias, revisiones"
        " o guías clínicas originales. No usar noticias de prensa como evidencia suficiente.",
        "3. Si el radar es antiguo (más de 7 días), presenta fuentes dudosas,"
        " no identifica una oportunidad útil o no supera la verificación,"
        " investigar un tema alternativo antes de publicar.",
        "4. Mantener estándares SEO, imagen autorizada, CTA prudente, comprobación"
        " de la publicación real y periodicidad diaria del flujo existente.",
        "5. Evitar afirmaciones causales no avaladas, diagnósticos por redes,"
        " consejos médicos individualizados o contenido clínico de pacientes.",
        "",
        "_Actualizado automáticamente por el radar de Telegram, no por el editor del blog._",
    ])
    return "\n".join(lines) + "\n"


def telegram_send(token, chat, message):
    endpoint = "https://api.telegram.org/bot" + token + "/sendMessage"
    payload = json.dumps({
        "chat_id": chat,
        "text": message,
        "parse_mode": "HTML",
        "link_preview_options": {"is_disabled": True},
    }).encode()
    request = urllib.request.Request(
        endpoint, data=payload, headers={"Content-Type": "application/json"}, method="POST"
    )
    # No reintentar ciegamente: el primer envío podría haberse recibido.
    with urllib.request.urlopen(request, timeout=30) as response:
        result = json.load(response)
    if result.get("ok") is not True or not result.get("result", {}).get("message_id"):
        raise ValueError("Telegram no confirmó el envío")
    return True


def read_state(path):
    try:
        obj = json.loads(path.read_text(encoding="utf-8"))
        if isinstance(obj, dict) and isinstance(obj.get("sent"), list):
            return obj
    except FileNotFoundError:
        pass
    except (ValueError, UnicodeError):
        pass
    return {"sent": [], "last_day": ""}


def seed_report_history(path, today):
    if not path:
        return []
    try:
        report = Path(path).read_text(encoding="utf-8")
    except OSError:
        return []
    updated = re.search(r"\*\*Actualizado:\*\* (\d{4}-\d{2}-\d{2})", report)
    if not updated or not (today - timedelta(days=30)).isoformat() <= updated[1] <= today.isoformat():
        return []
    return [{"day": updated[1], "id": hashlib.sha256(normalize(title).encode()).hexdigest()[:18], "title": title}
            for title in re.findall(r"^  - \[(.+?)\]\(https://[^\n]+", report, re.M)]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--send", action="store_true")
    args = parser.parse_args()
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "")
    chat = os.environ.get("TELEGRAM_CHAT_ID", "")
    if args.send and (not token or not chat):
        raise RuntimeError("Faltan secretos de Telegram")

    now = datetime.now(timezone.utc)
    today = now.astimezone(MADRID).date()
    state_path = Path(os.environ.get("TREND_RADAR_STATE_PATH", STATE_DEFAULT))
    state = read_state(state_path)
    if args.send and state.get("last_day") == today.isoformat():
        report_path = os.environ.get("TREND_RADAR_REPORT_PATH")
        if report_path and state.get("report"):
            Path(report_path).write_text(state["report"], encoding="utf-8")
        print("Informe de hoy ya enviado; no se repetirá.")
        return

    cutoff = (today - timedelta(days=45)).isoformat()
    history = [v for v in state["sent"] if isinstance(v, dict) and v.get("day", "") >= cutoff]
    if not any(row.get("title") for row in history):
        history += seed_report_history(os.environ.get("TREND_RADAR_PREVIOUS_REPORT_PATH"), today)
    sent_ids = {v["id"] for v in history if isinstance(v.get("id"), str)}
    news_by_theme = {}
    papers_by_theme = {}
    successes = 0
    with ThreadPoolExecutor(max_workers=6) as pool:
        for name, news, papers, count in pool.map(lambda theme: fetch_theme(theme, now), THEMES):
            news_by_theme[name] = news
            papers_by_theme[name] = papers
            successes += count
    if not successes:
        raise RuntimeError("No se ha podido consultar ninguna fuente de actualidad. No se enviará un informe vacío.")

    trends = []
    trends_ok = False
    try:
        trends = parse_trends(http_get(TRENDS_RSS))
        trends_ok = True
    except (ET.ParseError, ValueError, urllib.error.URLError, TimeoutError):
        print("Google Trends no disponible: se usa solo cobertura mediática.", file=sys.stderr)

    semantic_cutoff = (today - timedelta(days=30)).isoformat()
    recent_history = [row for row in history if row["day"] >= semantic_cutoff]
    picks = choose_diverse(score_themes(news_by_theme, trends, sent_ids, recent_history, papers_by_theme, now), recent_history)
    report_path = os.environ.get("TREND_RADAR_REPORT_PATH", "")
    report = render_editorial_report(now, picks, successes, trends_ok)
    if report_path:
        report_file = Path(report_path)
        report_file.parent.mkdir(parents=True, exist_ok=True)
        report_file.write_text(report, encoding="utf-8")
    messages = render_messages(today, picks, successes, trends_ok)
    if not args.send:
        print("Vista previa sin envío (" + str(successes) + " consultas completadas):\n" + "\n\n".join(messages))
        return

    for message in messages:
        telegram_send(token, chat, message)
    new_history = history + [
        {"day": today.isoformat(), "id": item["id"], "title": item["title"], "area": pick["theme"].get("area", "")}
        for pick in picks
        for item in pick["stories"][:2]
    ]
    state_path.parent.mkdir(parents=True, exist_ok=True)
    state_path.write_text(json.dumps({"last_day": today.isoformat(), "sent": new_history, "report": report}, ensure_ascii=False), encoding="utf-8")
    output = os.environ.get("GITHUB_OUTPUT")
    if output:
        with open(output, "a", encoding="utf-8") as handle:
            handle.write("sent=true\n")
    print("Informe confirmado por Telegram. Temas: " + str(len(picks)) + ".")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        # No mostrar tokens, URLs con credenciales ni contenido del chat.
        print("Radar editorial: " + type(exc).__name__, file=sys.stderr)
        sys.exit(1)
