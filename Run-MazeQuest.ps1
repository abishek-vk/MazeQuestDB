# Run-MazeQuest.ps1

# Activate Python virtual environment
if (Test-Path "venv/Scripts/Activate.ps1") {
    . .\venv\Scripts\Activate.ps1
} else {
    Write-Host "Creating Python virtual environment..."
    python -m venv venv
    . .\venv\Scripts\Activate.ps1
    pip install flask python-dotenv psycopg2-binary
}

# Set environment variables
$env:NODE_ENV = "development"
$env:PORT = "5000"
$env:DATABASE_URL = "sqlite:///:memory:"
$env:SESSION_SECRET = "dev-secret-key"

# Start the development servers
Start-Process powershell {
    . .\venv\Scripts\Activate.ps1
    python app.py
}

npm run dev