module.exports = {
  apps: [{
    name: 'tradeasi-neobank',
    script: 'uvicorn',
    args: 'main:app --host 0.0.0.0 --port 8004',
    cwd: '/home/tradeasi/backend',
    interpreter: 'python3'
  }]
}
