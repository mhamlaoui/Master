$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
rustc --version
cargo --version
rustup show active-toolchain
node --version
npm.cmd --version
py -0p
git --version
New-Item -ItemType Directory -Path work -Force | Out-Null
Set-Content -LiteralPath work/linker-smoke.rs -Value 'fn main() { println!("MSVC linker verified"); }'
rustc work/linker-smoke.rs -o work/linker-smoke.exe
if ($LASTEXITCODE -ne 0) { throw 'Rust linker test failed' }
& ./work/linker-smoke.exe
