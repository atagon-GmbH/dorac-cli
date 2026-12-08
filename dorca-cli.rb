class DorcaCli < Formula
  desc "Command-line interface for the Dorca cloud platform"
  homepage "https://dorca.dev"
  url "https://github.com/atagon-GmbH/dorca-cli/releases/download/v1.2.1870/cloud-darwin-arm64"
  sha256 "84cfa454efb01d771752557a37cfc9dd33ff6642382088e93031c95f839e2c7f"

  livecheck do
    url :stable
    strategy :github_latest
  end

  depends_on :macos

  on_macos do
    on_intel do
      url "https://github.com/atagon-GmbH/dorca-cli/releases/download/v1.2.1870/cloud-darwin-x64"
      sha256 "8c04c71e34126a9f8212f02ba7b89cec61e55433488de3e89a96619257e8f507"
    end
  end

  def install
    bin.install Dir["cloud-darwin-*"].first => "cloud"
  end

  test do
    assert_match version.to_s, shell_output("#{bin}/cloud --version")
  end
end
