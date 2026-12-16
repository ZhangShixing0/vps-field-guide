"""Build a portable, network-disabled example from the same UI as the local app."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

TOOLS = Path(__file__).resolve().parent
UI = TOOLS/"monitor"
FILES = ("field_monitor.py", "monitor_agent.py", "check_exit.py",
         "monitor/index.html", "monitor/panel.css", "monitor/panel.js")


def preview():
    html = (UI/"index.html").read_text(encoding="utf8").replace('data-preview="false"', 'data-preview="true"')
    policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'"
    html = html.replace("<head>", '<head>\n<meta http-equiv="Content-Security-Policy" content="'+policy+'">')
    html = html.replace('<link rel="stylesheet" href="panel.css">',
                        '<style>'+(UI/"panel.css").read_text(encoding="utf8")+'</style>')
    return html.replace('<script src="panel.js"></script>',
                        '<script>'+(UI/"panel.js").read_text(encoding="utf8")+'</script>')


def pack(dest, exe=None):
    dest.mkdir(parents=True, exist_ok=True)
    demo = preview().encode()
    (dest/"monitor-preview.html").write_bytes(demo)
    name = "field-monitor-windows.zip" if exe else "field-monitor.zip"
    with ZipFile(dest/name,"w",ZIP_DEFLATED) as z:
        z.writestr("preview.html", demo)
        if exe:
            z.write(exe,"FieldMonitor.exe")
        for item in FILES:
            z.write(TOOLS/item, "source/"+item if exe else item)
        z.write(UI/"README.md","README.md")
    with ZipFile(dest/name) as z:
        if z.testzip():
            raise RuntimeError("Corrupted monitor archive")
    return dest/name


if __name__ == "__main__":
    import argparse
    cli = argparse.ArgumentParser()
    cli.add_argument("out", type=Path)
    cli.add_argument("--exe", type=Path)
    args=cli.parse_args()
    print(pack(args.out,args.exe))
