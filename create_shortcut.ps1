$TargetFile = "$PSScriptRoot\start.bat"
$ShortcutFile = "$Home\Desktop\启动抽奖程序.lnk"
$WScriptShell = New-Object -ComObject WScript.Shell
$Shortcut = $WScriptShell.CreateShortcut($ShortcutFile)
$Shortcut.TargetPath = $TargetFile
$Shortcut.WorkingDirectory = $PSScriptRoot
$Shortcut.IconLocation = "shell32.dll,43" # Favorites icon, looks festive enough
$Shortcut.Description = "点击启动年会抽奖程序"
$Shortcut.Save()
Write-Host "Shortcut created successfully at $ShortcutFile"
