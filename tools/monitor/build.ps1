# Run with a Python 3 environment that has PyInstaller 6 installed.
param(
    [Parameter(Mandatory=$true)][string]$Out,
    [string]$Python = 'python'
)
$ErrorActionPreference='Stop'
$tools = Split-Path -Parent $PSScriptRoot
$dist = [IO.Path]::GetFullPath($Out)
$build = Join-Path $dist 'build'
$argsList = @('-m','PyInstaller','--onefile','--console','--noupx','--name','FieldMonitor',
              '--distpath',$dist,'--workpath',$build,'--specpath',$build)
foreach ($file in @('panel.js','panel.css','index.html')) {
    $argsList += @('--add-data', ((Join-Path $PSScriptRoot $file) + ';monitor'))
}
$argsList += @('--add-data', ((Join-Path $tools 'monitor_agent.py') + ';.'), (Join-Path $tools 'field_monitor.py'))
& $Python @argsList
if ($LASTEXITCODE) { throw 'Field Monitor build failed' }
& $Python (Join-Path $tools 'monitor_build.py') $dist --exe (Join-Path $dist 'FieldMonitor.exe')
if ($LASTEXITCODE) { throw 'Packaging failed' }
