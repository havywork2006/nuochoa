<#
  Máy chủ web tĩnh cục bộ cho Windows (không cần cài Node/Python).
  Dùng khi chạy AJAX/fetch: không mở file HTML trực tiếp (file://) vì trình duyệt chặn request.

  Cách dùng (PowerShell, tại thư mục dự án):
    powershell -ExecutionPolicy Bypass -File scripts\serve.ps1            # cổng 8080
    powershell -ExecutionPolicy Bypass -File scripts\serve.ps1 -Port 5500
  Mở: http://localhost:8080/   Dừng: Ctrl + C
#>
param([int]$Port = 8080)

$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$mime = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
  '.js' = 'application/javascript; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
  '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.png' = 'image/png'; '.webp' = 'image/webp'
  '.avif' = 'image/avif'; '.svg' = 'image/svg+xml'; '.ico' = 'image/x-icon'; '.mp4' = 'video/mp4'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "STAMV dev server: http://localhost:$Port/  (Ctrl+C de dung)"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    # Mỗi request có try/catch riêng: trình duyệt hủy giữa chừng không làm sập cả server
    try {
      $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
      if ($rel -eq '') { $rel = 'index.html' }
      $file = [IO.Path]::GetFullPath((Join-Path $root $rel))

      # Chặn path traversal: file phải nằm trong thư mục dự án
      if (-not $file.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $file -PathType Leaf)) {
        $ctx.Response.StatusCode = 404
        $bytes = [Text.Encoding]::UTF8.GetBytes('404 Not Found')
      } else {
        $ext = [IO.Path]::GetExtension($file).ToLower()
        $ctx.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
        $bytes = [IO.File]::ReadAllBytes($file)
      }
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      $ctx.Response.Close()
      Write-Host ("{0} {1}" -f $ctx.Response.StatusCode, $ctx.Request.Url.AbsolutePath)
    } catch {
      Write-Host ("LOI request: " + $_.Exception.Message)
      try { $ctx.Response.Abort() } catch {}
    }
  }
} finally {
  $listener.Stop()
}
