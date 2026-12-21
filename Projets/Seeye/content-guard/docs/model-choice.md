# Milestone 2.2 evidence update

The pinned OpenNSFW choice and preprocessing are unchanged. It false-blocked the
sole nonsexual nude painting in the small held-out benign corpus (score 0.9158274).
See evaluation-results.md. This strengthens the existing limitation that nudity cannot
be treated as pornography; no threshold change or calibration claim was made.

---

# Classifier selection — 12 October 2026

This is an experimental content score, not a pornography/nudity equivalence, diagnosis,
age determination or statement of user intent. Thresholds are provisional and not calibrated.

## Candidates considered

| Candidate | License and disclosed provenance | CPU / preprocessing | Decision |
| --- | --- | --- | --- |
| Yahoo Open-NSFW thin ResNet-50, ONNX conversion | BSD-2-Clause weight lineage; Yahoo says ImageNet pretraining and an editorially labeled unreleased fine-tuning set. Individual-image sourcing, consent, age and subgroup composition cannot be audited from the release. | 23,590,724-byte ONNX; 224-square NHWC float32; tested Windows ONNX Runtime CPU. | Selected for this local experiment: small artifact, explicit conversion lineage and independently pinned checksum. |
| GantMan/NSFWJS MobileNet-v2 | Repository defaults to MIT with third-party exceptions. Training-data distribution is not supplied; full image-level rights/age provenance is not established. Five classes distinguish sexy from porn. | Compact MobileNet family; reference Python path uses TensorFlow/Keras, RGB resize to 224 and division by 255. Requires conversion/fidelity work for our ONNX-only runtime. | Promising semantic alternative; not selected for this implementation because an audited ONNX conversion was not established. |
| Falconsai ViT-base | Model card declares Apache-2.0 and approximately 80,000 proprietary training images, binary normal/NSFW labels. Dataset details cannot be independently checked. | 224-square ViT; materially larger than thin ResNet; needs exact processor configuration and validated ONNX export. Windows CPU compatibility was not benchmarked here. | Not selected: larger binary model and coarse contextual distinction. |
| AdamCodd ViT-base detector | Apache-2.0 card; approximately 25,000 images; detailed training/evaluation-data section is incomplete. Card explicitly treats cleavage/skin exposure restrictively and reports worse generated-image behavior. | 384-square ViT with published ONNX variants; quantization changes need separate validation. No local performance measurement made. | Not selected: disclosed restrictive labeling conflicts with our contextual goal, and compute cost is higher. |

Sources, accessed 2026-10-12:
[Yahoo model](https://github.com/yahoo/open_nsfw),
[conversion provenance](https://github.com/gawryco/opennsfw-onnx/blob/1cbe63c555cb147fb04668e2568517c9bd2379e2/docs/provenance.md),
[MobileNet repository](https://github.com/GantMan/nsfw_model),
[MobileNet license](https://github.com/GantMan/nsfw_model/blob/master/LICENSE.md),
[Falconsai card](https://huggingface.co/Falconsai/nsfw_image_detection),
[AdamCodd card](https://huggingface.co/AdamCodd/vit-base-nsfw-detector).
Licenses are publisher declarations, not a finding that all training images have cleared rights.

## Pinned artifact and preprocessing

- Source revision: `gawryco/opennsfw-onnx@1cbe63c555cb147fb04668e2568517c9bd2379e2`.
- Weight: `src/opennsfw_onnx/open-nsfw.onnx`, 23,590,724 bytes.
- SHA-256: `864bb37bf8863564b87eb330ab8c785a79a773f4e7c43cb96db52ed8611305fa`.
- Publisher describes extraction from `opennsfw-standalone` 0.0.6, derived from Yahoo's
  original Caffe weights. We did not independently re-export Caffe to prove parity.
- `model_version`: `opennsfw-864bb37b-pre1`. CPUExecutionProvider only; sequential ORT,
  one intra-op and inter-op thread, no CPU arena, telemetry disabled, no model download
  or custom runtime code loading inside the worker.
- Decoder accepts still PNG/JPEG only, at most 256 KiB encoded and 16 MP decoded.
- Decode RGB; bilinear resize to 256x256; center crop (16,16)-(240,240); in-memory
  JPEG round-trip at Pillow quality 75; reverse RGB to BGR; subtract [104,117,123];
  contiguous float32 [1,224,224,3]. Output is two scores ordered SFW, NSFW.
- Scores <=0.15 allow, >=0.85 restrict, middle uncertain. These engineering thresholds
  were not fitted on evaluation data and do not produce calibrated probabilities.
- License texts and notices are retained in `docs/third-party/`.

Runtime pins are in `requirements.lock.txt`. Model checksum is checked both during
preparation and before each new worker session loads it. Warm requests reuse the
same checked session; raw request/image references are released after each response.

## Limits

Yahoo's intended scope was preliminary photographic sexual-content filtering; text,
cartoons and violence are not established coverage. Context such as art, breastfeeding,
medical education, swimwear and consent cannot be inferred reliably from this score.
Training provenance is incomplete and no subgroup fairness claim is supported.
No detection accuracy claim follows from correctly executing ONNX on colored fixtures.
