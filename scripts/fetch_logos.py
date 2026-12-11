"""Fetch verified official brand logos and high-res brand icons for Settle Wellington."""

from pathlib import Path
import re
import ssl
import urllib.request
import urllib.parse

OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "logos"
OUT_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": "SettleWellingtonGuide/1.0 (https://wellington-newcomers.local; volunteer newcomer resource)"
}

# Verified Wikimedia Commons Special:FilePath SVG/PNG assets + direct brand assets
WIKIMEDIA_TARGETS = {
    "snapper-card.svg": "https://commons.wikimedia.org/wiki/Special:FilePath/Snapper_card.svg",
    "anz.svg": "https://commons.wikimedia.org/wiki/Special:FilePath/ANZ_Logo.svg",
    "bnz.svg": "https://commons.wikimedia.org/wiki/Special:FilePath/Bank_of_New_Zealand_logo.svg",
    "kiwibank.svg": "https://commons.wikimedia.org/wiki/Special:FilePath/Kiwibank_Logo.svg",
    "westpac.svg": "https://commons.wikimedia.org/wiki/Special:FilePath/Westpac_logo.svg",
    "paknsave.svg": "https://commons.wikimedia.org/wiki/Special:FilePath/Pak%27nSave_Logo_10.2024.svg",
    "vuw.svg": "https://commons.wikimedia.org/wiki/Special:FilePath/Victoria_University_of_Wellington_coat_of_arms_(shield_only).svg",
    "indeed.svg": "https://commons.wikimedia.org/wiki/Special:FilePath/Indeed_logo.svg",
    "linkedin.svg": "https://commons.wikimedia.org/wiki/Special:FilePath/LinkedIn_2021.svg",
    "woolworths.svg": "https://commons.wikimedia.org/wiki/Special:FilePath/Woolworths_Limited_Logo.svg",
}

# High-res official site icons / brand marks via official domains (128px fallback or site icon)
OFFICIAL_SITE_DOMAINS = {
    "snapper": "www.snapper.co.nz",
    "metlink": "www.metlink.org.nz",
    "ird": "www.ird.govt.nz",
    "immigration": "www.immigration.govt.nz",
    "asb": "www.asb.co.nz",
    "newworld": "www.newworld.co.nz",
    "trademe": "www.trademe.co.nz",
    "seek": "www.seek.co.nz",
    "sjs": "www.sjs.co.nz",
    "tepapa": "www.tepapa.govt.nz",
    "wcc": "wellington.govt.nz",
    "zealandia": "www.visitzealandia.com",
    "cablecar": "www.wellingtoncablecar.co.nz",
    "weta": "www.wetanz.com",
    "parkrun": "www.parkrun.co.nz",
    "healthpoint": "www.healthpoint.co.nz",
    "tenancy": "www.tenancy.govt.nz",
    "vuw": "www.wgtn.ac.nz",
    "woolworths": "www.woolworths.co.nz",
    "freshchoice": "www.freshchoice.co.nz",
    "sidekicker": "sidekicker.com",
    "govt": "www.govt.nz",
    "wellingtonnz": "www.wellingtonnz.com",
}


def download_url(url: str, dest: Path) -> bool:
    ctx = ssl.create_default_context()
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=15, context=ctx) as resp:
            content = resp.read()
            if len(content) < 100:
                return False
            # Reject HTML error pages masquerading as SVG/PNG
            head = content[:200].lstrip().lower()
            if dest.suffix == ".svg" and (b"<!doctype html" in head or b"<html" in head):
                return False
            dest.write_bytes(content)
            return True
    except Exception as exc:
        print(f"SKIP {dest.name}: {exc}")
        return False


def main() -> None:
    ok = 0
    for filename, url in WIKIMEDIA_TARGETS.items():
        dest = OUT_DIR / filename
        if download_url(url, dest):
            print(f"OK   {filename} ({dest.stat().st_size} bytes)")
            ok += 1

    # Fetch 128px official domain icons for crisp uniform brand badges
    for slug, domain in OFFICIAL_SITE_DOMAINS.items():
        dest = OUT_DIR / f"{slug}-icon.png"
        url = f"https://www.google.com/s2/favicons?domain={urllib.parse.quote(domain)}&sz=128"
        if download_url(url, dest):
            print(f"ICON {dest.name} ({dest.stat().st_size} bytes)")
            ok += 1

    print(f"Total downloaded: {ok}")


if __name__ == "__main__":
    main()
