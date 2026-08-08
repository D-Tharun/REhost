$git = "$env:LOCALAPPDATA\PortableGit\bin\git.exe"

& $git branch -m main
& $git config user.name "Jvishva"
& $git config user.email "jvishva@example.com"
& $git add .
& $git commit -m "Fix ESP32 Web Serial layout and connection"

# If origin exists, remove it first, then add the new one
& $git remote remove origin 2>$null
& $git remote add origin https://github.com/Jvishva/REhost.git

Write-Host "Pushing to GitHub... (A browser window or login popup may appear to authenticate you)"
& $git push -u origin main --force
