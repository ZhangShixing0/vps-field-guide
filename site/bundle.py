"""Package only explicitly public inputs. Never include user measurements."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

out = Path("site/.vitepress/dist")
skill = Path("skills/deploy-personal-vps")

# An attachment for assistants that cannot fetch URLs. Only include these public sources.
chapters = (
    "buy", "unbox", "plan", "measure", "field", "beginner-walkthrough", "first-vps",
    "assistant", "cases", "faq", "hysteria-timeout", "global-ip-leak", "failover-test", "acceptance", "report",
)
for lang, suffix in (("zh", ""), ("en", ".en")):
    sources = [
        Path("AI-START-HERE.md"), skill / "SKILL.md", Path("knowledge") / ("README" + suffix + ".md"),
        *(Path("docs") / (chapter + suffix + ".md") for chapter in chapters),
        Path("templates") / ("acceptance" + suffix + ".md"),
    ]
    text = ["VPS Field Guide", "https://github.com/ZhangShixing0/vps-field-guide"]
    for source in sources:
        text.extend(["", "=== " + source.as_posix() + " ===", source.read_text(encoding="utf-8").strip()])
    (out / f"field-guide.{lang}.txt").write_text("\n".join(text) + "\n", encoding="utf-8")

with ZipFile(out/"field-tools.zip","w",ZIP_DEFLATED) as kit, ZipFile(out/"deploy-personal-vps.zip","w",ZIP_DEFLATED) as bundle:
    for name in ("field_probe.py","check_exit.py","server_check.py"):
        kit.write(Path("tools")/name,name)
        bundle.write(Path("tools")/name,skill.name+"/scripts/"+name)
    for name in ("SKILL.md","agents/openai.yaml"):
        bundle.write(skill/name,skill.name+"/"+name)
    references = [
        Path("knowledge/README.md"), Path("knowledge/README.en.md"),
        *Path("docs").glob("*.md"),
        *Path("docs/figures").glob("*.svg"),
        *Path("docs/badges").glob("*.svg"),
        Path("docs/figures/report.png"),
        Path("docs/figures/report.en.png"),
        Path("docs/figures/troubleshoot.png"), Path("docs/figures/troubleshoot.en.png"),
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
    for name in ("measure.md","measure.en.md","report.md","report.en.md"):
        kit.write(Path("docs")/name,name)
for name in ("field-tools.zip","deploy-personal-vps.zip"):
    with ZipFile(out/name) as z:
        if z.testzip(): raise ValueError(name)

import os, subprocess
win=Path("tools/windows")
if os.name=="nt":
    subprocess.run(["powershell.exe","-NoProfile","-File",str(win/"build.ps1")],check=True)
if (win/"out/FieldProbe.exe").exists():
    with ZipFile(out/"field-windows.zip","w",ZIP_DEFLATED) as z:
        z.write(win/"out/FieldProbe.exe","FieldProbe.exe")
        for name in ("FieldProbe.cs","Verify.cs","build.ps1","README.md"):
            z.write(win/name,name)
