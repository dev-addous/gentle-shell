import assert from "node:assert/strict";
import test from "node:test";
import { artifactFor, engramPinVersion, uvPinVersion } from "../scripts/installer-downloads.mjs";

// The Engram core the bundled install ships (S9), from its checksums.txt and
// the published asset digests; every archive was downloaded and re-hashed.
const engramPins = {
	"darwin-arm64": ["darwin_arm64.tar.gz", "7d4278e77e55ff5d2376a271107263eb1d1aff13c09c880e8209df35daa466e2", 8272503],
	"darwin-x64": ["darwin_amd64.tar.gz", "38a9a1751c8033023e770e4305bffcc0719e704eac78dba445d4546c3e0fc8a5", 8789423],
	"linux-x64": ["linux_amd64.tar.gz", "c4e256c34da6d97811bd5e725eeec620ce0c11e2e0876f31df782faf3c307be1", 8686081],
	"linux-arm64": ["linux_arm64.tar.gz", "40f5eab48416a63ee527bc83d55508cf8546e0024844802a624d394e4e4b3c45", 7993418],
	"win32-x64": ["windows_amd64.zip", "a38aebf1952057346aab1f8ae26aa9c0a842e9727d4e83cbac0decdcb8b66c44", 8959157],
	"win32-arm64": ["windows_arm64.zip", "f95b9f8a0d9fb68da4ba60dbdb687c40d81bc3da719655fd280a87ed03dddf48", 8118182],
} as const;

test("fixed Engram descriptors are the published 3.11.0 core archives and checksums, and nothing else", () => {
	assert.equal(engramPinVersion, "3.11.0");
	for (const [target, [suffix, sha256, size]] of Object.entries(engramPins)) {
		const [platform, arch] = target.split("-");
		const artifact = artifactFor("engram", platform, arch);
		assert.equal(artifact.name, "engram");
		assert.equal(artifact.version, "3.11.0");
		assert.equal(artifact.url, `https://github.com/Gentleman-Programming/engram/releases/download/v3.11.0/engram_3.11.0_${suffix}`);
		assert.equal(artifact.integrity, `sha256-${sha256}`);
		assert.deepEqual([artifact.size, artifact.maxBytes], [size, size]);
		assert.deepEqual(artifact.redirectHosts, ["objects.githubusercontent.com", "release-assets.githubusercontent.com"]);
		assert.ok(Object.isFrozen(artifact));
	}
	for (const [platform, arch] of [["linux", "ia32"], ["freebsd", "x64"], ["win32", "ia32"], ["darwin", "ppc64"]]) {
		assert.throws(() => artifactFor("engram", platform, arch), /Unsupported/);
	}
});

// The uv the /gentle:music offer installs inside a bundled prefix (S5): the
// astral-sh/uv release archives, each re-hashed after download before pinning.
const uvPins = {
	"darwin-arm64": ["uv-aarch64-apple-darwin.tar.gz", "60fbd5c8a1ed681845eea28d9d622fcde03c51e91a43465b64a1e17db1ed3472", 14235670],
	"darwin-x64": ["uv-x86_64-apple-darwin.tar.gz", "63ba17fdda55ad1a230d4b37fc6017ffa10c23688c83818bd3bfdf914c652a02", 17004934],
	"linux-x64": ["uv-x86_64-unknown-linux-gnu.tar.gz", "f29c3e94ffabd7e6f3ba521dba169a9b7ec12100bf3257087f0f24f6123f3645", 16799024],
	"linux-arm64": ["uv-aarch64-unknown-linux-gnu.tar.gz", "229e194255c7958d86d56e8790d969a6f74736592133f0dfd0076f754c642c1d", 15794886],
	"win32-x64": ["uv-x86_64-pc-windows-msvc.zip", "a2a8820d5eea32f08ef467ef3b7f66883a9b076d5737a2fc2fbb5f458d1bb50f", 15239500],
	"win32-arm64": ["uv-aarch64-pc-windows-msvc.zip", "c2426c0c8e28b53d8c440e47a18d96ad4db51e159866c0e81435b196d7f0081c", 15439263],
} as const;

test("fixed uv descriptors are the astral-sh/uv release archives and checksums, and nothing else", () => {
	assert.equal(uvPinVersion, "0.13.6");
	for (const [target, [asset, sha256, size]] of Object.entries(uvPins)) {
		const [platform, arch] = target.split("-");
		const artifact = artifactFor("uv", platform, arch);
		assert.equal(artifact.name, "uv");
		assert.equal(artifact.version, "0.13.6");
		assert.equal(artifact.url, `https://github.com/astral-sh/uv/releases/download/0.13.6/${asset}`);
		assert.equal(artifact.integrity, `sha256-${sha256}`);
		assert.deepEqual([artifact.size, artifact.maxBytes], [size, size]);
		assert.deepEqual(artifact.redirectHosts, ["objects.githubusercontent.com", "release-assets.githubusercontent.com"]);
		assert.ok(Object.isFrozen(artifact));
	}
	for (const [platform, arch] of [["linux", "ia32"], ["freebsd", "x64"], ["win32", "ia32"], ["darwin", "ppc64"]]) {
		assert.throws(() => artifactFor("uv", platform, arch), /Unsupported/);
	}
});
