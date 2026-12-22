import importlib.util
import json
import tempfile
from unittest.mock import patch
import unittest
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path


script = Path(__file__).resolve().parent.parent / "scripts" / "trend-radar-telegram.py"
spec = importlib.util.spec_from_file_location("trend_radar_telegram", script)
radar = importlib.util.module_from_spec(spec)
spec.loader.exec_module(radar)


class TrendRadarTests(unittest.TestCase):
    def test_parse_news_and_recent_date(self):
        day = datetime.now(timezone.utc)
        pub = day.strftime("%a, %d %b %Y %H:%M:%S GMT")
        old = (day - timedelta(days=14)).strftime("%a, %d %b %Y %H:%M:%S GMT")
        xml = (
            "<rss><channel>"
            "<item><title>Nuevo estudio sobre memoria - Revista</title><link>https://news.google.com/articles/a</link>"
            "<source>Revista</source><pubDate>" + pub + "</pubDate></item>"
            "<item><title>Vieja noticia</title><link>https://news.google.com/articles/b</link>"
            "<source>Medio</source><pubDate>" + old + "</pubDate></item>"
            "</channel></rss>"
        )
        result = radar.parse_news(xml.encode(), day)
        self.assertEqual(len(result), 1)
        self.assertEqual(result[0]["title"], "Nuevo estudio sobre memoria")
        self.assertEqual(len(result[0]["id"]), 18)

    def test_requires_two_independent_sources(self):
        now = datetime.now(timezone.utc)
        t = radar.THEMES[0]
        rows = [
            {"id": "1", "title": "Noticia sobre memoria A", "source": "Medio A",
             "url": "https://news.google.com/a", "date": now},
            {"id": "2", "title": "Noticia sobre memoria B", "source": "Medio A",
             "url": "https://news.google.com/b", "date": now},
        ]
        self.assertEqual(radar.score_themes({t["name"]: rows}, [], set()), [])
        rows[1]["source"] = "Medio B"
        picks = radar.score_themes({t["name"]: rows}, [], set())
        self.assertEqual(len(picks), 1)
        self.assertEqual(picks[0]["potential"], "MEDIO")
        self.assertEqual(radar.score_themes({t["name"]: rows}, [], {"1"}), [])

    def test_trends_matching(self):
        now = datetime.now(timezone.utc)
        t = radar.THEMES[0]
        rows = [
            {"id": "1", "title": "Noticia sobre memoria A", "source": "Medio A", "url": "https://news.google.com/a", "date": now},
            {"id": "2", "title": "Noticia sobre memoria B", "source": "Medio B", "url": "https://news.google.com/b", "date": now},
        ]
        picks = radar.score_themes({t["name"]: rows}, ["Alzhéimer"], set())
        # El término sin tilde del feed se contrasta con las variantes en el radar.
        self.assertEqual(len(picks), 1)
        self.assertTrue(picks[0]["trends"])
        self.assertEqual(picks[0]["potential"], "ALTO")

    def test_long_report_is_split_without_dropping_topics(self):
        now = datetime.now(timezone.utc)
        picks = []
        for i, theme in enumerate(radar.THEMES[:5]):
            long_story = {
                "id": str(i), "title": "memoria y psicología " + "novedades " * 12,
                "source": "Medio A", "url": "https://news.google.com/rss/articles/" + "x" * 460,
                "date": now,
            }
            picks.append({
                "theme": theme, "stories": [long_story, dict(long_story, source="Medio B", id="b" + str(i))],
                "publishers": 2, "trends": False, "potential": "MEDIO",
            })
        messages = radar.render_messages(now.astimezone(radar.MADRID).date(), picks, 9, True)
        self.assertGreater(len(messages), 1)
        self.assertTrue(all(len(message) < 4096 for message in messages))
        for theme in radar.THEMES[:5]:
            self.assertIn(theme["name"], "\n".join(messages))

    def test_editorial_brief_contains_source_and_scientific_warning(self):
        now = datetime.now(timezone.utc)
        theme = radar.THEMES[0]
        story = {"id": "new-id", "title": "Nuevo estudio sobre memoria",
                 "source": "Medio A", "url": "https://news.google.com/articles/news",
                 "date": now}
        pick = {"theme": theme, "stories": [story], "publishers": 2,
                "trends": False, "potential": "MEDIO"}
        report = radar.render_editorial_report(now, [pick], 9, True)
        self.assertIn("Radar editorial: oportunidades para el blog", report)
        self.assertIn("Nuevo estudio sobre memoria", report)
        self.assertIn("https://news.google.com/articles/news", report)
        self.assertIn("no evidencia clínica", report)
        self.assertIn("comprobar las fuentes científicas", report)
        self.assertIn("Actualizado:", report)

    def test_escape_html_and_safety(self):
        self.assertEqual(radar.escape_html('<b>"hola"</b>'), '&lt;b&gt;&quot;hola&quot;&lt;/b&gt;')
        self.assertIsNone(radar.safe_url('http://example.com'))
        self.assertIsNone(radar.safe_url('https://name:pass@example.com/'))
        self.assertEqual(radar.safe_url('https://news.google.com/a'), 'https://news.google.com/a')


    def test_science_metadata_recent_only_and_direct_pubmed(self):
        now = datetime.now(timezone.utc)
        record = {"source": "MED", "pmid": "123456", "title": "Cognitive rehabilitation after stroke",
                  "journalTitle": "Journal", "pubType": "journal article",
                  "firstPublicationDate": now.date().isoformat()}
        records = [record, dict(record, pmid="2", source="PPR"),
                   dict(record, pmid="3", firstPublicationDate=(now.date()-timedelta(days=9)).isoformat()),
                   dict(record, pmid="4", pubType="retracted publication"),
                   dict(record, pmid="5", firstPublicationDate="2020")]
        rows = radar.parse_science(json.dumps({"resultList": {"result": records}}), now)
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["url"], "https://pubmed.ncbi.nlm.nih.gov/123456/")
        self.assertTrue(rows[0]["science"])

    def test_cross_language_topic_and_different_topic(self):
        self.assertTrue(radar.similar_topic("Demencia y sueño", "Sleep and dementia"))
        self.assertTrue(radar.similar_topic("TDAH y autodiagnóstico en redes sociales",
                                            "Autodiagnóstico de ADHD en TikTok"))
        self.assertFalse(radar.similar_topic("Sueño y memoria", "Sueño y dolor crónico"))
        self.assertFalse(radar.similar_topic("TDAH y autodiagnóstico", "TDAH y tratamiento farmacológico"))

    def test_historical_semantic_duplicate_rejected(self):
        now = datetime.now(timezone.utc)
        theme = radar.THEMES[0]
        rows = [
            dict(id="different-id", title="Sleep and dementia", source="Media 1", date=now, url="https://example.com/a"),
            dict(id="2", title="Alzheimer y rehabilitación", source="Media 2", date=now, url="https://example.com/b"),
        ]
        history = [dict(id="old-id", title="Demencia y sueño", day=now.date().isoformat())]
        self.assertEqual(radar.score_themes({theme["name"]: rows}, [], set(), history), [])

    def test_science_is_not_reported_as_media_trend(self):
        now = datetime.now(timezone.utc)
        theme = radar.THEMES[0]
        paper = dict(id="pmid:1", title="New cognitive screening technique", source="Journal", date=now,
                     url="https://pubmed.ncbi.nlm.nih.gov/1/", science=True, kind="journal article")
        picks = radar.score_themes({}, [], set(), papers_by_theme={theme["name"]: [paper]})
        self.assertEqual(len(picks), 1)
        self.assertTrue(picks[0]["science_only"])
        report = radar.render_editorial_report(now, picks, 1, False)
        self.assertIn("solidez no evaluada", report)
        self.assertIn("https://pubmed.ncbi.nlm.nih.gov/1/", report)
        self.assertNotIn("0 medios", report)

    def test_selects_five_distinct_areas_and_science(self):
        now = datetime.now(timezone.utc)
        themes = []
        for theme in radar.THEMES:
            if theme["area"] not in {t["area"] for t in themes}:
                themes.append(theme)
        candidates = []
        for i, theme in enumerate(themes):
            story = dict(id=str(i), title="Noticia sobre " + theme["name"], source="Media", date=now)
            candidates.append(dict(theme=theme, stories=[story], score=20-i, science_only=i==0))
        result = radar.choose_diverse(candidates, [])
        self.assertEqual(len(result), 5)
        self.assertEqual(len({p["theme"]["area"] for p in result}), 5)
        self.assertTrue(any(p["science_only"] for p in result))
        self.assertTrue(any(not p["science_only"] for p in result))
        self.assertEqual(len(radar.choose_diverse(candidates[:1], [])), 1)

    def test_migration_from_existing_issue_keeps_recent_titles(self):
        today = datetime.now(timezone.utc).date()
        with tempfile.TemporaryDirectory() as tmp:
            report = Path(tmp) / "previous.md"
            report.write_text("**Actualizado:** " + today.isoformat() + " 08:35\n"
                              "  - [Demencia y sueño](https://example.com/a) · Revista\n")
            rows = radar.seed_report_history(report, today)
            self.assertEqual(len(rows), 1)
            self.assertTrue(radar.seen_topic({"id": "different", "title": "Sleep and dementia"}, rows))
            self.assertEqual(radar.seed_report_history(report, today + timedelta(days=31)), [])

    def test_preview_does_not_send_or_persist_state(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "state.json"
            report = Path(tmp) / "report.md"
            with patch.dict(radar.os.environ, {"TREND_RADAR_STATE_PATH": str(path),
                                              "TREND_RADAR_REPORT_PATH": str(report)}, clear=True), \
                 patch.object(radar.sys, "argv", ["radar"]), \
                 patch.object(radar, "fetch_theme", side_effect=lambda theme, now: (theme["name"], [], [], 1)), \
                 patch.object(radar, "http_get", return_value=b"<rss><channel/></rss>"), \
                 patch.object(radar, "telegram_send") as send:
                radar.main()
            send.assert_not_called()
            self.assertFalse(path.exists())
            self.assertTrue(report.exists())


    def test_strict_relevance_excludes_misclassified_study_and_finance_news(self):
        anxiety = next(t for t in radar.THEMES if t["name"] == "Ansiedad y estrés")
        sleep = next(t for t in radar.THEMES if t["name"] == "Cerebro, sueño y atención")
        menopause = next(t for t in radar.THEMES if t["name"] == "Cognición, hormonas y salud femenina")
        self.assertFalse(radar.relevant_story(anxiety, {"title": "Autistic adults' experiences of pain during venipuncture."}))
        self.assertFalse(radar.relevant_story(sleep, {"title": "ResMed (RMD), What Is Drawing Fresh Attention To The Sleep Tech Leader?", "source": "Simply Wall St"}))
        self.assertFalse(radar.relevant_story(menopause, {"title": "New menopause clinics in medical colleges"}))
        self.assertTrue(radar.relevant_story(menopause, {"title": "Sleep and menopause: cognition and mental health"}))
        self.assertTrue(radar.relevant_story(sleep, {"title": "Sleep, memory and aging"}))


if __name__ == "__main__":
    unittest.main()
