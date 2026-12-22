class Chai < Formula
  desc "Compiled, everyday Hinglish programming language targeting Native, iOS, Android, and Web"
  homepage "https://shubhransh-gupta.github.io/chai-lang/"
  url "https://github.com/shubhransh-gupta/chai-lang/releases/download/v0.5.0/chai-macos-arm64.tar.gz"
  sha256 "188563a92d36f7fc2a27cd8aeb19875928af1c53956b99c86266a6f03bf80a41"
  license "MIT"
  version "0.5.0"

  def install
    bin.install "chai"
  end

  test do
    assert_match "Chai", shell_output("#{bin}/chai help")
  end
end
