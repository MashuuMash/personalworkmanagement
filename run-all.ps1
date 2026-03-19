# Run both backend and frontend concurrently in separate windows
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Start-Process powershell -ArgumentList "-NoExit", "cd `"$root\final_backend`"; .\\mvnw.cmd spring-boot:run" 
Start-Process powershell -ArgumentList "-NoExit", "cd `"$root\final_dp`"; npm run dev"
