'use strict';

// Configuração dos efeitos. volume: 0 a 1 | fade: duração da pausa gradual em ms.
const EFEITOS = [
  { arquivo:'01-abertura.mp3', cor:'#e0b45c', cena:'Início da apresentação', nome:'Abertura', dica:'Áudio de abertura da apresentação.', volume:1, fade:1500, loop:false },
  { arquivo:'02-vento-passaros.mp3', cor:'#7fb69e', cena:'Abertura: no topo da colina', nome:'Vento e pássaros', dica:'Deixe tocando bem baixinho enquanto as três árvores falam sobre seus sonhos.', volume:.25, fade:1500, loop:true },
  { arquivo:'03-machado.mp3', cor:'#d08a4e', cena:'Transição da cena 1 para a 2: chegada dos lenhadores', nome:'Golpes de machado', dica:'Quando a 3ª árvore terminar a fala, corte a música e solte o som do machado.', volume:1, fade:0, loop:false },
  { arquivo:'04-arvore-caindo.mp3', cor:'#b08968', cena:'Transição da cena 1 para a 2: chegada dos lenhadores', nome:'Árvore caindo', dica:'Entra logo depois dos golpes de machado.', volume:1, fade:0, loop:false },
  { arquivo:'05-grilos.mp3', cor:'#8c8fe0', cena:'Cena 2: o estábulo e o barco', nome:'Grilos à noite', dica:'Som de fundo. Passa a sensação de solidão enquanto o narrador fala das frustrações.', volume:.4, fade:1500, loop:true },
  { arquivo:'06-coro-celestial.mp3', cor:'#e69ab0', cena:'Cena 3: o milagre de Belém', nome:'Coro celestial', dica:'Para o momento do milagre. Depois, entre com Noite Feliz.', volume:.8, fade:800, loop:false },
  { arquivo:'07-trovao.mp3', cor:'#6aa6d9', cena:'Cena 4: Jesus no barco', nome:'Trovão e tempestade', dica:'Quando o narrador disser “emudece”, aperte Pausar: o som corta na hora e fica o silêncio total.', volume:1, fade:0, loop:true },
  { arquivo:'08-martelada.mp3', cor:'#c9c3b6', cena:'Cena 4: o caminho da cruz', nome:'Martelada em prego', dica:'Aperte Começar 3 vezes, devagar e firme, enquanto o narrador fala da crucificação.', volume:1, fade:0, loop:false }
];

