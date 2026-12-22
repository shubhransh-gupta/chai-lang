class Chai < Formula
  desc "Compiled, everyday Hinglish programming language targeting Native, iOS, Android, and Web"
  homepage "https://shubhransh-gupta.github.io/chai-lang/"
  url "https://github.com/shubhransh-gupta/chai-lang/releases/download/v0.3.0/chai-v0.3.0-macos-arm64.tar.gz"
  sha256 "ba440aab1ac3c4de07b7ebb1146649ad657b7b3030c947b54c7f8578c5e4044c"
  license "MIT"
  version "0.3.0"

  def install
    bin.install "chai"
  end

  test do
    assert_match "Chai", shell_output("#{bin}/chai help")
  end
end
