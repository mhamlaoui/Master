// Owned harmless fixtures only; fixed byte identities, not page-supplied claims.
export const assets: Record<string, {url: string; sha256: string; mime: string}> = {
  "allow": {
    "url": "http://127.0.0.1:8765/images/allow.png",
    "sha256": "ec990db365500f149ffaf52eaf59b82846d26a18868f1847cfe165b304ebc277",
    "mime": "image/png"
  },
  "restricted": {
    "url": "http://127.0.0.1:8765/images/restricted.png",
    "sha256": "6f0a87528b4d48e5954c510578b78fd53972983b40996fafef46a6b5a4932770",
    "mime": "image/png"
  },
  "uncertain": {
    "url": "http://127.0.0.1:8765/images/uncertain.png",
    "sha256": "9b6d6b3800378de2b4d638d3da073daa11bbbfdbbffffe6346fe1c7fdd9bcd8f",
    "mime": "image/png"
  },
  "timeout": {
    "url": "http://127.0.0.1:8765/images/timeout.png",
    "sha256": "301f686e04725c1dd51eae86a1b521edd33622bdd3fc3a64ac4c2758942d5bda",
    "mime": "image/png"
  }
};
export const BOUNDED_POLICY = "policy-2.3-score-only-abstain-v1";
export const MODEL_DIGEST = '864bb37bf8863564b87eb330ab8c785a79a773f4e7c43cb96db52ed8611305fa';
export const PREPROCESSING = 'rgb256-center224-jpeg75-bgr-means-v1';
