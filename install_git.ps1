$gitExe = 'git_installer.exe'
$extractDir = "$env:LOCALAPPDATA\PortableGit"
Write-Host "Downloading PortableGit..."
Invoke-WebRequest -Uri 'https://github.com/git-for-windows/git/releases/download/v2.45.2.windows.1/PortableGit-2.45.2-64-bit.7z.exe' -OutFile $gitExe
Write-Host "Extracting to $extractDir..."
Start-Process -FilePath ".\$gitExe" -ArgumentList "-y -o`"$extractDir`"" -Wait
Remove-Item $gitExe -Force
Write-Host "Git installed!"
& "$extractDir\bin\git.exe" --version
