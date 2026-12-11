"""Fetch real Wellington & Aotearoa Wikimedia Commons photographs locally into assets/images/."""

from pathlib import Path
import ssl
import urllib.request

OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "images"
OUT_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": "SettleWellingtonGuide/1.0 (https://wellington-newcomers.local; volunteer newcomer resource)"
}

PHOTOS = {
    "wellington-harbour-real.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Wellington_Harbour_19.jpg?width=1200",
    "wellington-cablecar-real.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Wellington_Cable_Car_at_Lambton.jpg?width=1200",
    "wellington-church-real.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/St_Mary_of_the_Angels,_Wellington,_New_Zealand.jpg?width=1200",
    "wellington-oriental-bay.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Oriental_Bay_-_Wellington.JPG?width=1200",
    "wellington-botanic-garden.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Wellington_Botanical_Garden_10.jpg?width=1200",
    "maori-wharewaka-real.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Whare_Waka,_Wellington,_New_Zealand,_Feb._2011_-_Flickr_-_PhillipC_(1).jpg?width=1200",
    "te-papa-real.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Te_Papa_(National_Museum),_Wellington.jpg?width=1200",
    "kiwi-bird-real.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Apteryx_mantelli.jpg?width=1000",
    "flat-white-real.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Flat_white_with_an_example_of_a_%22Tulip.%22.jpg?width=1000",
    "silver-fern.svg": "https://commons.wikimedia.org/wiki/Special:FilePath/Silver_fern.svg",
}


def download(url: str, dest: Path) -> bool:
    if dest.exists() and dest.stat().st_size > 1000:
        return True
    ctx = ssl.create_default_context()
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=20, context=ctx) as resp:
            data = resp.read()
            if len(data) < 500:
                return False
            dest.write_bytes(data)
            return True
    except Exception as exc:
        print(f"SKIP {dest.name}: {exc}")
        return False


def main() -> None:
    for name, url in PHOTOS.items():
        dest = OUT_DIR / name
        if download(url, dest):
            print(f"OK {name} ({dest.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
