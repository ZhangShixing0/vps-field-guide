# Build Field Monitor

The source version and offline example use only Python and the bundled browser assets. The app is independent of FieldProbe. Run the following from the project root.

```sh
python tools/monitor_build.py tools/monitor/out
python -m unittest discover -s tests -p "test_monitor*.py"
node tests/monitor.cjs
```

The browser test needs Playwright and Chrome. OpenSSL CLI is optional for the local TLS fixture. Windows builds use Python 3.9+ with PyInstaller 6 in a separate build environment.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install "pyinstaller>=6.14,<7"
.\tools\monitor\build.ps1 -Python .\.venv\Scripts\python.exe -Out tools\monitor\out
$env:VFG_MONITOR_EXE = (Resolve-Path tools\monitor\out\FieldMonitor.exe).Path
node tests/monitor.cjs $env:VFG_MONITOR_EXE
npm run build
node tests/browser.cjs
```

Set `VFG_MONITOR_EXE` only to the just-built local application. The site builder uses an explicit list for both archives. Without the variable, the standalone preview and source download remain available. No build or test needs access to a VPS or to an existing monitoring directory.
