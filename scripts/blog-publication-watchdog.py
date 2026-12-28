#!/usr/bin/env python3
"""Read-only public blog probe and private Telegram alerts; no CMS/clinical access."""
import argparse
import base64
from datetime import datetime, timezone
from html.parser import HTMLParser
import json
import os
import re
import sys
import time
from urllib.error import HTTPError
from urllib.parse import urljoin, urlsplit, urlencode
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

ROOT = "https://carolinasanchezgirona.com"
BLOG = ROOT + "/articulos/"
REPO = "carolinasanchezgirona/Portfolio-Carolina"
ISSUE = 292
OWNER = "carolinasanchezgirona"
MADRID = ZoneInfo("Europe/Madrid")
MONTHS = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
SIGNAL = re.compile(r"WATCHDOG_BLOG_(PAUSADO|BLOQUEADO) (\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)")
ACK = "WATCHDOG_BLOG_ACK "
ARTICLE_PATH = re.compile(r"/articulos/[a-z0-9][a-z0-9-]*/")
SLUG = re.compile(r"[a-z0-9][a-z0-9-]{0,159}")
RECEIPT_DIR = "content/article-publications/automation"

def norm(value):
    return " ".join(value.split())

def day_label(day):
    return f"{day.day} de {MONTHS[day.month - 1]} de {day.year}"

class ListingParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.cards = []
        self.card = None
        self.grid = False
        self.in_h2 = False
        self.meta_depth = 0
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id") == "articles-grid":
            self.grid = True
        if tag == "article" and "articles-card" in a.get("class", "").split():
            self.card = {"text": [], "links": []}
            self.meta_depth = 0
        if self.card is not None:
            if tag == "div" and (self.meta_depth or "articles-card-meta" in a.get("class", "").split()):
                self.meta_depth += 1
            if tag == "h2":
                self.in_h2 = True
            if tag == "a" and self.in_h2:
                self.card["links"].append(a.get("href", ""))
    def handle_endtag(self, tag):
        if tag == "div" and self.meta_depth:
            self.meta_depth -= 1
        if tag == "h2":
            self.in_h2 = False
        if tag == "article" and self.card is not None:
            self.cards.append((norm(" ".join(self.card["text"])), self.card["links"]))
            self.card = None
            self.in_h2 = False
    def handle_data(self, data):
        if self.card is not None and self.meta_depth:
            self.card["text"].append(data)

class DetailParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.canonical = None
        self.published = None
        self.has_h1 = False
        self.has_prose = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical = a.get("href")
        if tag == "meta" and a.get("property") == "article:published_time":
            self.published = a.get("content")
        if tag == "h1":
            self.has_h1 = True
        if "article-prose" in a.get("class", "").split():
            self.has_prose = True

def candidates(html, day):
    parser = ListingParser()
    parser.feed(html)
    if not parser.grid or not parser.cards:
        raise ValueError("listado_publico_no_reconocido")
    matches = set()
    for label, links in parser.cards:
        if not re.search(r"(?<!\d)" + re.escape(day_label(day)) + r"(?!\d)", label):
            continue
        for href in links:
            if ARTICLE_PATH.fullmatch(href):
                matches.add(ROOT + href)
    return sorted(matches)

def detail_ok(html, url, day):
    parser = DetailParser()
    parser.feed(html)
    try:
        published = datetime.fromisoformat(parser.published.replace("Z", "+00:00"))
        return (published.tzinfo is not None and
                published.astimezone(MADRID).date() == day and
                urljoin(ROOT, parser.canonical or "") == url and
                parser.has_h1 and parser.has_prose)
    except (AttributeError, ValueError):
        return False

def public_get(url):
    # No authentication, cookies or headers from GitHub/Telegram sent to the web.
    with urlopen(Request(url, headers={"User-Agent": "BlogPublicationMonitor/1.0", "Cache-Control": "no-cache"}), timeout=20) as response:
        if urlsplit(response.geturl()).netloc != urlsplit(ROOT).netloc or response.status != 200:
            raise ValueError("respuesta_publica_no_valida")
        return response.read(8_000_000).decode("utf-8", errors="replace")

def validate_receipt(raw, day):
    if not isinstance(raw, dict):
        raise ValueError("constancia_editorial_no_valida")
    slug = raw.get("slug")
    if (raw.get("schema") != 1 or raw.get("origin") != "daily-automation" or
            raw.get("date") != str(day) or not isinstance(slug, str) or not SLUG.fullmatch(slug)):
        raise ValueError("constancia_editorial_no_valida")
    return slug

