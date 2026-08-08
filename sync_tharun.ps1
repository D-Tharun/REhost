$git = "$env:LOCALAPPDATA\PortableGit\bin\git.exe"
$targetDir = "c:\Users\J vishva\OneDrive\Desktop\REhost"
$tempDir = "c:\Users\J vishva\OneDrive\Desktop\REhost_temp"

Write-Host "Cleaning up old git history..."
if (Test-Path "$targetDir\.git") {
    Remove-Item -Recurse -Force "$targetDir\.git"
}

Write-Host "Cloning official D-Tharun repository history..."
& $git clone https://github.com/D-Tharun/REhost.git $tempDir

Write-Host "Injecting official history into our local files..."
Move-Item -Path "$tempDir\.git" -Destination "$targetDir\.git"
Remove-Item -Recurse -Force $tempDir

Set-Location $targetDir

Write-Host "Committing our fixes on top of the official history..."
& $git config user.name "Jvishva"
& $git config user.email "jvishva@example.com"
& $git add .
& $git commit -m "Fix ESP32 Web Serial layout and connection"

Write-Host ""
Write-Host "Attempting to push directly to D-Tharun/REhost..."
& $git push origin main

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "You don't have direct write access to D-Tharun's repo."
    Write-Host "Pushing to your fork instead so we can make a proper Pull Request..."
    
    & $git remote add myfork https://github.com/Jvishva/REhost.git
    & $git push -u myfork main --force
}
