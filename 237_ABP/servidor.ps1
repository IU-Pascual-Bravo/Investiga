# Servidor local para Tutor ABP Express. No requiere instalar nada adicional.
# Sirve esta carpeta en http://localhost:8080 para que la app pueda generar la copia funcional.

$port = 8080
$root = (Split-Path -Parent $MyInvocation.MyCommand.Path).TrimEnd('\')

$mime = @{
    '.html' = 'text/html; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.js'   = 'application/javascript; charset=utf-8'
    '.png'  = 'image/png'
    '.md'   = 'text/markdown; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()

Write-Host "Tutor ABP Express en http://localhost:$port/"
Write-Host "Cierra esta ventana para detener el servidor."
Start-Process "http://localhost:$port/"

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $response = $context.Response
        try {
            $relative = [System.Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart('/'))
            if ([string]::IsNullOrEmpty($relative)) { $relative = 'index.html' }
            $fullPath = [System.IO.Path]::GetFullPath((Join-Path $root $relative))

            if (-not $fullPath.StartsWith($root + '\', [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
                $response.StatusCode = 404
                $bytes = [System.Text.Encoding]::UTF8.GetBytes('No encontrado')
                $response.ContentType = 'text/plain; charset=utf-8'
            } else {
                $extension = [System.IO.Path]::GetExtension($fullPath).ToLower()
                $response.ContentType = $mime[$extension]
                if (-not $response.ContentType) { $response.ContentType = 'application/octet-stream' }
                $bytes = [System.IO.File]::ReadAllBytes($fullPath)
            }

            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } catch {
            $response.StatusCode = 500
        } finally {
            $response.OutputStream.Close()
        }
    }
} finally {
    $listener.Stop()
}
