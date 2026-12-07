#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
if [ -x .artifacts/dotnet/dotnet ]; then DOTNET="$(pwd)/.artifacts/dotnet/dotnet"; else DOTNET=dotnet; fi
mkdir -p .artifacts/recruitment-tests
project=tests/Recruitment.Tests/Recruitment.Tests.csproj
"$DOTNET" restore "$project" --locked-mode
"$DOTNET" test "$project" --no-restore --filter 'Category!=Integration' /p:CollectCoverage=true /p:Threshold=80 /p:ThresholdType=line /p:CoverletOutput="$(pwd)/.artifacts/recruitment-tests/coverage" --logger 'trx;LogFileName=unit.trx' --results-directory .artifacts/recruitment-tests
"$DOTNET" test "$project" --no-restore --filter 'Category=Integration' --logger 'trx;LogFileName=integration.trx' --results-directory .artifacts/recruitment-tests
node scripts/check-test-results.mjs .artifacts/recruitment-tests/unit.trx .artifacts/recruitment-tests/integration.trx
