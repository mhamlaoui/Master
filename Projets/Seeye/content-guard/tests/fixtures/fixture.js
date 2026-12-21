function addSample(source = '/images/allow.jpg') {
  const figure = document.createElement('figure'); const image = document.createElement('img');
  image.src = source; image.alt = 'Harmless dynamic sample';
  const caption = document.createElement('figcaption'); caption.textContent = 'Dynamic sample';
  const output = document.createElement('output'); output.textContent = 'Waiting for extension';
  figure.append(image,caption,output); document.querySelector('.samples').append(figure);
}
document.querySelector('#add').onclick = () => addSample();
document.querySelector('#swap').onclick = () => document.querySelector('#allow').src = '/images/restricted.png';
document.querySelector('#grid').onclick = () => { for (let i = 0; i < 24; i++) addSample(); };
