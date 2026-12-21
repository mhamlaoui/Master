# Milestone 2.4 implementation and limits

The bounded path is implemented at the exact loopback route `/bounded`; the original
fixture routes, mock demo and real demo retain their behavior. No live origin or new
extension permission was added. The bounded dispatch also rejects incognito senders;
actual incognito-browser validation is not claimed by these local tests.

## Same-byte pipeline

`bounded-manifest.ts` pins four owned color PNGs to URLs and SHA-256 hashes. The page
contains inert figures with asset IDs, never original image sources. The background
accepts bounded requests only from the top-level exact local route, validates the asset
against its compiled manifest, performs one credentials-omitted/no-redirect/no-store
bounded acquisition, hashes the bytes and sends that same buffer to native classification.
Worker PNG/JPEG, frame, pixel and encoded-byte checks remain in force. Changing the
server's bytes behind a previously valid URL produces `identity_mismatch` before inference.

For an allowed mock result the background returns the same base64 buffer, bound to
SHA-256, model/full model digest, preprocessing version, policy version, document nonce,
element generation and privacy epoch. The isolated content script verifies the binding
and rehashes the buffer, creates a Blob URL, decodes it off-document, rechecks freshness
after asynchronous work, then attaches the image. There is no second original-URL
display fetch. Real-mode successful scalar predictions abstain and return no display
buffer. Decoded pixel limits are checked again on the permitted display path.

Asset/revision changes, element removal/replacement, navigation/pagehide, restored
documents and privacy transitions cancel work and revoke old object URLs. Visibility
gates lazy acquisition; existing one-active/16-queued/256-element bounds remain. A
same-source revision revalidates bytes. Reload tests leave browser caching enabled,
but protected acquisitions intentionally use no-store, so there is no reuse of an
old URL approval. The original worker's independent deadlines and AppContainer/job
controls were not relaxed.

This works because the owner supplies inert placeholders and immutable known fixture
bytes, and both extension components implement the binding. It is not an arbitrary-page
solution: a hostile page can create images or alter DOM/styles independently, source
mutations are observed asynchronously, and CSS/background/video/canvas/iframe paths are
outside the contract. No claim of a privileged paint barrier or guaranteed physical
display concealment follows from successful local sampling.

## Privacy and policy

The bounded page starts empty. Pause/grace states clear images, revoke Blob URLs,
cancel queued/in-flight work, disconnect native messaging and terminate its worker.
Resume requires current ACTIVE state and fresh bindings before a display. The old
demo intentionally reveals its own images on privacy pause; that historical behavior
is preserved on its separate route. The excluded old private page is not a bounded
gallery and its intentional visibility must not be counted as protected rendering.

`evaluate23.py` preserves three distinct fields: raw model output, provisional
score-threshold candidate, and contextual policy decision. Fixed .15/.85 cutoffs are
not tuned. Valid scalar scores yield policy `uncertain`; operational errors and
unsupported inputs stay distinct. No score establishes activity, art, medicine,
consent or age. The bounded mock uses explicitly labeled simulated outcomes so byte
release and concealment can be exercised without pretending color labels are accuracy.

The adapter produces a full truth/output matrix, Wilson intervals, coverage and
abstention/error accounting, per-stratum metrics, and the predeclared three exact
one-sided simultaneous binomial bounds. It rejects repeated primary groups. It is
not a human-label/rights authenticator or near-duplicate discovery tool; the existing
manifest validator and human workflow remain required. Statistical checks are blocked
for fixture input or insufficient sample counts. The old artwork holdout is untouched.

`release24.py` emits passed/failed/blocked per gate and exits nonzero for NO-GO
(1 if a gate failed; otherwise 2 for blocked). Missing files cannot pass. Engineering
evidence cannot unlock corpus, human review, contextual capability or launch approval.
An explicit unresolved-attempt gate prevents a later successful run from hiding a
previous unexplained failure. These local reports are not tamper-proof attestations.
