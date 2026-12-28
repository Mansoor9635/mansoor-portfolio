"""Safe local FTP uploader for InfinityFree (mansoor.ifree.page).

Prompts locally for your FTP Username and Password (hidden input).
Credentials are NEVER saved to disk or sent anywhere except your FTP host.
"""

from ftplib import FTP, error_perm
from getpass import getpass
from pathlib import Path
import sys

DOMAIN = "mansoor.ifree.page"
DEFAULT_HOST = "ftpupload.net"
ROOT = Path(__file__).resolve().parent

FILES_TO_UPLOAD = [
    ".htaccess",
    "index.html",
    "styles/tokens.css",
    "styles/base.css",
    "styles/sections.css",
    "js/app.js",
    "js/data.js",
    "js/github.js",
    "js/shaders.js",
    "js/scene-lab.js",
    "js/scene-collage.js",
    "assets/atelier-scene.jpg",
    "assets/devops-node.jpg",
    "assets/liquid-glass.jpg",
    "assets/portfolio-web.svg",
    "assets/prism-pdf.jpg",
    "assets/prism-pdf-poster.svg",
    "assets/profile-poster.svg",
    "assets/shotsense-poster.svg",
    "assets/tubeforge.jpg",
    "assets/tubeforge-poster.svg",
    "assets/ui-craft.jpg",
    "assets/logos/haze-glass-logo.svg",
    "assets/logos/mansoor-logo.svg",
    "assets/logos/prism-pdf-logo.svg",
    "assets/logos/shotsense-logo.svg",
    "assets/logos/tubeforge-logo.svg",
]


def ensure_remote_dir(ftp: FTP, path: str) -> None:
    parts = [p for p in path.split("/") if p]
    current = ""
    for part in parts:
        current = f"{current}/{part}" if current else part
        try:
            ftp.mkd(current)
        except error_perm:
            pass  # Directory already exists


def find_target_htdocs(ftp: FTP) -> str:
    entries = []
    try:
        entries = [name.rstrip("/") for name in ftp.nlst()]
    except error_perm:
        pass

    domain_htdocs = f"{DOMAIN}/htdocs"
    if DOMAIN in entries:
        try:
            ftp.cwd(f"/{domain_htdocs}")
            return domain_htdocs
        except error_perm:
            pass

    if "htdocs" in entries:
        try:
            ftp.cwd("/htdocs")
            return "htdocs"
        except error_perm:
            pass

    # Fallback: ask user explicitly
    print("\nCould not auto-detect htdocs folder. Top-level folders:", entries)
    custom = input(f"Enter remote target folder (default '{domain_htdocs}'): ").strip()
    return (custom or domain_htdocs).strip("/")


def main() -> int:
    print("=" * 62)
    print(f"  InfinityFree Portfolio Uploader -> {DOMAIN}")
    print("=" * 62)
    print("Find these in InfinityFree Client Area -> FTP Details.\n")

    missing = [rel for rel in FILES_TO_UPLOAD if not (ROOT / rel).exists()]
    if missing:
        print("ERROR: Missing local files:", missing)
        return 1

    host = input(f"FTP Hostname [{DEFAULT_HOST}]: ").strip() or DEFAULT_HOST
    username = input("FTP Username (e.g. if0_xxxxxxxx): ").strip()
    if not username:
        print("ERROR: FTP Username is required.")
        return 1
    password = getpass("FTP Password (hidden): ")
    if not password:
        print("ERROR: FTP Password is required.")
        return 1

    print(f"\nConnecting to {host}:21 ...")
    ftp = FTP()
    try:
        ftp.connect(host, 21, timeout=25)
        ftp.login(username, password)
        ftp.set_pasv(True)
    except Exception as exc:
        print(f"ERROR: Could not connect/login: {exc}")
        return 1

    target = find_target_htdocs(ftp)
    print(f"Target remote directory: /{target}\n")

    # Ensure subdirectories exist
    dirs = sorted({str(Path(rel).parent).replace("\\", "/") for rel in FILES_TO_UPLOAD if Path(rel).parent != Path(".")})
    ftp.cwd("/")
    ensure_remote_dir(ftp, target)
    for d in dirs:
        ensure_remote_dir(ftp, f"{target}/{d}")

    # Upload every file cleanly in binary mode
    uploaded = 0
    total = len(FILES_TO_UPLOAD)
    for rel in FILES_TO_UPLOAD:
        local_path = ROOT / rel
        remote_path = f"/{target}/{rel}"
        size_kb = local_path.stat().st_size / 1024
        with local_path.open("rb") as fh:
            ftp.storbinary(f"STOR {remote_path}", fh)
        uploaded += 1
        print(f"  [{uploaded:2d}/{total}] OK  {rel:36s} ({size_kb:6.1f} KB)")

    ftp.quit()
    print("\n" + "=" * 62)
    print(f"  DONE! Uploaded {uploaded} files to /{target}")
    print(f"  Open: http://{DOMAIN}  (or https://{DOMAIN} after SSL)")
    print("=" * 62)
    return 0


if __name__ == "__main__":
    sys.exit(main())
