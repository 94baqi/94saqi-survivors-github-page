#!/usr/bin/env python3
"""在遊戲 repo 根目錄執行：python3 ip-party/apply.py
安裝「加入 IP」：複製新檔、套用補丁、把新檔加入離線快取清單、重新產生快取並檢查。
不會修改任何南門檔案。可重複執行。"""
import re
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = Path.cwd()
FRONT = ROOT / "ro-survivors-frontend-2026-12-02"
NEW = "standalone-ip-party.js"


# 遊戲主程式（壓縮檔）的兩處修改：訪客大廳連到房主、並在連線時允許訪客聊天。
BUNDLE_PATCHES = [
    ('connect(){if(this.closed||!Zc())return;this.on.status("connecting"),this.url=Ac(this.lobbyId);',
     'connect(){if(this.closed||!(Zc()||globalThis.__roPlazaUrl?.()))return;this.on.status("connecting"),this.url=globalThis.__roPlazaUrl?.(this.lobbyId)||Ac(this.lobbyId);'),
    ('send({t:"chatLang",ch:o,on:i})}}),this.friends=new XG(',
     'send({t:"chatLang",ch:o,on:i})}},globalThis.__roPlazaUrl?.()?{guest:!0,links:!1,maxLength:160}:{}),this.friends=new XG('),
]


def patch_bundle():
    bundles = sorted((FRONT / "build").glob("main-*.js"))
    if len(bundles) != 1:
        sys.exit(f"build/ 裡應該剛好有一個 main-*.js，實際有 {len(bundles)} 個。")
    path = bundles[0]
    text = path.read_text(encoding="utf-8")
    changed = False
    for old, new in BUNDLE_PATCHES:
        if new in text:
            continue
        if text.count(old) != 1:
            sys.exit(f"{path.name} 裡找不到預期的程式片段（遊戲主程式與我看過的版本不同），沒有修改。請把這個檔案傳給我調整。")
        text = text.replace(old, new)
        changed = True
    if changed:
        path.write_text(text, encoding="utf-8")
        print(f"已修改 {path.name}（訪客大廳連線）")
    else:
        print(f"{path.name} 已修改過，略過。")


def run(cmd, **kw):
    return subprocess.run(cmd, cwd=ROOT, text=True, capture_output=True, **kw)


def main():
    if not (FRONT / "index.html").is_file():
        sys.exit("請在遊戲 repo 的根目錄執行（要看得到 ro-survivors-frontend-2026-12-02 資料夾）。")

    shutil.copy2(HERE / "files" / NEW, FRONT / NEW)
    print(f"已放入 {NEW}")

    if "sp-ip-form" in (FRONT / "index.html").read_text(encoding="utf-8"):
        print("補丁已套用過，略過。")
    else:
        patch = HERE / "patches" / "ip-party.patch"
        check = run(["git", "apply", "--check", str(patch)])
        if check.returncode:
            sys.exit("補丁無法套用，通常是 index.html、standalone-splash.css 或 standalone-party-invite.js 與我看過的版本不同。\n"
                     "沒有修改任何檔案。請把這三個檔案傳給我調整。\n" + check.stderr)
        done = run(["git", "apply", str(patch)])
        if done.returncode:
            sys.exit("套用補丁失敗：\n" + done.stderr)
        print("已套用補丁（index.html、standalone-splash.css、standalone-party-invite.js）")

    patch_bundle()

    script = ROOT / "scripts" / "update-precache.py"
    if not script.is_file():
        print("找不到 scripts/update-precache.py，請自行把 'standalone-ip-party.js' 加入離線快取清單。")
        return
    text = script.read_text(encoding="utf-8")
    if f"'{NEW}'" in text or f'"{NEW}"' in text:
        print("快取清單已有此檔。")
    else:
        for anchor in (r"^(\s*)(['\"])standalone-party-invite\.js\2,\s*$", r"^(\s*)for name in \(\s*$"):
            match = re.search(anchor, text, re.M)
            if match:
                indent = match.group(1) + ("    " if "for name" in anchor else "")
                text = text[:match.end()] + f"\n{indent}'{NEW}'," + text[match.end():]
                script.write_text(text, encoding="utf-8")
                print("已把新檔加入 scripts/update-precache.py")
                break
        else:
            sys.exit("無法自動修改 scripts/update-precache.py，請手動在清單中加入 'standalone-ip-party.js'，再執行 python3 scripts/update-precache.py")

    out = run([sys.executable, str(script)])
    print(out.stdout.strip() or out.stderr.strip())
    if out.returncode:
        sys.exit("重新產生快取失敗。")
    check = ROOT / "scripts" / "check-deployment.py"
    if check.is_file():
        out = run([sys.executable, str(check)])
        print(out.stdout.strip() or out.stderr.strip())
        if out.returncode:
            sys.exit("部署檢查未通過，請把上面的訊息貼給我。")
    print("完成。")


if __name__ == "__main__":
    main()
