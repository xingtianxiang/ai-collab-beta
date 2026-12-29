$ErrorActionPreference='Stop'
[Console]::InputEncoding=New-Object System.Text.UTF8Encoding($false)
Add-Type -AssemblyName System.Windows.Forms
$msg=[Console]::In.ReadToEnd()
if(!$msg -or $msg.Length -gt 9000){exit 1}
[Windows.Forms.Application]::EnableVisualStyles()
$form=New-Object Windows.Forms.Form
$form.Text='ai-collab'
$form.StartPosition='CenterScreen'
$form.Size=New-Object Drawing.Size(680,500)
$form.TopMost=$true
$box=New-Object Windows.Forms.TextBox
$box.ReadOnly=$true
$box.Multiline=$true
$box.ScrollBars='Vertical'
$box.WordWrap=$true
$box.Dock='Fill'
$box.Font=New-Object Drawing.Font('Microsoft YaHei UI',11)
$box.Text=$msg -replace "\r?\n", [Environment]::NewLine
$box.SelectionStart=0
$box.SelectionLength=0
$ok=New-Object Windows.Forms.Button
$ok.Text='Confirm'
$ok.DialogResult='OK'
$ok.Dock='Bottom'
$ok.Height=42
$cancel=New-Object Windows.Forms.Button
$cancel.Text='Cancel'
$cancel.DialogResult='Cancel'
$cancel.Dock='Bottom'
$cancel.Height=42
$form.Controls.AddRange(@($box,$ok,$cancel))
$form.CancelButton=$cancel
$form.AcceptButton=$cancel
$form.ActiveControl=$cancel
if($form.ShowDialog() -eq 'OK'){exit 0}
exit 1