const grade = document.querySelector('#grade');
const volumeGeral = document.querySelector('#volume-geral');
const valorVolume = document.querySelector('#valor-volume');
const botaoPararTudo = document.querySelector('#parar-tudo');
const statusGeral = document.querySelector('#status-geral');
const statusContainer = document.querySelector('.status-geral');
const tempo = (s) => Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2,'0')}` : '0:00';
const volumeFinal = (cue) => cue.volume * Number(volumeGeral.value);
const cues = [];

function atualizarStatusGeral() {
  const ativos = cues.filter(({audio}) => !audio.paused).length;
  statusGeral.textContent = ativos ? `${ativos} ${ativos === 1 ? 'faixa tocando' : 'faixas tocando'}` : 'Sistema pronto';
  statusContainer.classList.toggle('ativo', ativos > 0);
}

function marcar(cue) {
  const {audio,pad} = cue;
  pad.classList.toggle('tocando', !audio.paused);
  pad.classList.toggle('pausado', audio.paused && audio.currentTime > 0);
  atualizarStatusGeral();
}

function atualizar(cue) {
  const {audio,pad} = cue;
  const total = audio.duration;
  pad.style.setProperty('--progresso', Number.isFinite(total) && total > 0 ? audio.currentTime / total : 0);
  pad.querySelector('.tempo').textContent = `${tempo(audio.currentTime)} / ${tempo(total)}`;
}

function criarEfeito(e) {
  const pad = document.createElement('article');
  pad.className = 'pad';
  pad.style.setProperty('--cor', e.cor);
  // Os textos são inseridos via textContent para evitar interpretação como HTML.
  const cena = document.createElement('p'); cena.className = 'cena'; cena.textContent = e.cena;
  const nome = document.createElement('h3'); nome.className = 'efeito'; nome.textContent = e.nome;
  const dica = document.createElement('p'); dica.className = 'dica'; dica.textContent = e.dica;
  const controles = document.createElement('div'); controles.className = 'controles';
  const iniciar = document.createElement('button'); iniciar.type = 'button'; iniciar.className = 'comecar'; iniciar.textContent = '▶ Começar';
  const pausarBtn = document.createElement('button'); pausarBtn.type = 'button'; pausarBtn.className = 'pausar'; pausarBtn.textContent = 'Ⅱ Pausar';
  const loopBtn = document.createElement('button'); loopBtn.type = 'button'; loopBtn.className = 'loop'; loopBtn.textContent = '↻ Loop'; loopBtn.setAttribute('aria-pressed', String(e.loop)); loopBtn.setAttribute('aria-label', `Alternar loop de ${e.nome}`);
  controles.append(iniciar, pausarBtn, loopBtn);
  const barra = document.createElement('div'); barra.className = 'barra'; barra.setAttribute('role','progressbar'); barra.setAttribute('aria-label',`Progresso de ${e.nome}`); barra.setAttribute('aria-valuemin','0'); barra.setAttribute('aria-valuemax','100');
  const progresso = document.createElement('span'); progresso.className = 'progresso'; barra.append(progresso);
  const rodape = document.createElement('p'); rodape.className = 'rodape';
  const estado = document.createElement('span'); estado.className = 'estado'; estado.setAttribute('aria-label','Estado da faixa');
  const relogio = document.createElement('span'); relogio.className = 'tempo'; relogio.textContent = '0:00 / 0:00'; rodape.append(estado,relogio);
  const barras = document.createElement('span'); barras.className = 'barras'; barras.setAttribute('aria-hidden','true');
  for(let i=0;i<4;i++) barras.append(document.createElement('i'));
  pad.append(cena,nome,dica,controles,barra,rodape,barras); grade.append(pad);

  const audio = new Audio(`src/audio/${encodeURIComponent(e.arquivo)}`);
  audio.preload = 'metadata'; audio.loop = e.loop;
  const cue = {pad,audio,volume:e.volume,fade:e.fade,timer:null,fading:false};
  audio.addEventListener('play',()=>marcar(cue));
  audio.addEventListener('pause',()=>marcar(cue));
  audio.addEventListener('timeupdate',()=>{ atualizar(cue); barra.setAttribute('aria-valuenow', String(audio.duration ? Math.round(audio.currentTime/audio.duration*100) : 0)); });
  audio.addEventListener('loadedmetadata',()=>atualizar(cue));
  audio.addEventListener('ended',()=>{audio.currentTime=0;marcar(cue);atualizar(cue)});
  audio.addEventListener('error',()=>{pad.classList.add('sem-audio'); estado.textContent='Verifique o arquivo';});
  iniciar.addEventListener('click',()=>tocar(cue));
  pausarBtn.addEventListener('click',()=>pausar(cue));
  loopBtn.addEventListener('click',()=>{audio.loop=!audio.loop;loopBtn.setAttribute('aria-pressed',String(audio.loop));});
  cues.push(cue);
}

function tocar(cue) {
  const {audio} = cue;
  clearInterval(cue.timer); cue.timer=null; cue.fading=false;
  if(!audio.paused) audio.currentTime=0;
  audio.volume=volumeFinal(cue);
  audio.play().catch(()=>{cue.pad.classList.add('sem-audio'); atualizarStatusGeral();});
}

function pausar(cue,{fade=cue.fade,zerar=false}={}) {
  const {audio}=cue;
  clearInterval(cue.timer); cue.timer=null;
  const concluir=()=>{cue.fading=false;audio.pause();if(zerar)audio.currentTime=0;marcar(cue);atualizar(cue);};
  if(audio.paused || !fade) return concluir();
  const passos=20, inicio=audio.volume; let i=0; cue.fading=true;
  cue.timer=setInterval(()=>{
    audio.volume=Math.max(0,inicio*(1-(++i/passos)));
    if(i>=passos){clearInterval(cue.timer);cue.timer=null;concluir();}
  },fade/passos);
}

EFEITOS.forEach(criarEfeito);
document.querySelector('#contador-faixas').textContent=String(EFEITOS.length).padStart(2,'0');

volumeGeral.addEventListener('input',()=>{
  valorVolume.value=`${Math.round(Number(volumeGeral.value)*100)}%`;
  cues.forEach(cue=>{if(!cue.audio.paused&&!cue.fading)cue.audio.volume=volumeFinal(cue)});
});

botaoPararTudo.addEventListener('click',()=>cues.forEach(cue=>pausar(cue,{fade:250,zerar:true})));

// Atalho de teclado: Escape interrompe todos os efeitos.
document.addEventListener('keydown',(event)=>{
  if(event.key==='Escape') botaoPararTudo.click();
});
