param(
    [switch]$CheckOnly,
    [switch]$ForceWebsiteBinary
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

# Windows PowerShell 的 Get-FileHash 是模块导出的函数，发布前显式加载到全局作用域。
Import-Module Microsoft.PowerShell.Utility -Global -ErrorAction Stop
if (-not (Get-Command Get-FileHash -ErrorAction SilentlyContinue)) {
    throw '无法加载 SHA256 校验工具 Get-FileHash，发布已停止。'
}

Write-Host '=== [1/2] GitHub 渠道发布 ==='
$ghParams = @{}
if ($CheckOnly) { $ghParams.CheckOnly = $true }
& (Join-Path $PSScriptRoot 'PublishGitHub.ps1') @ghParams

Write-Host ''
Write-Host '=== [2/2] 官网渠道发布（软件本体 + 更新日志）==='
$webParams = @{}
if ($CheckOnly) { $webParams.CheckOnly = $true }
if ($ForceWebsiteBinary) { $webParams.ForceBinary = $true }
& (Join-Path $PSScriptRoot 'PublishWebsite.ps1') @webParams
