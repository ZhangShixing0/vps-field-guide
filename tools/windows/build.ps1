$ErrorActionPreference='Stop'
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if(!(Test-Path $compiler)){$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe'}
$out=Join-Path $PSScriptRoot 'out'
New-Item -ItemType Directory -Force $out | Out-Null
$exe=Join-Path $out 'FieldProbe.exe'
& $compiler /nologo /codepage:65001 /target:winexe /optimize /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.Web.Extensions.dll "/out:$exe" (Join-Path $PSScriptRoot 'FieldProbe.cs') (Join-Path $PSScriptRoot 'Week.cs')
if($LASTEXITCODE){throw 'Windows build failed'}
& $compiler /nologo /codepage:65001 "/r:$exe" "/out:$out\Verify.exe" (Join-Path $PSScriptRoot 'Verify.cs')
if($LASTEXITCODE){throw 'Test build failed'}
& "$out\Verify.exe"
if($LASTEXITCODE){throw 'Windows test failed'}
