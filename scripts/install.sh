#!/usr/bin/env bash
set -euo pipefail

# Chai (.chai) installer — downloads the latest native Rust release binary
REPO="shubhransh-gupta/chai-lang"
VERSION="${CHAI_VERSION:-v0.3.0}"
INSTALL_DIR="${CHAI_INSTALL_DIR:-$HOME/.local/bin}"

OS="$(uname -s)"
ARCH="$(uname -m)"

if [[ "$OS" == "Darwin" && "$ARCH" == "arm64" ]]; then
  ASSET="chai-${VERSION}-macos-arm64.tar.gz"
else
  echo "Prebuilt binary is currently available for macOS arm64 (Apple Silicon)."
  echo "On ${OS}/${ARCH}, build from source in seconds:"
  echo "  git clone https://github.com/${REPO}.git && cd chai-lang/chai-rs && cargo build --release"
  exit 1
fi

URL="https://github.com/${REPO}/releases/download/${VERSION}/${ASSET}"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

echo "☕ Downloading Chai ${VERSION} (${ASSET})..."
curl -fsSL "$URL" -o "${TMP_DIR}/${ASSET}"
tar -xzf "${TMP_DIR}/${ASSET}" -C "$TMP_DIR"

mkdir -p "$INSTALL_DIR"
install -m 0755 "${TMP_DIR}/chai" "${INSTALL_DIR}/chai"

echo "✅ Installed chai to ${INSTALL_DIR}/chai"
if ! echo "$PATH" | tr ':' '\n' | grep -qx "$INSTALL_DIR"; then
  echo "Add this to your shell profile (~/.zshrc or ~/.bashrc):"
  echo "  export PATH=\"${INSTALL_DIR}:\$PATH\""
fi
echo "Try: chai help"
