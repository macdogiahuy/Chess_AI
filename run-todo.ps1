# Running Todo App script
Write-Host "Running Todo App..." -ForegroundColor Green
Write-Host ""
Write-Host "This script temporarily replaces index.tsx with index-todo.tsx to run the Todo app." -ForegroundColor Yellow
Write-Host ""

# Create backup directory if it doesn't exist
if (!(Test-Path -Path "src\backup")) {
    New-Item -Path "src\backup" -ItemType Directory | Out-Null
}

# Save the original index.tsx content
$originalIndexContent = Get-Content -Path "src\index.tsx" -Raw
Set-Content -Path "src\backup\index.tsx.bak" -Value $originalIndexContent

# Save the original index.css content
$originalCssContent = Get-Content -Path "src\index.css" -Raw
Set-Content -Path "src\backup\index.css.bak" -Value $originalCssContent

# Replace index.tsx with index-todo.tsx
$todoIndexContent = Get-Content -Path "src\index-todo.tsx" -Raw
Set-Content -Path "src\index.tsx" -Value $todoIndexContent

# Replace index.css with index-todo.css
$todoCssContent = Get-Content -Path "src\index-todo.css" -Raw
Set-Content -Path "src\index.css" -Value $todoCssContent

# Run the app
Write-Host "Starting the application..." -ForegroundColor Cyan
try {
    npm start
} 
finally {
    # Restore the original files regardless of whether npm start succeeded or failed
    Write-Host "Restoring original files..." -ForegroundColor Yellow
    
    # Restore index.tsx
    $originalIndexContent = Get-Content -Path "src\backup\index.tsx.bak" -Raw
    Set-Content -Path "src\index.tsx" -Value $originalIndexContent
    
    # Restore index.css
    $originalCssContent = Get-Content -Path "src\backup\index.css.bak" -Raw
    Set-Content -Path "src\index.css" -Value $originalCssContent
    
    Write-Host "Todo app closed. Original files restored." -ForegroundColor Green
}
