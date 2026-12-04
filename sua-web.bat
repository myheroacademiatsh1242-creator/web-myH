@echo off
cd /d "%~dp0"
start "" "http://localhost:4200/?sua"
python tools\sua-web.py
pause