def receipt_for_day(day):
    """Read the exact receipt on main, not a possibly older workflow checkout."""
    token = os.environ.get("GH_TOKEN")
    if not token:
        raise RuntimeError("credencial_github_no_disponible")
    path = f"{RECEIPT_DIR}/{day}.json"
    req = Request(f"https://api.github.com/repos/{REPO}/contents/{path}?ref=main",
                  headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json",
                           "User-Agent": "BlogPublicationMonitor/2.0"})
    try:
        with urlopen(req, timeout=20) as response:
            payload = json.load(response)
    except HTTPError as exc:
        if exc.code == 404:
            return None
        raise RuntimeError("constancia_editorial_inaccesible") from None
    except Exception:
        raise RuntimeError("constancia_editorial_inaccesible") from None
    if payload.get("type") != "file" or payload.get("encoding") != "base64" or payload.get("size", 99999) > 4096:
        raise ValueError("constancia_editorial_no_valida")
    raw = json.loads(base64.b64decode(payload["content"]).decode("utf-8"))
    return validate_receipt(raw, day)

def probe_once(day, get=public_get, receipt_get=receipt_for_day):
    try:
        slug = receipt_get(day)
    except ValueError:
        return "invalid_receipt"
    urls = candidates(get(BLOG), day)
    if not slug:
        return "unattributed" if urls else "missing_receipt"
    expected = ROOT + f"/articulos/{slug}/"
    if expected not in urls:
        return "not_visible"
    return "published" if detail_ok(get(expected), expected, day) else "unverified"

def probe(day, get=public_get, receipt_get=receipt_for_day, sleep=time.sleep):
    result = "unverified"
    for attempt in range(3):
        try:
            result = probe_once(day, get, receipt_get)
        except Exception:
            result = "unverified"
        if result == "published":
            return result
        if attempt < 2:
            sleep(8)
    return result

def gh(method, suffix, payload=None):
    token = os.environ.get("GH_TOKEN")
    if not token:
        raise RuntimeError("credencial_github_no_disponible")
    req = Request(f"https://api.github.com/repos/{REPO}/issues/{ISSUE}/comments{suffix}",
                  data=json.dumps(payload).encode() if payload is not None else None,
                  headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json",
                           "Content-Type": "application/json", "User-Agent": "BlogPublicationMonitor/1.0"},
                  method=method)
    try:
        with urlopen(req, timeout=20) as response:
            return json.load(response)
    except Exception:
        raise RuntimeError("operacion_github_no_confirmada") from None

def comments():
    result = []
    for page in range(1, 21):
        data = gh("GET", f"?per_page=100&page={page}")
        if not isinstance(data, list):
            raise RuntimeError("registro_github_no_valido")
        result.extend(data)
        if len(data) < 100:
            return result
    raise RuntimeError("registro_github_supera_limite_seguro")

def signal_keys(entries):
    signals = set()
    acknowledgements = set()
    for item in entries:
        login = item.get("user", {}).get("login")
        body = item.get("body", "").strip()
        match = SIGNAL.fullmatch(body)
        if login == OWNER and item.get("author_association") == "OWNER" and match:
            signals.add(f"{match[1].lower()}:{match[2]}")
        if login == "github-actions[bot]" and body.startswith(ACK):
            acknowledgements.add(body.removeprefix(ACK))
    return sorted(signals), acknowledgements

def telegram(message):
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    chat = os.environ.get("TELEGRAM_CHAT_ID")
    if not token or not chat:
        raise RuntimeError("credenciales_telegram_no_disponibles")
    req = Request(f"https://api.telegram.org/bot{token}/sendMessage",
                  data=urlencode({"chat_id": chat, "text": message, "disable_web_page_preview": "true"}).encode(),
                  method="POST")
    try:
        with urlopen(req, timeout=20) as response:
            payload = json.load(response)
        if payload.get("ok") is not True or not payload.get("result", {}).get("message_id"):
            raise ValueError("envio_no_confirmado")
    except Exception:
        # Never log the exception: its URL might include the bot secret.
        raise RuntimeError("envio_telegram_no_confirmado") from None
    print("Telegram: entrega aceptada (message_id confirmado).")

def notify(key, message, done, send=telegram, acknowledge=None):
    if key in done:
        return False
    send(message)
    (acknowledge or (lambda k: gh("POST", "", {"body": ACK + k})))(key)
    done.add(key)
    return True

def monitor(now, test_telegram=False):
    if test_telegram:
        telegram("Prueba del nuevo sistema de vigilancia del blog: canal de avisos operativo. No se ha publicado ni modificado ningún artículo.")
    signals, done = signal_keys(comments())
    for key in signals:
        kind, stamp = key.split(":", 1)
        if key in done:
            continue
        message = (
            "ALERTA BLOG: la tarea diaria de ChatGPT está pausada/desactivada. Revisa su estado; no se reactivará sin autorización."
            if kind == "pausado" else
            "ALERTA BLOG: la tarea diaria ha registrado un bloqueo o una solicitud de intervención. Revisa la ejecución; no se han omitido los controles editoriales."
        )
        notify(key, message + f"\nSeñal registrada: {stamp}.\n{BLOG}", done)
    local = now.astimezone(MADRID)
    if local.hour < 10:
        print("Publicación aún dentro de su plazo de cortesía.")
        return
    today = local.date()
    state = probe(today)
    print(f"Comprobación pública {today}: {state}")
    daykey = f"automatizado:{today}"
    if state != "published":
        reasons = {
            "missing_receipt": "no se encuentra la constancia de la publicación automática ni un artículo de hoy en el listado",
            "unattributed": "hay artículo público de hoy, pero falta la constancia del editor automático; una publicación excepcional no acredita el trabajo de la tarea diaria",
            "invalid_receipt": "la constancia editorial automática no es válida",
            "not_visible": "existe la constancia automática, pero su artículo concreto no aparece en el listado público",
            "unverified": "no ha sido posible confirmar la constancia y la página pública del artículo automático",
        }
        notify(daykey, f"ALERTA BLOG AUTOMÁTICO ({today}): {reasons[state]}. Tres comprobaciones. Revisa la tarea diaria, las aprobaciones pendientes y el despliegue. No se generará una publicación duplicada.\n{BLOG}", done)
    elif daykey in done or f"publicacion:{today}" in done:
        notify(f"recuperado-automatico:{today}", f"BLOG AUTOMÁTICO RECUPERADO ({today}): se ha verificado el artículo concreto del editor diario, además de su constancia editorial.\n{BLOG}", done)


