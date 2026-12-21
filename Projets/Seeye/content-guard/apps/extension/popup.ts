const button = document.querySelector<HTMLButtonElement>('#toggle')!;
let current = 'PAUSED';
function render(s: any) {
  current = s.state;
  document.querySelector('#state')!.textContent = current === 'ACTIVE' ? (s.worker === 'starting' ? 'Starting local classifier' : s.worker === 'unavailable' ? 'Visual protection unavailable' : s.worker === 'pending' ? 'Inspection pending' : 'Fixture inspection active') : current === 'RESUME_GRACE' ? 'Resuming in 5 seconds' : 'Visual protection paused for privacy';
  document.querySelector('#detail')!.textContent = 'Domain filtering remains active.';
  document.querySelector('#mode')!.textContent = s.simulation ? 'Simulation only' : 'Real local inference';
  document.querySelector('#mode-detail')!.textContent = s.simulation ? 'Image decisions use harmless color fixtures. No real content model is active.' : 'Open-NSFW runs in a Windows AppContainer. Accuracy is unvalidated. A content score does not establish pornography or intent.';
  document.querySelector('#bridge')!.textContent = `Native bridge: ${s.bridge}. ${s.simulation ? 'Results are simulated.' : 'Fixture-only experimental model.'}`;
  button.disabled = false; button.textContent = current === 'PAUSED' ? 'Resume fixture inspection' : 'Pause visual inspection';
}
button.addEventListener('click', async () => render(await chrome.runtime.sendMessage({ type: current === 'PAUSED' ? 'RESUME' : 'PAUSE' })));
void chrome.runtime.sendMessage({ type: 'HEALTH' }).then(render);
setInterval(() => { void chrome.runtime.sendMessage({ type: 'STATUS' }).then(render); }, 500);
