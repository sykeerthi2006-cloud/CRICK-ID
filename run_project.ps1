$root = $PSScriptRoot
if (!(Test-Path "$root\.venv")) { py -3.11 -m venv "$root\.venv" }
& "$root\.venv\Scripts\python.exe" -m pip install -r "$root\backend\requirements.txt"
if ($LASTEXITCODE) { throw "Python install failed" }
Push-Location "$root\frontend"; npm install; Pop-Location
Start-Process powershell -ArgumentList "-NoExit","-Command","cd '$root\backend'; & '$root\.venv\Scripts\python.exe' -m uvicorn main:app --port 8000"
Start-Process powershell -ArgumentList "-NoExit","-Command","cd '$root\frontend'; npm run dev"
Write-Host "Open http://localhost:5173"
