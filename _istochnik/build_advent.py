"""Reuse the published site's navigation, product gallery and contact chooser."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
page = (ROOT / "katalog/index.html").read_text(encoding="utf-8")
page = page.replace('const PAGE="katalog"', 'const PAGE="advent"')
page = re.sub(r'data-on="[^"]*"(?: hidden)?', lambda m: m[0] if m[0].endswith(" hidden") else m[0] + " hidden", page)
page = page.replace('<main id="top">', '<main id="top">\n' + (ROOT / "_istochnik/advent_content.html").read_text(encoding="utf-8"), 1)
page = re.sub(r'<title>.*?</title>', '<title>Адвент-календарь MEMORIA — 12 украшений, 25 сочетаний</title>', page, count=1)
page = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="Адвент-календарь MEMORIA — 12 украшений">', page)
page = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="12 украшений и 25 сочетаний. Рассмотрите наполнение адвента и выберите свой комплект. Цена 12 990 ₽.">', page)
page = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="https://memoria-jewelry.ru/advent/">', page)
page = re.sub(r'<meta property="og:image" content="[^"]*">', '<meta property="og:image" content="https://memoria-jewelry.ru/img/advent/1659.webp">', page)
page = re.sub(r'<meta property="og:image:(?:width|height)"[^>]*>', '', page)
page = page.replace('</head>', '<meta name="description" content="Рождественский адвент MEMORIA. 12 украшений за 12 990 ₽, 25 сочетаний, фотографии и полный состав.">\n<link rel="canonical" href="https://memoria-jewelry.ru/advent/">\n<link rel="stylesheet" href="/advent.css?v=4">\n</head>', 1)
page = page.replace('</body>', '<script src="/advent.js?v=4"></script>\n</body>', 1)
(ROOT / "advent").mkdir(exist_ok=True)
(ROOT / "advent/index.html").write_text(page, encoding="utf-8")
