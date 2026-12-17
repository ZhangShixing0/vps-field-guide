"""Package only explicitly public inputs. Never include user measurements."""
from pathlib import Path
import re
import posixpath
import os
import subprocess
import sys
from zipfile import ZipFile, ZIP_DEFLATED

sys.path.insert(0, str(Path("tools").resolve()))
from monitor_build import FILES, pack

out = Path("site/.vitepress/dist")
for image in ("monitor.png", "monitor.en.png"):
    (out / image).write_bytes((Path("docs/figures") / image).read_bytes())
skill = Path("skills/deploy-personal-vps")
toolkit_docs = tuple(
    name + suffix + ".md"
    for name in ("measure", "report", "week", "ip-check", "komari")
    for suffix in ("", ".en")
)


def toolkit_link(match):
    """Keep local chapters offline and resolve other Markdown links in the repository."""
    path, anchor = match.groups()
    if path in toolkit_docs:
        return match.group()
    target = posixpath.normpath("docs/" + path)
    return "](https://github.com/ZhangShixing0/vps-field-guide/blob/main/" + target + (anchor or "") + ")"


# An attachment for assistants that cannot fetch URLs. Only include these public sources.
chapters = (
    "buy", "unbox", "plan", "measure", "week", "ip-check", "komari", "field", "beginner-walkthrough", "first-vps",
    "assistant", "cases", "faq", "hysteria-timeout", "global-ip-leak", "failover-test", "acceptance", "report",
)
for lang, suffix in (("zh", ""), ("en", ".en")):
    sources = [
        Path("AI-START-HERE.md"), skill / "SKILL.md", Path("tools/monitor/README.md"), Path("knowledge") / ("README" + suffix + ".md"),
        *(Path("docs") / (chapter + suffix + ".md") for chapter in chapters),
        Path("templates") / ("acceptance" + suffix + ".md"),
    ]
    text = ["VPS Field Guide", "https://github.com/ZhangShixing0/vps-field-guide"]
    for source in sources:
        text.extend(["", "=== " + source.as_posix() + " ===", source.read_text(encoding="utf-8").strip()])
    (out / f"field-guide.{lang}.txt").write_text("\n".join(text) + "\n", encoding="utf-8")

with ZipFile(out/"field-tools.zip","w",ZIP_DEFLATED) as kit, ZipFile(out/"deploy-personal-vps.zip","w",ZIP_DEFLATED) as bundle:
    kit.write(Path("tools/windows/report.html"),"report-template.txt")
    bundle.write(Path("tools/windows/report.html"),skill.name+"/scripts/report-template.txt")
    for name in ("field_probe.py","check_exit.py","server_check.py","week_watch.py","ip_evidence.py"):
        kit.write(Path("tools")/name,name)
        bundle.write(Path("tools")/name,skill.name+"/scripts/"+name)
    for name in ("SKILL.md","agents/openai.yaml"):
        bundle.write(skill/name,skill.name+"/"+name)
    guide_images = [Path("docs/figures") / name for name in ("report.png", "report.en.png", "monitor.png", "monitor.en.png")]
    for image in guide_images:
        kit.write(image, image.relative_to("docs"))
    for relative in FILES:
        if relative != "check_exit.py":
            bundle.write(Path("tools")/relative, skill.name+"/scripts/"+relative)
    references = [
        Path("tools/monitor/README.md"),
        Path("knowledge/README.md"), Path("knowledge/README.en.md"),
        *Path("docs").glob("*.md"),
        *Path("docs/figures").glob("*.svg"),
        *Path("docs/badges").glob("*.svg"),
        *guide_images,
        *sorted(p for p in Path("docs/figures/guide").iterdir() if p.suffix in (".png", ".svg", ".gif")),
        *[Path("site/public") / name for name in ("windows-guide.png", "windows-guide.en.png", "windows-week.png", "windows-week.en.png")],
        *Path("templates").glob("*.md"),
        Path("README.md"), Path("README.en.md"), Path("AI-START-HERE.md"), Path("package.json"),
    ]
    for path in references:
        destination = skill.name + "/references/" + path.as_posix()
        if path.name == "AI-START-HERE.md":
            entry = path.read_text(encoding="utf-8").replace("skills/deploy-personal-vps/SKILL.md", "../SKILL.md")
            bundle.writestr(destination, entry)
        elif path.name in ("README.md", "README.en.md"):
            readme = path.read_text(encoding="utf-8").replace("](tools/check_exit.py)", "](../scripts/check_exit.py)")
            bundle.writestr(destination, readme)
        else:
            bundle.write(path, destination)
    for name in toolkit_docs:
        doc = (Path("docs") / name).read_text(encoding="utf-8")
        kit.writestr(name, re.sub(r"\]\(([^():\s]+\.md)(#[^)]*)?\)", toolkit_link, doc))
for name in ("field-tools.zip","deploy-personal-vps.zip"):
    with ZipFile(out/name) as z:
        if z.testzip(): raise ValueError(name)

pack(out)
if os.environ.get("VFG_MONITOR_EXE"):
    pack(out, Path(os.environ["VFG_MONITOR_EXE"]))
win=Path("tools/windows")
if os.name=="nt":
    subprocess.run(["powershell.exe","-NoProfile","-File",str(win/"build.ps1")],check=True)
if (win/"out/FieldProbe.exe").exists():
    with ZipFile(out/"field-windows.zip","w",ZIP_DEFLATED) as z:
        z.write(win/"out/FieldProbe.exe","FieldProbe.exe")
        z.writestr("Start here - 使用说明.txt", (win/"README.md").read_text(encoding="utf8").replace("\n","\r\n").encode("utf-8-sig"))
        for name in ("FieldProbe.cs","Week.cs","WeekWindow.cs","FieldWindow.cs","LocalReport.cs","report.html","Verify.cs","build.ps1","README.md"):
            z.write(win/name,"source/"+name)
