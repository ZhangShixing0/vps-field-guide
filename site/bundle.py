"""Package only explicitly public inputs. Never include user measurements."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

out = Path("site/.vitepress/dist")
skill = Path("skills/deploy-personal-vps")
with ZipFile(out/"field-tools.zip","w",ZIP_DEFLATED) as kit, ZipFile(out/"deploy-personal-vps.zip","w",ZIP_DEFLATED) as bundle:
    for name in ("field_probe.py","check_exit.py","server_check.py"):
        kit.write(Path("tools")/name,name)
        bundle.write(Path("tools")/name,skill.name+"/scripts/"+name)
    for name in ("SKILL.md","agents/openai.yaml"):
        bundle.write(skill/name,skill.name+"/"+name)
    for path in [*Path("docs").glob("*.md"),*Path("docs/figures").glob("*.svg"),*Path("templates").glob("*.md"),Path("README.md"),Path("README.en.md")]:
        bundle.write(path,skill.name+"/references/"+path.as_posix())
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
