(function(){
  var form=document.getElementById('form'),input=document.getElementById('eposta'),dugme=document.getElementById('dugme'),
      durum=document.getElementById('durum'),basari=document.getElementById('basari'),bm=document.getElementById('basari-metin');
  var YAYGIN={'gmai.com':'gmail.com','gmial.com':'gmail.com','gmal.com':'gmail.com','gmil.com':'gmail.com','gamil.com':'gmail.com','gmail.co':'gmail.com','gmail.con':'gmail.com','gmail.cm':'gmail.com','gmaill.com':'gmail.com','gnail.com':'gmail.com','hotmial.com':'hotmail.com','hotmai.com':'hotmail.com','hotmail.co':'hotmail.com','outlok.com':'outlook.com','yaho.com':'yahoo.com'};
  function oneri(e){var p=e.split('@');if(p.length!==2)return '';var d=p[1].toLowerCase();return YAYGIN[d]?p[0]+'@'+YAYGIN[d]:'';}
  function hata(m){durum.className='durum hata';durum.innerHTML='';durum.appendChild(document.createTextNode(m));}
  if(/iPhone|iPad|iPod/i.test(navigator.userAgent)){
    var n=document.createElement('p');n.className='kucuk';n.textContent='Şu an beta sadece Android telefonlarda. iPhone sürümü çok yakında App Store\'da!';form.parentNode.insertBefore(n,form);
  }
  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    var e=input.value.trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)){hata('Geçerli bir Gmail adresi yaz.');input.focus();return;}
    var o=oneri(e);
    if(o&&!form.dataset.onay){
      durum.className='durum hata oneri';durum.innerHTML='';
      durum.appendChild(document.createTextNode('Bunu mu demek istedin: '));
      var b=document.createElement('button');b.type='button';b.textContent=o;b.onclick=function(){input.value=o;durum.textContent='';};
      durum.appendChild(b);durum.appendChild(document.createTextNode(' ? Doğruysa tekrar bas.'));
      form.dataset.onay='1';return;
    }
    dugme.disabled=true;dugme.textContent='Gönderiliyor…';durum.textContent='';durum.className='durum';
    fetch('/api/beta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({eposta:e,oyun:'gladius',platform:'android',site:form.site.value})})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,status:r.status,j:j};});})
    .then(function(res){
      if(res.ok||res.status===409){
        if(res.status===409)bm.textContent='Bu adres zaten listede. Davet linki birkaç gün içinde Gmail adresine gelecek.';
        form.style.display='none';basari.classList.add('goster');basari.focus();
        return;
      }
      hata(res.j.hata||'Kayıt alınamadı. Biraz sonra tekrar dene.');
    })
    .catch(function(){hata('Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.');})
    .then(function(){dugme.disabled=false;dugme.textContent='BETAYA KATIL ⚔️';});
  });
  input.addEventListener('input',function(){delete form.dataset.onay;});
  document.getElementById('yukari').addEventListener('click',function(ev){ev.preventDefault();document.getElementById('kayit').scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){if(form.style.display!=='none')input.focus();},500);});
})();
