# Script de développement pour le plugin Stream Deck
# Ce script facilite le build et le redémarrage du plugin

param(
    [switch]$Build,
    [switch]$Restart,
    [switch]$Watch,
    [switch]$Clean,
    [switch]$All
)

$PluginUUID = "com.desstroct.steelseries-gg"
$PluginPath = "$PSScriptRoot\com.desstroct.steelseries-gg.sdPlugin"

function Write-Header {
    param([string]$Text)
    Write-Host "`n================================" -ForegroundColor Cyan
    Write-Host "  $Text" -ForegroundColor Cyan
    Write-Host "================================`n" -ForegroundColor Cyan
}

function Build-Plugin {
    Write-Header "Building plugin..."
    npm run build
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Build successful!" -ForegroundColor Green
        return $true
    } else {
        Write-Host "✗ Build failed!" -ForegroundColor Red
        return $false
    }
}

function Restart-Plugin {
    Write-Header "Restarting Stream Deck plugin..."
    
    # Arrêter le plugin
    Write-Host "Stopping plugin..." -ForegroundColor Yellow
    streamdeck stop $PluginUUID 2>$null
    Start-Sleep -Milliseconds 500
    
    # Redémarrer le plugin
    Write-Host "Starting plugin..." -ForegroundColor Yellow
    streamdeck restart $PluginUUID
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Plugin restarted!" -ForegroundColor Green
        return $true
    } else {
        Write-Host "✗ Failed to restart plugin!" -ForegroundColor Red
        Write-Host "Note: Make sure Stream Deck is running and the plugin is installed." -ForegroundColor Yellow
        return $false
    }
}

function Watch-Plugin {
    Write-Header "Starting watch mode..."
    Write-Host "Press Ctrl+C to stop watching" -ForegroundColor Yellow
    npm run watch
}

function Clean-Plugin {
    Write-Header "Cleaning build artifacts..."
    
    if (Test-Path "$PluginPath\bin") {
        Remove-Item "$PluginPath\bin\*" -Recurse -Force
        Write-Host "✓ Cleaned bin directory" -ForegroundColor Green
    }
    
    if (Test-Path "node_modules") {
        Write-Host "Removing node_modules..." -ForegroundColor Yellow
        Remove-Item "node_modules" -Recurse -Force
        Write-Host "✓ Cleaned node_modules" -ForegroundColor Green
    }
    
    if (Test-Path "package-lock.json") {
        Remove-Item "package-lock.json" -Force
        Write-Host "✓ Cleaned package-lock.json" -ForegroundColor Green
    }
    
    Write-Host "`nRun 'npm install' to reinstall dependencies" -ForegroundColor Cyan
}

# Exécution selon les paramètres
if ($All) {
    $Build = $true
    $Restart = $true
}

if ($Clean) {
    Clean-Plugin
    exit
}

if ($Watch) {
    Watch-Plugin
    exit
}

if ($Build) {
    $success = Build-Plugin
    if (-not $success) {
        exit 1
    }
}

if ($Restart) {
    if (-not $Build) {
        Write-Host "Warning: Restarting without building. Use -Build to build first." -ForegroundColor Yellow
        Start-Sleep -Seconds 2
    }
    Restart-Plugin
}

if (-not ($Build -or $Restart -or $Watch -or $Clean -or $All)) {
    Write-Host "Usage: .\dev.ps1 [options]" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Options:" -ForegroundColor Yellow
    Write-Host "  -Build     : Build the plugin"
    Write-Host "  -Restart   : Restart the Stream Deck plugin"
    Write-Host "  -Watch     : Watch mode (auto rebuild on changes)"
    Write-Host "  -Clean     : Clean build artifacts and node_modules"
    Write-Host "  -All       : Build and restart"
    Write-Host ""
    Write-Host "Examples:" -ForegroundColor Green
    Write-Host "  .\dev.ps1 -Build"
    Write-Host "  .\dev.ps1 -All"
    Write-Host "  .\dev.ps1 -Build -Restart"
    Write-Host "  .\dev.ps1 -Watch"
}
