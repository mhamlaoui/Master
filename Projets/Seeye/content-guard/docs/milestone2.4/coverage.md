# Current coverage — milestone 2.4

| Requirement | Delivered evidence | Limit / status |
| --- | --- | --- |
| Policy adapter | evaluate23.py; test_policy23.py; measured adapter demo | Implemented; contextual distinctions explicitly unsupported |
| Exact byte binding | bounded-manifest.ts, bounded.ts, background.ts; source/revision/corruption tests | Owned immutable loopback fixtures; not hostile pages |
| Placeholders/privacy | Empty initial DOM, Blob revocation, epoch/generation checks | Old demo pause semantics preserved separately |
| Navigation/cache/lazy/cancel | 14 mock + 14 real integration checks | No broad internet or general responsive-image support |
| Rendered evidence | Two final compositor reports; controlled-load pixel control | None observed; sampling gaps and failed attempts retained |
| Release checks | release24.py, release-result.json, missing/failed-input tests | Seven passed, one failed, six blocked; NO-GO |
| Isolation/recovery | 12 current tests and original OS evidence | No expanded filesystem/network capability; CPU limits remain coarse |
| Existing demo | Original build/protocol and 12 browser checks | Original real native lifecycle tested; old large matrices not repeated |
| Preservation | historical-preservation.json, 97 matches | No held-out retuning or policy/label rewrite |
| Accuracy / human approval | Explicit blocked gates | Positive recall unvalidated; no substitute fixture pass |

Threat-model delta: same-byte display closes the second-fetch identity gap for
cooperative placeholders only. Page-controlled original image URLs are never released.
Hash checks and validated native framing do not create contextual semantics or an
OS rendering boundary. Existing privacy exclusions, same-user tampering limits and
browser/worker sandbox distinctions remain. Byte buffers are released, not securely
erased from RAM. No media or page inventory is uploaded.
