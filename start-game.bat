@echo off
title Code Kingdom
cd /d "%~dp0"
where py >nul 2>nul && (set "PY=py") || (set "PY=python")
echo.
echo   CODE KINGDOM is starting at http://localhost:8000
echo   Keep this window open while you play. Close it to stop the game.
echo.
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8000"
%PY% -m http.server 8000
echo.
echo   The game server stopped or could not start.
echo   If Python is missing, install Python 3 from the Microsoft Store or python.org, then double-click start-game.bat again.
echo   If port 8000 is busy, close the other Code Kingdom window first.
pause
