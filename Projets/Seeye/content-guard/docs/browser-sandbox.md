# Browser sandbox validation - milestone 2.2

The fixture launcher now sets Playwright `chromiumSandbox: true`. This removes its
implicit `--no-sandbox` argument. There is no unsandboxed fallback. Both headless and
headed Chrome for Testing 155.0.8059.39 passed on Windows 11 build 26300.9457.

`verify-browser-sandbox.mjs` opens the local fixture, reads chrome://version and
chrome://sandbox, asserts absence of --no-sandbox and verifies every reported renderer
policy has Lockdown token/job and S-1-16-0 Untrusted integrity with mitigation flags.
Seven renderer policies were observed in each final run. Full diagnostics, command line
and policy objects are preserved in `milestone2.2/browser-sandbox-headless.json` and
`browser-sandbox-headed.json`. This is affirmative Chromium sandbox diagnostic evidence,
not merely a separate process or absence of a command-line flag. It is not an exploit
resistance proof or an independent OS-token inspection.

Important boundaries observed: RendererAppContainer=false; renderer restriction is the
Windows restricted-token/job/mitigation sandbox. GPU is Limited/Low. Storage Service is
Lockdown/Untrusted. Network Service reports Not Sandboxed and NetworkServiceSandbox=false.
The browser broker is not sandboxed. Do not describe every browser process as isolated.
Playwright also enables automation flags; this is a dedicated fixture profile, not a
hardened general browsing configuration. Browser maintenance still requires updating the
pin and retesting, even though this stable release replaced the older Chromium 141 lab.

The inference worker has a separate standard Windows AppContainer plus job-object
boundary, tested by the five OS probes. The browser sandbox does not confer that worker
boundary, and neither isolates the same-user native host/broker from its owner's files.

Permissions remain nativeMessaging, declarativeNetRequest and loopback host access.
Chrome match patterns cannot constrain ports, so content/background runtime checks still
require exactly http://127.0.0.1:8765 and the explicit image allowlist. Three documented
local performance JPEGs were added; no arbitrary URL acquisition or live-site adapter.
Original 12 browser checks and six real-mode groups pass, including native messaging,
DNR controls, private paths, cancellation, queue bounds and cold pause races.
The dedicated capture harness records only its own harmless fixture tab via CDP; no
screen-monitoring feature or extension capture permission was added.

Primary technical reference: [Chromium Windows sandbox diagnostics](https://www.chromium.org/Home/chromium-security/articles/chrome-sandbox-diagnostics-for-windows/).

Reproduce sequentially: `node scripts/verify-browser-sandbox.mjs` and
`node scripts/verify-browser-sandbox.mjs --headed`. Save previous result files before reruns.