def self_test():
    from datetime import date
    day = date(2026, 12, 25)
    url = ROOT + "/articulos/prueba/"
    page = '<section id="articles-grid"><article class="articles-card featured"><div class="articles-card-meta"><span>25 de diciembre de 2026</span></div><h2><a href="/articulos/prueba/">Prueba</a></h2></article></section>'
    detail = f'<link rel="canonical" href="{url}"><meta property="article:published_time" content="2026-12-24T23:10:00Z"><h1>Prueba</h1><div class="article-prose">Contenido</div>'
    assert candidates(page, day) == [url]
    assert candidates(page, date(2026, 12, 26)) == []
    assert candidates(page, date(2026, 12, 5)) == []
    assert detail_ok(detail, url, day)
    assert not detail_ok(detail.replace("2026-12-24T23:10:00Z", "2026-12-24T20:00:00Z"), url, day)
    assert not detail_ok(detail.replace("article-prose", "error"), url, day)
    receipt = {"schema": 1, "origin": "daily-automation", "date": str(day), "slug": "prueba"}
    assert validate_receipt(receipt, day) == "prueba"
    for wrong in [dict(receipt, origin="exceptional"), dict(receipt, date="2026-12-24"), dict(receipt, slug="../privado")]:
        try:
            validate_receipt(wrong, day)
        except ValueError:
            pass
        else:
            raise AssertionError("constancia errónea aceptada")
    get = lambda u: page if u == BLOG else detail
    valid = lambda _: "prueba"
    absent = lambda _: None
    assert probe_once(day, get, valid) == "published"
    assert probe_once(day, get, absent) == "unattributed"
    assert probe_once(day, lambda u: page.replace("25 de diciembre", "24 de diciembre"), absent) == "missing_receipt"
    assert probe_once(day, lambda u: page.replace("/prueba/", "/excepcional/"), valid) == "not_visible"
    assert probe_once(day, lambda u: page if u == BLOG else "404", valid) == "unverified"
    two = page.replace("</section>", page.split('<article')[1].replace(' class=', '<article class=', 1).replace('/prueba/', '/excepcional/') + "</section>")
    assert probe_once(day, lambda u: two if u == BLOG else detail, valid) == "published"
    def invalid(_):
        raise ValueError()
    assert probe_once(day, get, invalid) == "invalid_receipt"
    calls = []
    def unreliable(_):
        calls.append(1)
        raise TimeoutError()
    assert probe(day, unreliable, valid, lambda _: None) == "unverified" and len(calls) == 3
    marker = "WATCHDOG_BLOG_PAUSADO 2026-12-25T10:40:00Z"
    key = "pausado:2026-12-25T10:40:00Z"
    sig, done = signal_keys([{"user": {"login": OWNER}, "author_association": "OWNER", "body": marker},
                             {"user": {"login": "stranger"}, "author_association": "NONE", "body": marker},
                             {"user": {"login": "stranger"}, "body": ACK+key}])
    assert sig == [key] and done == set()
    sent, acked = [], []
    assert notify(key, "mensaje", done, sent.append, acked.append)
    assert not notify(key, "mensaje", done, sent.append, acked.append)
    assert sent == ["mensaje"] and acked == [key]
    def failed(_): raise RuntimeError("fallo_simulado")
    try: notify("new", "mensaje", done, failed, acked.append)
    except RuntimeError: pass
    else: raise AssertionError("debe fallar")
    assert "new" not in done and acked == [key]
    print("Pruebas del monitor superadas: constancia de origen, publicación excepcional, fecha local, artículo concreto, reintentos, autorización y deduplicación.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--self-test", action="store_true")
    parser.add_argument("--test-telegram", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
    else:
        try:
            monitor(datetime.now(timezone.utc), args.test_telegram)
        except RuntimeError as err:
            print(f"::error::{err}", file=sys.stderr)
            sys.exit(1)
        except Exception:
            print("::error::Fallo no clasificado del monitor; no se considera confirmada la entrega.", file=sys.stderr)
            sys.exit(1)
