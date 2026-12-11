"""Keep primary navigation and mobile drawer consistent across all HTML pages."""

from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent

NAV_ITEMS = [
    ("index.html", "Home", "🏠 Home"),
    ("start-here.html", "Start Here", "🧭 Start Here"),
    ("transport.html", "Transport", "🚌 Getting Around"),
    ("housing.html", "Housing", "🏡 Housing & Flatting"),
    ("food.html", "Food & Halal", "🥘 Food & Halal"),
    ("faith.html", "Faith & Churches", "⛪ Faith & Churches"),
    ("kiwi-maori.html", "Māori & Kiwi", "🌿 Te Ao Māori & Kiwi Life"),
]

MORE_ITEMS = [
    ("student-hacks.html", "🎓 Universities & Hacks"),
    ("volunteer.html", "🤝 Volunteer & Give Back"),
    ("markets.html", "🧺 Markets & Events"),
    ("explore.html", "🚠 Explore Wellington"),
    ("outdoors.html", "🥾 Run, Walk & Play"),
    ("contribute.html", "🤝 Suggest / Report / About"),
]


def build_header_nav(current_page: str) -> str:
    links = []
    for href, label, _ in NAV_ITEMS:
        curr = ' aria-current="page"' if href == current_page else ""
        links.append(f'          <li><a href="{href}"{curr}>{label}</a></li>')

    more_links = []
    for href, label in MORE_ITEMS:
        curr = ' aria-current="page"' if href == current_page else ""
        more_links.append(f'              <a href="{href}"{curr}>{label}</a>')

    return (
        '      <nav aria-label="Primary navigation">\n'
        '        <ul class="nav-links">\n'
        + "\n".join(links)
        + '\n          <li class="nav-dropdown">\n'
        '            <button type="button" class="nav-dropdown__btn" aria-expanded="false">More ▾</button>\n'
        '            <div class="nav-dropdown__menu">\n'
        + "\n".join(more_links)
        + "\n            </div>\n          </li>\n"
        "        </ul>\n      </nav>"
    )


def build_mobile_nav(current_page: str) -> str:
    all_items = [(h, m) for h, _, m in NAV_ITEMS] + MORE_ITEMS + [("map.html", "📍 Interactive Map")]
    lines = []
    for href, label in all_items:
        curr = ' aria-current="page"' if href == current_page else ""
        lines.append(f'        <a href="{href}"{curr}>{label}</a>')
    return '      <nav class="mobile-drawer__nav" aria-label="Mobile navigation">\n' + "\n".join(lines) + "\n      </nav>"


def main() -> None:
    for hp in sorted(ROOT.glob("*.html")):
        txt = hp.read_text(encoding="utf-8")
        new_nav = build_header_nav(hp.name)
        new_mob = build_mobile_nav(hp.name)
        txt, n1 = re.subn(r'      <nav aria-label="Primary navigation">.*?</nav>', new_nav, txt, count=1, flags=re.S)
        txt, n2 = re.subn(r'      <nav class="mobile-drawer__nav"[^>]*>.*?</nav>', new_mob, txt, count=1, flags=re.S)
        if n1 == 1 and n2 == 1:
            hp.write_text(txt, encoding="utf-8")
            print(f"SYNCED {hp.name}")
        else:
            print(f"SKIP   {hp.name} (n1={n1}, n2={n2})")


if __name__ == "__main__":
    main()
