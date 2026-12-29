$ErrorActionPreference='Stop'
[Console]::InputEncoding=New-Object System.Text.UTF8Encoding($false)
Add-Type -AssemblyName System.Windows.Forms
$msg=[Console]::In.ReadToEnd()
if(!$msg -or $msg.Length -gt 9000){exit 1}
[Windows.Forms.Application]::EnableVisualStyles()
$form=New-Object Windows.Forms.Form
$form.Text='ai-collab   ·   发送前核对'
$form.StartPosition='CenterScreen'
$form.Size=New-Object Drawing.Size(680,500)
$form.TopMost=$true
$form.Font=New-Object Drawing.Font('Microsoft YaHei UI',10)
$form.BackColor=[Drawing.Color]::FromArgb(243,248,248)
$form.Padding=New-Object Windows.Forms.Padding(20)
$form.MinimumSize=New-Object Drawing.Size(550,390)
$heading=New-Object Windows.Forms.Label
$heading.Text='请核对接收窗口和任务内容'
$heading.Font=New-Object Drawing.Font('Microsoft YaHei UI',14,[Drawing.FontStyle]::Bold)
$heading.ForeColor=[Drawing.Color]::FromArgb(16,55,64)
$heading.Height=48
$heading.Dock='Top'
$bar=New-Object Windows.Forms.FlowLayoutPanel
$bar.FlowDirection='RightToLeft'
$bar.Height=60
$bar.Padding=New-Object Windows.Forms.Padding(0,10,0,0)
$bar.Dock='Bottom'
$boxColor=[Drawing.Color]::White
$box=New-Object Windows.Forms.TextBox
$box.ReadOnly=$true
$box.BackColor=$boxColor
$box.ForeColor=[Drawing.Color]::FromArgb(20,46,56)
$box.BorderStyle='FixedSingle'
$box.Multiline=$true
$box.ScrollBars='Vertical'
$box.WordWrap=$true
$box.Dock='Fill'
$box.Font=New-Object Drawing.Font('Microsoft YaHei UI',11)
$box.Text=$msg -replace "\r?\n", [Environment]::NewLine
$box.SelectionStart=0
$box.SelectionLength=0
$ok=New-Object Windows.Forms.Button
$ok.Text='确认发送'
$ok.DialogResult='OK'
$ok.FlatStyle='Flat'
$ok.Width=132
$ok.BackColor=[Drawing.Color]::FromArgb(0,107,94)
$ok.ForeColor=[Drawing.Color]::White
$ok.Height=42
$cancel=New-Object Windows.Forms.Button
$cancel.Text='取消'
$cancel.DialogResult='Cancel'
$cancel.Width=110
$cancel.Height=42
$bar.Controls.AddRange(@($ok,$cancel))
$form.Controls.AddRange(@($box,$heading,$bar))
$form.CancelButton=$cancel
$form.AcceptButton=$cancel
$form.ActiveControl=$cancel
if($form.ShowDialog() -eq 'OK'){exit 0}
exit 1
