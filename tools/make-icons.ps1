Add-Type -AssemblyName System.Drawing

function New-GearIcon {
  param(
    [int]$Size,
    [string]$OutputFile,
    [double]$GearScale = 0.33
  )

  $bitmap = New-Object System.Drawing.Bitmap($Size, $Size)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $graphics.Clear([System.Drawing.Color]::FromArgb(255, 88, 88, 93))

  $rect = New-Object System.Drawing.Rectangle(0, 0, $Size, $Size)
  $background = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    $rect,
    [System.Drawing.Color]::FromArgb(255, 166, 166, 171),
    [System.Drawing.Color]::FromArgb(255, 84, 84, 89),
    90
  )
  $graphics.FillRectangle($background, $rect)

  $center = $Size / 2.0
  $outer = $Size * $GearScale
  $inner = $Size * $GearScale * 0.79
  $toothCount = 8
  $step = (2 * [Math]::PI) / $toothCount
  $points = New-Object System.Collections.Generic.List[System.Drawing.PointF]

  for ($i = 0; $i -lt $toothCount; $i += 1) {
    $base = $i * $step
    $angles = @(
      ($base - $step * 0.36),
      ($base - $step * 0.22),
      ($base + $step * 0.22),
      ($base + $step * 0.36)
    )
    $radii = @($inner, $outer, $outer, $inner)

    for ($j = 0; $j -lt 4; $j += 1) {
      $angle = $angles[$j]
      $radius = $radii[$j]
      $x = $center + [Math]::Cos($angle) * $radius
      $y = $center + [Math]::Sin($angle) * $radius
      $points.Add((New-Object System.Drawing.PointF([single]$x, [single]$y)))
    }
  }

  $gearPath = New-Object System.Drawing.Drawing2D.GraphicsPath
  $gearPath.FillMode = [System.Drawing.Drawing2D.FillMode]::Alternate
  $gearPath.AddPolygon($points.ToArray())

  $holeRadius = $Size * $GearScale * 0.31
  $gearPath.AddEllipse(
    [single]($center - $holeRadius),
    [single]($center - $holeRadius),
    [single]($holeRadius * 2),
    [single]($holeRadius * 2)
  )

  $gearBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 252, 252, 253))
  $graphics.FillPath($gearBrush, $gearPath)

  $bitmap.Save($OutputFile, [System.Drawing.Imaging.ImageFormat]::Png)

  $gearBrush.Dispose()
  $gearPath.Dispose()
  $background.Dispose()
  $graphics.Dispose()
  $bitmap.Dispose()
}

$output = Join-Path $PSScriptRoot "..\iphone\icons"
New-Item -ItemType Directory -Force -Path $output | Out-Null

New-GearIcon -Size 32 -OutputFile (Join-Path $output "icon-32.png")
New-GearIcon -Size 180 -OutputFile (Join-Path $output "icon-180.png")
New-GearIcon -Size 192 -OutputFile (Join-Path $output "icon-192.png")
New-GearIcon -Size 512 -OutputFile (Join-Path $output "icon-512.png")
New-GearIcon -Size 512 -OutputFile (Join-Path $output "icon-maskable-512.png") -GearScale 0.27

$macOutput = Join-Path $PSScriptRoot "..\mac\icons"
New-Item -ItemType Directory -Force -Path $macOutput | Out-Null
Get-ChildItem -Path $output -File | Copy-Item -Destination $macOutput -Force

Get-ChildItem -Path $output -File | Select-Object Name, Length | Format-Table -AutoSize
