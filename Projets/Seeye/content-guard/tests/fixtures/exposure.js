const query=new URLSearchParams(location.search);
let tick=0;function animate(){document.querySelector('#clock').style.background=(++tick%2)?'black':'white';if(query.get('load')){const until=performance.now()+20;while(performance.now()<until){Math.sqrt(Math.random());}}requestAnimationFrame(animate);}requestAnimationFrame(animate);
