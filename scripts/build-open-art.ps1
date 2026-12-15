param([Parameter(Mandatory = $true)][string]$SourcePath)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$sourceDoc = [xml][IO.File]::ReadAllText((Resolve-Path -LiteralPath $SourcePath))
$sourceGroup = $sourceDoc.DocumentElement.g
$sourceDefs = $sourceDoc.DocumentElement.defs.OuterXml
# Use the existing transparent bag asset, including its color variants at runtime.
$sourceDefs = [regex]::Replace($sourceDefs, '(<image\b[^>]*\b(?:xlink:)?href=")[^"]*(")', '$1mobile/media/image1_79_13.webp$2')
$nodes = @($sourceGroup.ChildNodes)
$bagNode = @($nodes | Where-Object { $_.LocalName -eq 'rect' -and $_.GetAttribute('fill').StartsWith('url(') })[0]
if (-not $bagNode) { throw 'The supplied SVG has no bag artwork.' }
$uiNodes = @($nodes | Where-Object { $_ -ne $bagNode -and -not ($_.LocalName -eq 'rect' -and $_.GetAttribute('width') -eq '393' -and $_.GetAttribute('height') -eq '620') })
$svgStart = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="393" height="620" viewBox="0 0 393 620" fill="none">'
$compactArt = [ordered]@{
  'open-compact-bag' = $svgStart + $sourceDefs + $bagNode.OuterXml + '</svg>'
  'open-compact-ui' = $svgStart + $sourceDefs + (($uiNodes | ForEach-Object OuterXml) -join '') + '</svg>'
}
$destination = Join-Path $projectRoot 'mobile/open-art.js'
[IO.File]::WriteAllText($destination, ('window.BLESS_MOBILE_OPEN_ART=' + ($compactArt | ConvertTo-Json -Compress -Depth 3) + ';'), [Text.UTF8Encoding]::new($false))
Write-Output 'Exported the 393 x 620 second-screen components.'
