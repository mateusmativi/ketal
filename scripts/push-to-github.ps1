# Script para subir o projeto ao GitHub
# Execute este script na raiz do projeto (pasta c_ketal):
#   .\scripts\push-to-github.ps1
#
# ANTES: Configure seu nome e e-mail no Git (se ainda não configurou):
#   git config --global user.name "Seu Nome"
#   git config --global user.email "seu@email.com"

$ErrorActionPreference = "Stop"
$remoteUrl = "https://github.com/mateusmativi/ketal.git"

# Verificar se estamos em um repositório Git
if (-not (Test-Path ".git")) {
    Write-Host "Inicializando repositório Git..." -ForegroundColor Yellow
    git init
}

# Verificar se o remote origin já existe
$remote = git remote get-url origin 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Adicionando remote origin..." -ForegroundColor Yellow
    git remote add origin $remoteUrl
} elseif ($remote -ne $remoteUrl) {
    Write-Host "Atualizando remote origin para $remoteUrl" -ForegroundColor Yellow
    git remote set-url origin $remoteUrl
} else {
    Write-Host "Remote origin já configurado." -ForegroundColor Green
}

# Adicionar todos os arquivos
Write-Host "Adicionando arquivos..." -ForegroundColor Yellow
git add .

# Verificar se há alterações para commit
$status = git status --porcelain
if ([string]::IsNullOrWhiteSpace($status)) {
    Write-Host "Nenhuma alteração para commitar. Fazendo push do que já existe..." -ForegroundColor Yellow
} else {
    Write-Host "Criando commit..." -ForegroundColor Yellow
    git commit -m "chore: subir projeto C-Ketal ao repositório ketal"
}

# Push para o GitHub (branch main ou master)
$branch = git branch --show-current 2>$null
if ([string]::IsNullOrWhiteSpace($branch)) {
    git checkout -b main 2>$null
    if ($LASTEXITCODE -ne 0) { git checkout -b master }
    $branch = git branch --show-current
}

Write-Host "Enviando para origin/$branch..." -ForegroundColor Yellow
git push -u origin $branch

Write-Host "Concluído! Projeto disponível em: https://github.com/mateusmativi/ketal" -ForegroundColor Green
