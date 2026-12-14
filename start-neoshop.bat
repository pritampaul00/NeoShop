@echo off
title NeoShop Launcher
cd /d D:\NeoShop-main

echo.
echo ==========================================
echo             NEOSHOP LAUNCHER
echo ==========================================
echo.

REM Load environment variables
if not exist ".env" (
    echo ERROR: .env file not found!
    pause
    exit /b 1
)

for /f "usebackq eol=# tokens=1,* delims==" %%A in (".env") do (
    if not "%%A"=="" set "%%A=%%B"
)

REM Java timezone
set "JAVA_TOOL_OPTIONS=-Duser.timezone=Asia/Kolkata"

REM Check Docker
docker compose up -d
if errorlevel 1 (
    echo ERROR: Docker Compose failed.
    pause
    exit /b 1
)

echo Waiting for PostgreSQL...
:WAIT_POSTGRES
powershell -NoProfile -Command "if (Test-NetConnection 127.0.0.1 -Port 5432 -InformationLevel Quiet) { exit 0 } else { exit 1 }"
if errorlevel 1 (
    timeout /t 3 /nobreak >nul
    goto WAIT_POSTGRES
)

REM Config Server
echo Starting Config Server...
start "NeoShop - Config Server" cmd /k "cd /d D:\NeoShop-main\services\config-server && mvnw.cmd spring-boot:run"
timeout /t 15 /nobreak >nul

REM Discovery Server
echo Starting Discovery...
start "NeoShop - Discovery" cmd /k "cd /d D:\NeoShop-main\services\discovery && mvnw.cmd spring-boot:run"
timeout /t 20 /nobreak >nul

REM Customer
echo Starting Customer...
start "NeoShop - Customer" cmd /k "cd /d D:\NeoShop-main\services\customer && mvnw.cmd spring-boot:run"

REM Product
echo Starting Product...
start "NeoShop - Product" cmd /k "cd /d D:\NeoShop-main\services\product && mvnw.cmd spring-boot:run"

REM Payment
echo Starting Payment...
start "NeoShop - Payment" cmd /k "cd /d D:\NeoShop-main\services\payment && mvnw.cmd spring-boot:run"

REM Order
echo Starting Order...
start "NeoShop - Order" cmd /k "cd /d D:\NeoShop-main\services\order && mvnw.cmd spring-boot:run"

REM Notification
echo Starting Notification...
start "NeoShop - Notification" cmd /k "cd /d D:\NeoShop-main\services\notification && mvnw.cmd clean spring-boot:run"

REM Review
echo Starting Review...
start "NeoShop - Review" cmd /k "cd /d D:\NeoShop-main\services\review && ..\order\mvnw.cmd spring-boot:run"

REM Allow backend services to initialize
timeout /t 25 /nobreak >nul

REM API Gateway
echo Starting API Gateway...
start "NeoShop - Gateway" cmd /k "cd /d D:\NeoShop-main\services\gateway && mvnw.cmd spring-boot:run"

echo.
echo ==========================================
echo       NEOSHOP SERVICES LAUNCHED
echo ==========================================
echo.
echo Config Server  : http://localhost:8888
echo Eureka         : http://localhost:8761
echo Gateway        : http://localhost:8222
echo Keycloak       : http://localhost:9098
echo.
echo Customer       : http://localhost:8090
echo Product        : http://localhost:8050
echo Payment        : http://localhost:8060
echo Order          : http://localhost:8070
echo Notification   : http://localhost:8040
echo Review         : http://localhost:8080
echo.
echo Check Eureka to confirm service registration.
echo http://localhost:8761
echo.
pause

@echo off
title NeoShop Launcher
cd /d D:\NeoShop-main

echo.
echo ==========================================
echo             NEOSHOP LAUNCHER
echo ==========================================
echo.

REM Load environment variables
if not exist ".env" (
    echo ERROR: .env file not found!
    pause
    exit /b 1
)

for /f "usebackq eol=# tokens=1,* delims==" %%A in (".env") do (
    if not "%%A"=="" set "%%A=%%B"
)

REM Java timezone
set "JAVA_TOOL_OPTIONS=-Duser.timezone=Asia/Kolkata"

REM Check Docker
docker compose up -d
if errorlevel 1 (
    echo ERROR: Docker Compose failed.
    pause
    exit /b 1
)

echo Waiting for PostgreSQL...
:WAIT_POSTGRES
powershell -NoProfile -Command "if (Test-NetConnection 127.0.0.1 -Port 5432 -InformationLevel Quiet) { exit 0 } else { exit 1 }"
if errorlevel 1 (
    timeout /t 3 /nobreak >nul
    goto WAIT_POSTGRES
)

REM Config Server
echo Starting Config Server...
start "NeoShop - Config Server" cmd /k "cd /d D:\NeoShop-main\services\config-server && mvnw.cmd spring-boot:run"
timeout /t 15 /nobreak >nul

REM Discovery Server
echo Starting Discovery...
start "NeoShop - Discovery" cmd /k "cd /d D:\NeoShop-main\services\discovery && mvnw.cmd spring-boot:run"
timeout /t 20 /nobreak >nul

REM Customer
echo Starting Customer...
start "NeoShop - Customer" cmd /k "cd /d D:\NeoShop-main\services\customer && mvnw.cmd spring-boot:run"

REM Product
echo Starting Product...
start "NeoShop - Product" cmd /k "cd /d D:\NeoShop-main\services\product && mvnw.cmd spring-boot:run"

REM Payment
echo Starting Payment...
start "NeoShop - Payment" cmd /k "cd /d D:\NeoShop-main\services\payment && mvnw.cmd spring-boot:run"

REM Order
echo Starting Order...
start "NeoShop - Order" cmd /k "cd /d D:\NeoShop-main\services\order && mvnw.cmd spring-boot:run"

REM Notification
echo Starting Notification...
start "NeoShop - Notification" cmd /k "cd /d D:\NeoShop-main\services\notification && mvnw.cmd clean spring-boot:run"

REM Review
echo Starting Review...
start "NeoShop - Review" cmd /k "cd /d D:\NeoShop-main\services\review && ..\order\mvnw.cmd spring-boot:run"

REM Allow backend services to initialize
timeout /t 25 /nobreak >nul

REM API Gateway
echo Starting API Gateway...
start "NeoShop - Gateway" cmd /k "cd /d D:\NeoShop-main\services\gateway && mvnw.cmd spring-boot:run"

echo.
echo ==========================================
echo       NEOSHOP SERVICES LAUNCHED
echo ==========================================
echo.
echo Config Server  : http://localhost:8888
echo Eureka         : http://localhost:8761
echo Gateway        : http://localhost:8222
echo Keycloak       : http://localhost:9098
echo.
echo Customer       : http://localhost:8090
echo Product        : http://localhost:8050
echo Payment        : http://localhost:8060
echo Order          : http://localhost:8070
echo Notification   : http://localhost:8040
echo Review         : http://localhost:8080
echo.
echo Check Eureka to confirm service registration.
echo http://localhost:8761
echo.
pause
