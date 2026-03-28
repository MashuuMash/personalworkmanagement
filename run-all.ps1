param (
    [Parameter(Mandatory=$false)]
    [string]$root = (Split-Path -Parent $MyInvocation.MyCommand.Path)
)

$services = @(
    @{ Path = "$root\final_backend"; Command = ".\mvnw.cmd spring-boot:run" },
    @{ Path = "$root\final_dp";      Command = "npm run dev" }
)

foreach ($svc in $services) {
    $path = $svc.Path
    $cmd  = $svc.Command
    Start-Process powershell -ArgumentList "-NoExit", "Set-Location `"$path`"; $cmd"
}

