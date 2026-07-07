#!/bin/bash
# Skrypt startowy dla Linuxa/macOS - uruchamia lokalny serwer i otwiera przegladarke
cd "$(dirname "$0")"

if ! command -v node &> /dev/null; then
    echo "Nie znaleziono Node.js. Zainstaluj go z https://nodejs.org/ i sprobuj ponownie."
    exit 1
fi

node server.js &
SERVER_PID=$!

sleep 1

if command -v xdg-open &> /dev/null; then
    xdg-open "http://localhost:8080"
elif command -v open &> /dev/null; then
    open "http://localhost:8080"
else
    echo "Otworz recznie w przegladarce: http://localhost:8080"
fi

wait $SERVER_PID
