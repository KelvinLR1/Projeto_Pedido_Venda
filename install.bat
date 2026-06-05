@echo off
echo ========================================================
echo INSTALADOR - PORTAL DE PEDIDOS (SERVICO DO WINDOWS)
echo ========================================================

set SERVICE_NAME="PortalPedidosService"
set PORT=5000
set EXECUTABLE_PATH="%~dp0backend\bin\Debug\net10.0\PortalPedidos.API.exe"
REM Em producao, o caminho acima seria apontado para a pasta "publish".

echo 1. Parando servico caso ja exista...
sc stop %SERVICE_NAME%
sc delete %SERVICE_NAME%

echo 2. Registrando o novo Servico no Windows...
sc create %SERVICE_NAME% binPath= %EXECUTABLE_PATH% start= auto
sc description %SERVICE_NAME% "Servico de Backend do Portal de Pedidos"

echo 3. Iniciando o Servico...
sc start %SERVICE_NAME%

echo 4. Configurando Firewall (Liberando Porta %PORT%)...
netsh advfirewall firewall delete rule name="PortalPedidos API"
netsh advfirewall firewall add rule name="PortalPedidos API" dir=in action=allow protocol=TCP localport=%PORT%

echo ========================================================
echo Instalacao Concluida!
echo O portal esta rodando em background e acessivel na porta %PORT%.
echo ========================================================
pause
