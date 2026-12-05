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

# Enquadramento do rosto: centro x, centro y e lado do recorte, em % da LARGURA da foto original.
# Foto nova sem linha aqui usa o recorte central genérico: acrescente a linha dela.
$Faces = @{
  "afonso-pena" = @(48, 53, 68)
  "artur-bernardes" = @(45, 44, 66)
  "artur-da-costa-e-silva" = @(48, 46, 66)
  "cafe-filho" = @(49, 45, 68)
  "campos-sales" = @(49, 50, 68)
  "d-pedro-ii" = @(52, 36, 54)
  "delfim-moreira" = @(48, 49, 66)
  "deodoro-da-fonseca" = @(47, 54, 70)
  "dilma-rousseff" = @(48, 47, 58)
  "emilio-garrastazu-medici" = @(50, 48, 68)
  "epitacio-pessoa" = @(47, 52, 66)
  "ernesto-geisel" = @(50, 45, 62)
  "eurico-gaspar-dutra" = @(51, 38, 68)
  "fernando-collor" = @(50, 36, 56)
  "fernando-henrique-cardoso" = @(48, 44, 56)
  "floriano-peixoto" = @(49, 45, 70)
  "getulio-vargas" = @(49, 49, 66)
  "hermes-da-fonseca" = @(50, 52, 70)
  "humberto-castelo-branco" = @(53, 44, 66)
  "itamar-franco" = @(50, 41, 62)
  "jair-bolsonaro" = @(48, 41, 66)
  "janio-quadros" = @(46, 50, 80)
  "joao-figueiredo" = @(50, 36, 58)
  "joao-goulart" = @(52, 46, 68)
  "jose-linhares" = @(47, 40, 66)
  "jose-sarney" = @(50, 37, 58)
  "junta-militar" = @(50, 47, 64)
  "juscelino-kubitschek" = @(47, 39, 64)
  "luiz-inacio-lula-da-silva" = @(49, 39, 56)
  "michel-temer" = @(49, 40, 58)
  "nereu-ramos" = @(47, 46, 66)
  "nilo-pecanha" = @(45, 47, 64)
  "pb-ademar-de-queiros" = @(50, 52, 80)
  "pb-aldemir-bendine" = @(49, 36, 56)
  "pb-araken-de-oliveira" = @(48, 28, 52)
  "pb-arthur-duarte-candal-da-fonseca" = @(47, 42, 58)
  "pb-caio-paes-de-andrade" = @(55, 29, 33)
  "pb-clarice-coppetti" = @(54, 29, 32)
  "pb-ernesto-geisel" = @(47, 41, 66)
  "pb-floriano-peixoto-faria-lima" = @(49, 47, 76)
  "pb-francisco-gros" = @(47, 20, 33)
  "pb-francisco-mangabeira" = @(45, 36, 52)
  "pb-graca-foster" = @(41, 37, 52)
  "pb-helio-beltrao" = @(48, 40, 62)
  "pb-idalio-sardenberg" = @(50, 51, 76)
  "pb-ivan-monteiro" = @(46, 20, 33)
  "pb-janary-gentil-nunes" = @(52, 55, 90)
  "pb-jean-paul-prates" = @(56, 38, 62)
  "pb-joaquim-silva-e-luna" = @(66, 21, 33)
  "pb-joel-mendes-renno" = @(46, 37, 56)
  "pb-jose-eduardo-dutra" = @(53, 51, 70)
  "pb-juracy-magalhaes" = @(44, 48, 70)
  "pb-magda-chambriard" = @(51, 43, 62)
  "pb-osvino-ferreira-alves" = @(45, 41, 56)
  "pb-ozires-silva" = @(49, 53, 82)
  "pb-pedro-parente" = @(47, 42, 62)
  "pb-roberto-castello-branco" = @(40, 48, 80)
  "pb-sergio-gabrielli" = @(51, 47, 68)
  "pb-shigeaki-ueki" = @(56, 40, 68)
  "pb-waldemar-levy-cardoso" = @(49, 40, 62)
  "prudente-de-morais" = @(47, 54, 70)
  "ranieri-mazzilli" = @(44, 51, 72)
  "rodrigues-alves" = @(42, 50, 66)
  "washington-luis" = @(47, 52, 66)
  "wenceslau-braz" = @(44, 48, 66)
}

$files = Get-ChildItem -Path $PortraitsDir -File | Where-Object { $_.Extension -match '^\.(jpg|jpeg|png|webp)$' } | Sort-Object Name
$count = 0

foreach ($file in $files) {
  $srcImg = [System.Drawing.Image]::FromFile($file.FullName)
  try {
    $w = $srcImg.Width
    $h = $srcImg.Height
    $face = $Faces[$file.BaseName]
    if ($face) {
      $s = [int][Math]::Min([Math]::Round($w * $face[2] / 100.0), [Math]::Min($w, $h))
      $srcX = [int][Math]::Round($w * $face[0] / 100.0 - $s / 2.0)
      $srcY = [int][Math]::Round($w * $face[1] / 100.0 - $s / 2.0)
    } else {
      Write-Warning "Sem enquadramento de rosto: $($file.BaseName)"
      $s = [Math]::Min($w, $h)
      $srcX = [int](($w - $s) / 2)
      $srcY = [int](($h - $s) * 0.16)
    }
    $srcX = [Math]::Max(0, [Math]::Min($srcX, $w - $s))
    $srcY = [Math]::Max(0, [Math]::Min($srcY, $h - $s))
    $outBmp = Draw-Resampled -SrcImg $srcImg -SrcX $srcX -SrcY $srcY -SrcW $s -SrcH $s -DstW 224 -DstH 224 -FillWhite $true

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

Write-Host "Generated $count 224x224 avatars in $AvDir"
