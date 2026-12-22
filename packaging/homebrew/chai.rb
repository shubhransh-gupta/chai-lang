class Chai < Formula
  desc "Compiled, everyday Hinglish programming language targeting Native, iOS, Android, and Web"
  homepage "https://shubhransh-gupta.github.io/chai-lang/"
  url "https://github.com/shubhransh-gupta/chai-lang/releases/download/v0.2.0/chai-v0.2.0-macos-arm64.tar.gz"
  sha256 "599ce77790e52ef5873ebed57a75d6ac45aec69bf2249512126ef966485fab4f"
  license "MIT"
  version "0.2.0"

  def install
    bin.install "chai"
  end

  test do
    assert_match "Chai v0.2.0", shell_output("#{bin}/chai help")
  end
end
