param(
  [string]$PortraitsDir = (Join-Path $PSScriptRoot "..\..\public\atlas-brasil\portraits")
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$PortraitsDir = (Resolve-Path $PortraitsDir).Path
$AvDir = Join-Path $PortraitsDir "av"
if (-not (Test-Path $AvDir)) {
  New-Item -ItemType Directory -Path $AvDir | Out-Null
}

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]92)

function Draw-Resampled {
  param(
    [System.Drawing.Image]$SrcImg,
    [int]$SrcX,
    [int]$SrcY,
    [int]$SrcW,
    [int]$SrcH,
    [int]$DstW,
    [int]$DstH,
    [bool]$FillWhite
  )
  $bmp = New-Object System.Drawing.Bitmap($DstW, $DstH, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $ia = New-Object System.Drawing.Imaging.ImageAttributes
  $ia.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
  try {
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    if ($FillWhite) {
      $g.Clear([System.Drawing.Color]::White)
    }
    $destRect = New-Object System.Drawing.Rectangle(0, 0, $DstW, $DstH)
    $g.DrawImage($SrcImg, $destRect, $SrcX, $SrcY, $SrcW, $SrcH, [System.Drawing.GraphicsUnit]::Pixel, $ia)
    return $bmp
  } finally {
    $ia.Dispose()
    $g.Dispose()
  }
}

$files = Get-ChildItem -Path $PortraitsDir -File | Where-Object { $_.Extension -match '^\.(jpg|jpeg|png|webp)$' } | Sort-Object Name
$count = 0

foreach ($file in $files) {
  $srcImg = [System.Drawing.Image]::FromFile($file.FullName)
  try {
    $w = $srcImg.Width
    $h = $srcImg.Height
    if ($h -gt $w) {
      $s = $w
      $srcX = 0
      $srcY = [int][Math]::Round(($h - $w) * 0.16)
    } else {
      $s = $h
      $srcX = [int][Math]::Round(($w - $h) / 2.0)
      $srcY = 0
    }

    if ($s -gt 224) {
      $mid = Draw-Resampled -SrcImg $srcImg -SrcX $srcX -SrcY $srcY -SrcW $s -SrcH $s -DstW 224 -DstH 224 -FillWhite $true
      try {
        $outBmp = Draw-Resampled -SrcImg $mid -SrcX 0 -SrcY 0 -SrcW 224 -SrcH 224 -DstW 112 -DstH 112 -FillWhite $false
      } finally {
        $mid.Dispose()
      }
    } else {
      $outBmp = Draw-Resampled -SrcImg $srcImg -SrcX $srcX -SrcY $srcY -SrcW $s -SrcH $s -DstW 112 -DstH 112 -FillWhite $true
    }

    try {
      $outPath = Join-Path $AvDir ($file.BaseName + ".jpg")
      $outBmp.Save($outPath, $jpegCodec, $encParams)
      $count++
    } finally {
      $outBmp.Dispose()
    }
  } finally {
    $srcImg.Dispose()
  }
}

Write-Host "Generated $count 112x112 avatars in $AvDir"
