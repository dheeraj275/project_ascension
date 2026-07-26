@echo off
start "Server" cmd /k "cd D:\project-ascension\server && npm run dev"
start "Client" cmd /k "cd D:\project-ascension\client && npm run dev"