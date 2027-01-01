(()=>{
const bridge=$('#bridge'),view=$('#logView'),welcome=$('#welcome');
const years=[2008,2011,2019,2021,2026],names=['Офис на Большом','Секретная лаборатория','Счастливый отказ','Голосовые технологии','HR-отсек Just AI'];
const music=new Audio('flight.mp3'),typing=new Audio('keys.mp3');
music.loop=true;music.volume=.16;typing.volume=.3;
let sound=Snd.on, timer, playing, page=0, returning=false;
const seen=new Set(),times={};
const external=$('#external');external.textContent='Смотреть весь ролик ▶';
external.onclick=e=>{
 e.preventDefault();clean();music.pause();
 view.innerHTML='<h2>К-50 — На орбите</h2><div id="screen"><iframe src="https://justaillcc-my.sharepoint.com/personal/e_kuvaldina_just-ai_com/_layouts/15/embed.aspx?UniqueId=fd43a7e2-8423-4464-90cb-537a573c79f8&embed=%7B%22ust%22%3Atrue%2C%22hv%22%3A%22CopyEmbedCode%22%7D&referrer=StreamWebApp&referrerScenario=EmbedDialog.Create" style="width:100%;aspect-ratio:16/9;border:0" scrolling="no" allowfullscreen title="К-50 — На орбите.mp4"></iframe></div>';
 const row=document.createElement('div');row.className='row';
 const fallback=btn('Смотреть без входа',()=>{const v=playing=document.createElement('video');v.controls=true;v.playsInline=true;v.src=external.href;v.style.width='100%';$('#screen').replaceChildren(v);fallback.remove();v.play().catch(()=>{})},true);
 row.append(btn('← К звёздам',chart),fallback);view.append(row)
};
function play(a){if(sound)a.play().catch(()=>{})}
function clean(){
 clearInterval(timer);typing.pause();
 if(playing){playing.pause();playing.removeAttribute('src');playing.load();playing=null}
 view.replaceChildren();welcome.hidden=true;view.hidden=false;bridge.scrollTop=0;
}
function btn(label,fn,primary=false){
 const b=document.createElement('button');b.className=primary?'launch':'soft';b.textContent=label;b.onclick=fn;return b
}
const audio=btn('',()=>{sound=!sound;audioLabel();if(!sound){music.pause();typing.pause()}else if(!playing)play(music)});
function audioLabel(){audio.textContent=sound?'♫ Вкл':'♫ Выкл';audio.setAttribute('aria-label',sound?'Выключить фоновую музыку':'Включить фоновую музыку')}
audioLabel();bridge.querySelector('header').append(audio);
function route(){
 clean();music.pause();bridge.hidden=true;$('#mute').hidden=false;
 if(Snd.ctx)Snd.ctx.resume();showMap();$('#mapArea .node').focus()
}
function home(){clean();welcome.hidden=false;view.hidden=true;music.pause()}
function boot(){
 clean();typing.currentTime=0;play(typing);
 const lines=['> ИНИЦИАЛИЗАЦИЯ СИСТЕМЫ...','> ЗАГРУЗКА J.AI...','> ИДЕНТИФИКАЦИЯ КАПИТАНА...','','КАПИТАН: КИРИЛЛ ПЕТРОВ','УРОВЕНЬ: 50','СТАТУС: ЛЕГЕНДА'].join('\n');
 view.innerHTML='<div class="terminal"><pre></pre><progress max="100" value="0"></progress><b>0%</b></div>';
 const next=btn('Пропустить загрузку',()=>slide(0));view.append(next);
 let n=0;timer=setInterval(()=>{
  n+=2;const p=Math.min(100,Math.floor(n*100/lines.length));
  $('.terminal pre').textContent=lines.slice(0,n);$('.terminal progress').value=p;$('.terminal b').textContent=p+'%';
  if(p===100){clearInterval(timer);typing.pause();next.className='launch';next.textContent='Далее →';play(music)}
 },matchMedia('(prefers-reduced-motion: reduce)').matches?1:62)
}
const slides=[
 ['ЭКСПЕДИЦИЯ К-50','Добро пожаловать на борт!','Капитан, с вами Джей. Ваша вселенная расширилась до 50 световых лет.','Далее →'],
 ['БОРТОВОЙ ЖУРНАЛ','Пять сигналов из прошлого','Я нанёс их на карту. Нажимайте на звёзды, чтобы открыть сообщения экипажа.','К звёздам →'],
 ['JUST AI   /   2026','Привет из HR-отсека!','Кирилл, ты уже 50 лет ведёшь эту вселенную. А обязательное обучение так и не прошёл. Непорядок!','И что теперь? →'],
 ['ОБУЧЕНИЕ   /   0%','Экспедиция К-50','Назначаем тебе пять миссий. На маршруте собери четыре осколка звёздной карты, чтобы узнать тайный код.','А сроки? →'],
 ['HR-ОТСЕК   /   КОНЕЦ СВЯЗИ','Прямо сейчас!','Отказ не принимается. Уважительных причин не бывает, я проверяла. Удачи, капитан!','Вернуться к звёздам →'],
 ['СИГНАЛ ПОВРЕЖДЁН','Капитан, приём!','Звёздная карта распалась на четыре осколка. Только вы можете её восстановить. Маршрут загружен.','Начать экспедицию →']
];
function slide(i){
 clean();play(music);const [tag,title,desc,label]=slides[i];
 view.innerHTML='<article class="message"><div class="orbit"><div class="jay"></div></div><b>'+tag+'</b><h2>'+title+'</h2><p>'+desc+'</p></article>';
 if(i===5){$('.message').classList.add('alert');$('.message').insertAdjacentHTML('beforeend','<div class="shards">◇　◇　◇　◇</div>')}
 const actions=document.createElement('div');actions.className='row';
 actions.append(btn(i===0?'Назад':i===2||i===5?'К звёздам':'← Назад',()=>i===0?home():i===2||i===5?chart():slide(i-1)),
 btn(label,()=>{if(i===4)seen.add(4);if(i===5)route();else if(i===1||i===4)chart();else slide(i+1)},true));view.append(actions)
}
function chart(){
 clean();play(music);
 const done=seen.size===5;
 view.innerHTML='<h2>Бортовой журнал</h2><div class="count">Сигналы экипажа · '+seen.size+' из 5</div><div class="sky"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="10,53 30,22 50,53 70,22 90,53" fill="none" stroke="#a5caff" stroke-width="2" stroke-dasharray="5 6" vector-effect="non-scaling-stroke"/></svg></div>';
 const sky=$('.sky');const next=years.findIndex((_,i)=>!seen.has(i));
 years.forEach((year,i)=>{
 const b=btn('',()=>i===4?slide(2):watch(i));b.className='signal'+(seen.has(i)?' read':i===next?' pulse':'');
 b.style.left=10+20*i+'%';b.style.top=(i%2?22:53)+'%';
 b.innerHTML='<span>★</span><strong>'+year+'</strong><small>'+names[i]+'</small>';
 b.setAttribute('aria-label',year+' '+names[i]+(seen.has(i)?', открыто':''));sky.append(b)
 });
 const row=document.createElement('div');row.className='row';
 row.append(btn('К началу',home),btn(done?'Получить задание →':returning?'Вернуться к игре':'Пропустить журнал →',done?()=>slide(5):route,done));view.append(row,external);
 if(!done){const hint=document.createElement('p');hint.textContent='Открой все сообщения по очереди — от 2008 до 2026 года.';hint.style.cssText='color:#cdeaff;font-size:clamp(15px,2.1vw,19px);margin:10px auto 0;text-align:center';view.append(hint)}
}
function watch(i){
 clean();music.pause();const yr=years[i];
 view.innerHTML='<h2>'+yr+' · '+names[i]+'</h2><div id="screen"></div>';
 const v=playing=document.createElement('video');v.controls=true;v.playsInline=true;v.src=''+yr+'.mp4';v.title=names[i];
 const screen=$('#screen');screen.style.transformOrigin=(10+i*20)+'% '+(i%2?22:53)+'%';screen.append(v);
 v.onloadedmetadata=()=>{if(times[i]&&times[i]<v.duration-1)v.currentTime=times[i]};
 function back(){
 if(v!==playing)return;
 times[i]=v.ended?0:v.currentTime;v.pause();v.onended=null;
 const a=screen.animate([{transform:'scale(1)'},{transform:'scale(.02)',opacity:0}],{duration:320,fill:'forwards'});
 a.onfinish=()=>{if(playing===v)chart()}
 }
 v.onended=back;v.onplaying=()=>seen.add(i);
 v.onerror=()=>{if(v===playing&&v.hasAttribute('src'))screen.after('Видео не загрузилось. Откройте полный ролик по ссылке ниже.')};
 screen.animate([{transform:'scale(.04)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:380,easing:'ease-out'});
 view.append(btn('← К звёздам',back),external);v.play().catch(()=>{})
}
$('#openLog').onclick=boot;
$('#replay').onclick=()=>{returning=true;$('#map').hidden=true;$('#mute').hidden=true;bridge.hidden=false;if(Snd.ctx)Snd.ctx.suspend();chart()};
if(previewMode)route();else $('#mute').hidden=true;
})();




