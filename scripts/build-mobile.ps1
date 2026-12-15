$ErrorActionPreference='Stop'
$projectRoot=Split-Path $PSScriptRoot -Parent
$doc=[xml][IO.File]::ReadAllText((Join-Path $projectRoot 'mobile/source.svg'))
$groups=@($doc.DocumentElement.g.ChildNodes | Where-Object LocalName -eq 'g')
$all=@($doc.DocumentElement.g.ChildNodes)
$defMap=@{};foreach($node in $doc.DocumentElement.defs.ChildNodes){if($node.id){$defMap[$node.id]=$node.OuterXml}}
$script:arts=[ordered]@{}
function Add-Art($name,$x,$y,$w,$h,$nodes){
 $body=($nodes | ForEach-Object {$_.OuterXml}) -join ''
 $needed=[Collections.Generic.HashSet[string]]::new()
 $queue=[Collections.Generic.Queue[string]]::new()
 foreach($match in [regex]::Matches($body,'(?:url\(#|href="#)([^\)"\s]+)')){$queue.Enqueue($match.Groups[1].Value)}
 while($queue.Count){$id=$queue.Dequeue();if($needed.Add($id) -and $defMap.ContainsKey($id)){foreach($match in [regex]::Matches($defMap[$id],'(?:url\(#|href="#)([^\)"\s]+)')){$queue.Enqueue($match.Groups[1].Value)}}}
 $defs='<defs>'+ (($needed | Where-Object {$defMap.ContainsKey($_)} | ForEach-Object {$defMap[$_]}) -join '')+'</defs>'
 $svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+$w+'" height="'+$h+'" viewBox="'+$x+' '+$y+' '+$w+' '+$h+'" fill="none">'+$defs+$body+'</svg>'
 $prefix='m-'+$name+'-'
 $svg=[regex]::Replace($svg,'id="([^"]+)"', {param($m) 'id="'+$prefix+$m.Groups[1].Value+'"'})
 $svg=[regex]::Replace($svg,'url\(#([^)]+)\)', {param($m) 'url(#'+$prefix+$m.Groups[1].Value+')'})
 $svg=[regex]::Replace($svg,'(href)="#([^"]+)"', {param($m) 'href="#'+$prefix+$m.Groups[2].Value+'"'})
 $script:arts[$name]=$svg
}
$originalDefMap=$defMap
$heroDoc=[xml][IO.File]::ReadAllText((Join-Path $projectRoot 'mobile/hero-source.svg'))
$defMap=@{};foreach($node in $heroDoc.DocumentElement.defs.ChildNodes){if($node.id){$defMap[$node.id]=$node.OuterXml}}
$c=@($heroDoc.DocumentElement.g.ChildNodes)
Add-Art 'hero-bag' 0 0 393 852 @($c[3])
Add-Art 'hero-ui' 0 0 393 852 (@($c[1..2])+$c[4..($c.Count-1)])
$defMap=$originalDefMap
$c=@($groups[1].ChildNodes)
Add-Art 'open-bag' 0 852 393 852 @($c[1])
Add-Art 'open-ui' 0 852 393 852 @($c | Select-Object -Skip 2)
Add-Art 'story' 0 1704 393 1589 @($groups[2])
$c=@($groups[3].ChildNodes)
Add-Art 'assemble' 0 3293 393 852 @($c | Where-Object { $_.fill -ne 'url(#pattern7_79_13)' })
$c=@($groups[4].ChildNodes)
Add-Art 'sizes' 0 4145 393 851 (@($c[0])+$c[5..8]+$c[10..45])
Add-Art 'colors' 0 4996 393 852 @($groups[5])
Add-Art 'materials' 0 5848 393 852 @($groups[6])
Add-Art 'people-title' 0 6700 393 251 @($all[8..46])
Add-Art 'person-sofia' 15 6951 363 494 @($all[47..50])
Add-Art 'person-alina' 14 7493 363 494 @($all[51..54])
Add-Art 'person-polina' 14 8035 363 494 @($all[55..58])
Add-Art 'form-title' 0 8562 393 852 @($all[59..97])
Add-Art 'faq-title' 0 9414 393 540 @($groups[7])
$json=$script:arts | ConvertTo-Json -Compress -Depth 3
[IO.File]::WriteAllText((Join-Path $projectRoot 'mobile/art.js'),('window.BLESS_MOBILE_ART='+$json+';'),[Text.UTF8Encoding]::new($false))
Write-Output ('Exported '+$script:arts.Count+' mobile layers')