/*
  Bilas Laundry – script.js
  Isi file:
  1. Kalkulator biaya, estimasi selesai, dan tautan WhatsApp
  2. Simpan pesanan dan lacak status cucian (localStorage)
  3. Tombol tema terang/gelap
  4. Slider sebelum & sesudah
  5. Tombol kembali ke atas
*/

(function(){
  var WA="6281234567890";
  var $=function(i){return document.getElementById(i)};
  var rp=function(n){return "Rp"+Math.round(n).toLocaleString("id-ID")};
  function update(){
    var sel=$("layanan"),harga=+sel.value,kg=Math.min(50,Math.max(0,parseFloat($("berat").value)||0));
    var unit=sel.options[sel.selectedIndex].getAttribute("data-unit")||"kg";
    $("lblberat").textContent=unit=="kg"?"Perkiraan berat (kg)":"Jumlah ("+unit+")";
    var antar=$("antar").checked,ongkir=0,info="";
    if(antar){ongkir=(unit=="kg"&&kg>=5)?0:5000;info=ongkir?"Ongkos antar-jemput Rp5.000 (gratis mulai 5 kg).":"Antar-jemput gratis.";}
    else info="Anda mengantar dan mengambil sendiri ke toko.";
    if(kg<=0){ongkir=0;info="Masukkan jumlah lebih dari 0.";}
    var total=harga*kg+ongkir;
    var jam=+sel.options[sel.selectedIndex].getAttribute("data-jam")||48,d=new Date(Date.now()+jam*3600000);
    var est=d.toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long"})+(jam<=12?", sekitar pukul "+d.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}):"");
    $("estimasi").textContent=kg>0?"Estimasi selesai: "+est:"";
    $("total").textContent=rp(total);
    $("ongkir").textContent=info+" Total final menyesuaikan timbangan.";
    var teks="Halo Bilas Laundry, saya mau pesan:\n- Layanan: "+sel.options[sel.selectedIndex].text.split(" – ")[0]+
      "\n- Jumlah: "+kg+" "+unit+"\n- "+(antar?"Antar-jemput":"Antar sendiri")+
      "\n- Perkiraan total: "+rp(total)+"\n- Estimasi selesai: "+est+"\nAlamat: ";
    $("wa").href="https://wa.me/"+WA+"?text="+encodeURIComponent(teks);
  }
  ["layanan","berat","antar"].forEach(function(i){$(i).addEventListener("input",update)});
  update();
})();

/* Hari 9: pesanan, kode, dan lacak status (disimpan di browser) */
(function(){
  var KEY="bilas_pesanan",LANGKAH=["Dijemput","Dicuci","Disetrika","Diantar"],DETIK=20;
  var $=function(i){return document.getElementById(i)},aktif=null;
  function muat(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}}
  function simpan(l){try{localStorage.setItem(KEY,JSON.stringify(l))}catch(e){}}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function tahap(p){return Math.min(Math.floor((Date.now()-p.waktu)/1000/DETIK),LANGKAH.length-1)}
  function tampil(p){
    aktif=p?p.kode:null;
    if(!p){$("hasil").innerHTML='<p class="kosong">Kode tidak ditemukan. Periksa lagi atau buat pesanan baru di kalkulator.</p>';return}
    var t=tahap(p),li=LANGKAH.map(function(n,i){return'<li class="'+(i<t?"done":i==t?"now":"")+'">'+esc(n)+'</li>'}).join("");
    $("hasil").innerHTML='<div class="detail"><div><b>'+esc(p.kode)+'</b><span>'+esc(p.layanan)+' · '+esc(p.kg)+' '+esc(p.unit||'kg')+' · '+(p.antar?"antar-jemput":"antar sendiri")+'</span></div><strong>'+esc(p.total)+'</strong></div><ol class="steps">'+li+'</ol><p class="note">'+(t==3?"Cucian sudah diantar. Terima kasih!":"Status saat ini: "+LANGKAH[t])+'</p>';
  }
  function cari(k){var p=muat().filter(function(x){return x.kode==k.trim().toUpperCase()})[0];tampil(p)}
  function riwayat(){
    var l=muat();
    $("riwayat").innerHTML=l.length?l.map(function(p){return'<button type="button" class="chip" data-k="'+esc(p.kode)+'">'+esc(p.kode)+' · '+esc(p.total)+'</button>'}).join("")+'<button type="button" class="chip" data-hapus="1">Hapus riwayat</button>':'<p class="kosong">Belum ada pesanan tersimpan.</p>';
  }
  $("simpan").addEventListener("click",function(){
    var s=$("layanan"),p={kode:"BL-"+Math.floor(1000+Math.random()*9000),layanan:s.options[s.selectedIndex].text.split(" – ")[0],kg:+$("berat").value||0,unit:s.options[s.selectedIndex].getAttribute("data-unit")||"kg",antar:$("antar").checked,total:$("total").textContent,waktu:Date.now()};
    var l=muat();l.unshift(p);simpan(l.slice(0,10));
    $("kode").textContent="Pesanan tersimpan. Kode Anda: "+p.kode;
    var tb=document.createElement("button");tb.type="button";tb.className="chip";tb.textContent="Salin kode";
    tb.addEventListener("click",function(){
      if(navigator.clipboard){navigator.clipboard.writeText(p.kode).then(function(){tb.textContent="Tersalin \u2713"},function(){tb.textContent="Gagal menyalin"})}
      else{tb.textContent="Tidak didukung"}
    });
    $("kode").appendChild(tb);
    $("kodeinput").value=p.kode;tampil(p);riwayat();
    $("lacak").scrollIntoView({behavior:"smooth"});
  });
  $("cari").addEventListener("click",function(){cari($("kodeinput").value)});
  $("kodeinput").addEventListener("keydown",function(e){if(e.key=="Enter")cari(this.value)});
  $("riwayat").addEventListener("click",function(e){
    if(e.target.getAttribute&&e.target.getAttribute("data-hapus")){if(confirm("Hapus semua riwayat pesanan?")){simpan([]);aktif=null;$("hasil").innerHTML="";riwayat()}return}var k=e.target.getAttribute&&e.target.getAttribute("data-k");if(k){$("kodeinput").value=k;cari(k)}});
  setInterval(function(){if(aktif)cari(aktif)},2000);
  riwayat();
})();

/* Tombol tema terang/gelap */
(function(){
  var k="bilas_tema",d=document.documentElement,b=document.getElementById("tema"),t;
  function pasang(x){d.setAttribute("data-theme",x);b.textContent=x=="dark"?"\u2600\uFE0F":"\uD83C\uDF19";b.setAttribute("aria-pressed",x=="dark")}
  try{t=localStorage.getItem(k)}catch(e){}
  if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
  pasang(t);
  b.addEventListener("click",function(){t=t=="dark"?"light":"dark";pasang(t);try{localStorage.setItem(k,t)}catch(e){}});
})();

/* Slider sebelum & sesudah */
(function(){
  var r=document.getElementById("ba-range"),s=document.getElementById("ba-sesudah"),g=document.getElementById("ba-garis");
  function u(){s.style.clipPath="inset(0 0 0 "+r.value+"%)";g.style.left=r.value+"%"}
  r.addEventListener("input",u);u();
})();

/* Tombol kembali ke atas */
(function(){
  var b=document.getElementById("atas");
  function cek(){b.hidden=window.scrollY<400}
  window.addEventListener("scroll",cek,{passive:true});cek();
  b.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});
})();

/* Sapaan sesuai waktu di bagian atas halaman */
(function(){
  var j=new Date().getHours();
  var salam=j<11?"Selamat pagi":j<15?"Selamat siang":j<18?"Selamat sore":"Selamat malam";
  var h1=document.querySelector(".hero h1");
  if(!h1)return;
  var p=document.createElement("p");
  p.textContent=salam+"! Cucian menumpuk? Serahkan pada Bilas Laundry.";
  p.style.cssText="margin:0 0 10px;font-weight:600;color:var(--teal)";
  h1.parentNode.insertBefore(p,h1);
})();

/* Booking jemput cucian (disimpan di browser, lalu dikirim lewat WhatsApp) */
(function(){
  var f=document.getElementById("formbooking");
  if(!f)return;
  var KEY="bilas_booking",st=document.getElementById("bk-status"),tgl=document.getElementById("bk-tgl");
  var n=new Date();
  var fmt=function(dt){return dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0")+"-"+String(dt.getDate()).padStart(2,"0")};
  tgl.min=fmt(n);
  var besokStr=fmt(new Date(n.getTime()+86400000));
  tgl.value=besokStr;
  var v=function(i){return document.getElementById(i).value.trim()};
  function isiKontak(){try{var kt=JSON.parse(localStorage.getItem("bilas_kontak"));if(kt){document.getElementById("bk-nama").value=kt.nama||"";document.getElementById("bk-hp").value=kt.hp||""}}catch(e){}}
  isiKontak();
  f.addEventListener("submit",function(e){
    e.preventDefault();
    var d={nama:v("bk-nama"),hp:v("bk-hp"),alamat:v("bk-alamat"),tgl:v("bk-tgl"),jam:v("bk-jam"),catatan:v("bk-catatan")};
    if(!d.nama||!d.hp||!d.alamat||!d.tgl){st.textContent="Lengkapi nama, nomor HP, alamat, dan tanggal jemput.";return}
    if(!/^[0-9+\-\s]{8,16}$/.test(d.hp)){st.textContent="Nomor HP tidak valid.";return}
    try{localStorage.setItem("bilas_kontak",JSON.stringify({nama:d.nama,hp:d.hp}))}catch(x){}
    var kode="BK-"+Math.floor(1000+Math.random()*9000);
    try{var l=JSON.parse(localStorage.getItem(KEY))||[];l.unshift(Object.assign({kode:kode},d));localStorage.setItem(KEY,JSON.stringify(l.slice(0,10)))}catch(x){}
    var teks="Halo Bilas Laundry, saya mau booking jemput cucian ("+kode+"):\n- Nama: "+d.nama+"\n- HP: "+d.hp+"\n- Alamat: "+d.alamat+"\n- Jemput: "+d.tgl+", "+d.jam+(d.catatan?"\n- Catatan: "+d.catatan:"");
    var wa=document.getElementById("wa").href.split("wa.me/")[1].split("?")[0];
    st.textContent="Booking "+kode+" tersimpan. Membuka WhatsApp untuk konfirmasi.";
    window.open("https://wa.me/"+wa+"?text="+encodeURIComponent(teks),"_blank","noopener");
    f.reset();
    tgl.value=besokStr;
    isiKontak();
  });
})();

/* Animasi muncul saat digulir */
(function(){
  if(!("IntersectionObserver" in window))return;
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("tampak");io.unobserve(e.target)}});
  },{threshold:.12});
  document.querySelectorAll("section .wrap").forEach(function(x){x.classList.add("muncul");io.observe(x)});
})();

/* Penanda buka/tutup di bagian kontak */
(function(){
  var el=document.querySelector("#kontak .sub");
  if(!el)return;
  var n=new Date(),h=n.getHours()+n.getMinutes()/60;
  var buka=n.getDay()==0?(h>=9&&h<17):(h>=7&&h<20);
  var b=document.createElement("strong");
  b.textContent=buka?" ● Buka sekarang":" ● Sedang tutup";
  b.style.color=buka?"var(--teal)":"#C2410C";
  el.appendChild(b);
})();

/* Judul tab berubah saat ditinggal */
(function(){
  var asli=document.title;
  document.addEventListener("visibilitychange",function(){
    document.title=document.hidden?"Cucian menunggu \uD83E\uDDFA":asli;
  });
})();

/* Keranjang multi-layanan, kode promo, dan paket langganan */
(function(){
  var KEY="bilas_keranjang",$=function(i){return document.getElementById(i)};
  var PROMO={HEMAT10:{tipe:"persen",nilai:10,info:"Diskon 10%"},HEMAT5K:{tipe:"tetap",nilai:5000,info:"Potongan Rp5.000"}};
  var st=(function(){try{return JSON.parse(localStorage.getItem(KEY))||{items:[],promo:""}}catch(e){return{items:[],promo:""}}})();
  var rp=function(n){return "Rp"+Math.round(n).toLocaleString("id-ID")};
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function simpan(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
  function hitung(){
    var sub=st.items.reduce(function(a,x){return a+x.sub},0),p=PROMO[st.promo],disk=0;
    if(p)disk=p.tipe=="persen"?sub*p.nilai/100:Math.min(p.nilai,sub);
    var ongkir=st.items.length?((sub-disk)>=50000?0:5000):0;
    return{sub:sub,disk:disk,ongkir:ongkir,total:sub-disk+ongkir};
  }
  function render(){
    var r=hitung();
    var tl=document.querySelector('nav a[href="#keranjang"]');
    if(tl)tl.textContent=st.items.length?"Keranjang ("+st.items.length+")":"Keranjang";
    $("cart-list").innerHTML=st.items.length?st.items.map(function(x,i){
      return'<div class="item"><div><b>'+esc(x.nama)+'</b><small>'+esc(x.jumlah)+' '+esc(x.unit)+' × '+rp(x.harga)+'</small></div><div class="item-aksi"><button type="button" class="chip qty-btn" data-kurang="'+i+'" aria-label="Kurangi '+esc(x.nama)+'">−</button><button type="button" class="chip qty-btn" data-tambah="'+i+'" aria-label="Tambah '+esc(x.nama)+'">+</button><strong>'+rp(x.sub)+'</strong><button type="button" class="chip" data-hapus="'+i+'" aria-label="Hapus '+esc(x.nama)+'">Hapus</button></div></div>';
    }).join(""):'<p class="kosong">Keranjang masih kosong. Pilih layanan di kalkulator lalu klik "Tambah ke keranjang".</p>';
    $("c-sub").textContent=rp(r.sub);$("c-disk").textContent=r.disk?"-"+rp(r.disk):"Rp0";
    $("c-ongkir").textContent=r.ongkir?rp(r.ongkir):(st.items.length?"Gratis":"Rp0");$("c-total").textContent=rp(r.total);
    if(st.promo&&PROMO[st.promo])$("promo").value=st.promo;
  }
  function pesan(t){$("c-pesan").textContent=t}
  $("tambah").addEventListener("click",function(){
    var s=$("layanan"),o=s.options[s.selectedIndex],jml=Math.min(50,Math.max(0,parseFloat($("berat").value)||0));
    if(jml<=0){pesan("Masukkan jumlah lebih dari 0 di kalkulator.");return}
    var harga=+s.value,nama=o.text.split(" – ")[0],unit=o.getAttribute("data-unit")||"kg",info="Ditambahkan ke keranjang.";
    var ada=st.items.filter(function(x){return x.nama==nama&&x.unit==unit})[0];
    if(ada){
      ada.jumlah=Math.min(50,Math.round((ada.jumlah+jml)*10)/10);
      ada.sub=ada.harga*ada.jumlah;
      info="Jumlah "+nama+" diperbarui menjadi "+ada.jumlah+" "+unit+".";
    }else{
      if(st.items.length>=10){pesan("Maksimal 10 layanan per keranjang.");return}
      st.items.push({nama:nama,jumlah:jml,unit:unit,harga:harga,sub:harga*jml});
    }
    simpan();render();pesan(info);
    $("keranjang").scrollIntoView({behavior:"smooth"});
  });
  $("cart-list").addEventListener("click",function(e){
    var btn=e.target.closest?e.target.closest("button"):e.target;
    if(!btn||!btn.getAttribute)return;
    var h=btn.getAttribute("data-hapus"),k=btn.getAttribute("data-kurang"),t=btn.getAttribute("data-tambah");
    if(h!==null){var rm=st.items.splice(+h,1)[0];simpan();render();if(rm)pesan(rm.nama+" dihapus dari keranjang.");return}
    if(k!==null||t!==null){
      var idx=+(k!==null?k:t),it=st.items[idx];if(!it)return;
      var step=it.unit==="kg"?0.5:1;
      it.jumlah=Math.round((it.jumlah+(t!==null?step:-step))*10)/10;
      if(it.jumlah<=0){st.items.splice(idx,1);pesan(it.nama+" dihapus dari keranjang.")}
      else{it.jumlah=Math.min(50,it.jumlah);it.sub=it.harga*it.jumlah;pesan(it.nama+" diubah menjadi "+it.jumlah+" "+it.unit+".")}
      simpan();render();
    }
  });
  $("promo").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();$("pakai").click()}});
  $("pakai").addEventListener("click",function(){
    var k=$("promo").value.trim().toUpperCase();
    if(!k){st.promo="";simpan();render();pesan("Kode promo dihapus.");return}
    if(PROMO[k]){st.promo=k;simpan();render();pesan("Kode "+k+" dipakai: "+PROMO[k].info+".")}
    else pesan("Kode promo tidak dikenal.");
  });
  $("c-kosong").addEventListener("click",function(){if(!st.items.length)return;if(confirm("Kosongkan keranjang?")){st.items=[];st.promo="";$("promo").value="";simpan();render();pesan("Keranjang dikosongkan.")}});
  function nomor(){return $("wa").href.split("wa.me/")[1].split("?")[0]}
  $("c-wa").addEventListener("click",function(){
    if(!st.items.length){pesan("Keranjang masih kosong.");return}
    var r=hitung(),t="Halo Bilas Laundry, saya mau pesan:\n"+st.items.map(function(x){return"- "+x.nama+" "+x.jumlah+" "+x.unit+" = "+rp(x.sub)}).join("\n");
    if(r.disk)t+="\nPromo "+st.promo+": -"+rp(r.disk);
    t+="\nAntar-jemput: "+(r.ongkir?rp(r.ongkir):"gratis")+"\nTotal: "+rp(r.total)+"\nAlamat: ";
    window.open("https://wa.me/"+nomor()+"?text="+encodeURIComponent(t),"_blank","noopener");
  });
  document.querySelectorAll("[data-paket]").forEach(function(b){
    b.addEventListener("click",function(){
      var t="Halo Bilas Laundry, saya mau ambil paket langganan "+b.getAttribute("data-paket")+".\nNama: \nAlamat: ";
      window.open("https://wa.me/"+nomor()+"?text="+encodeURIComponent(t),"_blank","noopener");
    });
  });
  render();
})();

/* Ulasan pelanggan dan pencarian FAQ */
(function(){
  var KEY="bilas_ulasan",$=function(i){return document.getElementById(i)};
  function muat(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function bintang(n){return"\u2605\u2605\u2605\u2605\u2605".slice(0,n)+"\u2606\u2606\u2606\u2606\u2606".slice(0,5-n)}
  function render(){
    var l=muat(),tot=15,cnt=3+l.length;
    l.forEach(function(u){tot+=u.nilai});
    var rata=tot/cnt;
    $("u-rata").textContent=rata.toFixed(1).replace(".",",");
    $("u-bintang").textContent=bintang(Math.round(rata));
    $("u-jumlah").textContent="dari "+cnt+" ulasan";
    $("u-daftar").innerHTML=l.map(function(u){
      return'<figure><div class="stars" aria-label="'+u.nilai+' dari 5 bintang">'+bintang(u.nilai)+'</div><blockquote>'+esc(u.teks)+'</blockquote><figcaption><b>'+esc(u.nama)+'</b>Ulasan baru</figcaption></figure>';
    }).join("");
  }
  $("fulasan").addEventListener("submit",function(e){
    e.preventDefault();
    var u={nama:$("u-nama").value.trim(),nilai:+$("u-nilai").value,teks:$("u-teks").value.trim()};
    if(!u.nama||u.teks.length<10){$("u-pesan").textContent="Isi nama dan ulasan minimal 10 huruf.";return}
    var l=muat();l.unshift(u);
    try{localStorage.setItem(KEY,JSON.stringify(l.slice(0,6)))}catch(x){}
    this.reset();$("u-pesan").textContent="Terima kasih atas ulasan Anda!";render();
  });
  render();

  var c=$("faq-cari"),det=document.querySelectorAll(".faq details");
  c.addEventListener("input",function(){
    var q=c.value.trim().toLowerCase(),ada=0;
    det.forEach(function(d){
      var cocok=!q||d.textContent.toLowerCase().indexOf(q)>-1;
      d.hidden=!cocok;if(cocok)ada++;
    });
    $("faq-kosong").hidden=ada>0;
  });
})();

/* Rekomendasi paket berdasarkan kg per bulan */
(function(){
  var i=document.getElementById("kg-bulan"),o=document.getElementById("saran-hasil");
  if(!i)return;
  var KILO=9000,PAKET=[{n:"Hemat",kg:10,h:85000},{n:"Plus",kg:20,h:160000},{n:"Keluarga",kg:40,h:300000}];
  var rp=function(n){return "Rp"+Math.round(n).toLocaleString("id-ID")};
  function hitung(){
    var k=Math.min(100,Math.max(0,parseFloat(i.value)||0));
    if(k<=0){o.textContent="Masukkan jumlah kg per bulan.";return}
    var kiloan=k*KILO,best={n:"Kiloan reguler",total:kiloan};
    PAKET.forEach(function(p){
      var total=p.h+Math.max(0,k-p.kg)*KILO;
      if(total<best.total)best={n:"Paket "+p.n,total:total};
    });
    var hemat=kiloan-best.total;
    o.textContent=hemat>0
      ?"Rekomendasi: "+best.n+" ("+rp(best.total)+"). Hemat "+rp(hemat)+" dibanding kiloan ("+rp(kiloan)+")."
      :"Untuk "+k+" kg per bulan, kiloan reguler paling hemat ("+rp(kiloan)+").";
  }
  i.addEventListener("input",hitung);hitung();
})();

/* Tombol bagikan situs */
(function(){
  var b=document.getElementById("bagikan");
  if(!b)return;
  b.addEventListener("click",function(){
    var d={title:document.title,text:"Cek Bilas Laundry: cuci, setrika, dan antar-jemput.",url:location.href};
    if(navigator.share){navigator.share(d).catch(function(){})}
    else if(navigator.clipboard){navigator.clipboard.writeText(location.href).then(function(){b.textContent="Tautan tersalin \u2713"},function(){b.textContent="Gagal menyalin"})}
    else{b.textContent="Tidak didukung"}
  });
})();

/* Tekan "/" untuk langsung mencari di FAQ */
(function(){
  var c=document.getElementById("faq-cari");
  if(!c)return;
  document.addEventListener("keydown",function(e){
    var t=e.target.tagName;
    if(e.key=="/"&&t!="INPUT"&&t!="TEXTAREA"&&t!="SELECT"){e.preventDefault();c.focus();c.scrollIntoView({behavior:"smooth",block:"center"})}
  });
})();

/* Ingat pilihan terakhir di kalkulator */
(function(){
  var K="bilas_kalkulator",l=document.getElementById("layanan"),b=document.getElementById("berat"),a=document.getElementById("antar");
  if(!l||!b||!a)return;
  try{
    var s=JSON.parse(localStorage.getItem(K));
    if(s){
      l.selectedIndex=Math.min(l.options.length-1,Math.max(0,s.l|0));
      if(s.b!=null)b.value=s.b;
      a.checked=!!s.a;
      l.dispatchEvent(new Event("input"));
    }
  }catch(e){}
  function simpan(){try{localStorage.setItem(K,JSON.stringify({l:l.selectedIndex,b:b.value,a:a.checked}))}catch(e){}}
  [l,b,a].forEach(function(x){x.addEventListener("input",simpan);x.addEventListener("change",simpan)});
})();

/* Tahun otomatis di footer */
(function(){
  var t=document.getElementById("tahun");
  if(t)t.textContent=new Date().getFullYear();
})();

/* Klik pita promo untuk memakai kode HEMAT10 */
(function(){
  var bar=document.querySelector(".promo-bar"),p=document.getElementById("promo"),b=document.getElementById("pakai");
  if(!bar||!p||!b)return;
  bar.style.cursor="pointer";
  bar.title="Klik untuk memakai kode di keranjang";
  bar.addEventListener("click",function(){
    p.value="HEMAT10";b.click();
    document.getElementById("keranjang").scrollIntoView({behavior:"smooth"});
  });
})();

/* Menu navigasi responsif */
(function(){
  var btn=document.getElementById("menu-btn"),nav=document.getElementById("nav-menu");
  if(!btn||!nav)return;
  function tutup(){nav.classList.remove("open");btn.setAttribute("aria-expanded","false")}
  btn.addEventListener("click",function(e){
    e.stopPropagation();
    var buka=nav.classList.toggle("open");
    btn.setAttribute("aria-expanded",buka?"true":"false");
  });
  nav.querySelectorAll("a").forEach(function(a){a.addEventListener("click",tutup)});
  document.addEventListener("click",function(e){if(nav.classList.contains("open")&&!nav.contains(e.target)&&e.target!==btn)tutup()});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")tutup()});
})();

/* Efek busa-busa sabun terbang (gradiasi hijau & pink) dan animasi goyang-goyang */
(function(){
  var stage=document.getElementById("soap-stage"),btn=document.getElementById("busa-btn");
  if(!stage)return;
  var KEY="bilas_busa",reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var aktif=!reduced;
  try{var saved=localStorage.getItem(KEY);if(saved==="0")aktif=false}catch(e){}
  var TINT=["rgba(16,185,129,.26)","rgba(236,72,153,.26)","rgba(52,211,153,.24)","rgba(244,114,182,.26)"];
  var MAX_BUSA=16,timer=null,lastTrail=0;

  function syncUI(){
    document.documentElement.classList.toggle("no-busa",!aktif);
    if(btn){
      btn.setAttribute("aria-pressed",aktif?"true":"false");
      btn.title=aktif?"Jeda busa sabun terbang":"Aktifkan busa sabun terbang";
    }
  }

  function goyangkan(el){
    if(!el||reduced)return;
    el.classList.remove("goyang");
    void el.offsetWidth;
    el.classList.add("goyang");
  }

  function buatBusa(xVw){
    if(!aktif||reduced||document.hidden||stage.childElementCount>=MAX_BUSA)return;
    var b=document.createElement("span");
    b.className="soap-bubble";
    var sz=18+Math.random()*42;
    var dur=7.5+Math.random()*6;
    var sway=(Math.random()>.5?1:-1)*(16+Math.random()*34);
    var dx=(Math.random()-.5)*70;
    b.style.setProperty("--sx",(xVw!=null?xVw:(4+Math.random()*92)).toFixed(1)+"vw");
    b.style.setProperty("--sz",sz.toFixed(0)+"px");
    b.style.setProperty("--dur",dur.toFixed(2)+"s");
    b.style.setProperty("--sway",sway.toFixed(0)+"px");
    b.style.setProperty("--dx",dx.toFixed(0)+"px");
    b.style.setProperty("--tint",TINT[Math.floor(Math.random()*TINT.length)]);
    stage.appendChild(b);
    var dead=false;
    function hapus(){if(!dead){dead=true;if(b.parentNode)b.parentNode.removeChild(b)}}
    b.addEventListener("animationend",hapus);
    setTimeout(hapus,dur*1000+300);
  }

  function semburBusa(x,y,jumlah){
    if(!aktif||reduced)return;
    for(var i=0;i<(jumlah||4);i++){
      var p=document.createElement("span");
      p.className="soap-puff";
      var sz=10+Math.random()*16;
      var px=(Math.random()-.5)*64;
      var py=-26-Math.random()*54;
      p.style.left=x+"px";
      p.style.top=y+"px";
      p.style.setProperty("--sz",sz.toFixed(0)+"px");
      p.style.setProperty("--px",px.toFixed(0)+"px");
      p.style.setProperty("--py",py.toFixed(0)+"px");
      stage.appendChild(p);
      (function(el){setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},980)})(p);
    }
  }

  function pecahkanDi(x,y){
    if(!aktif||reduced)return false;
    var list=stage.querySelectorAll(".soap-bubble");
    for(var i=list.length-1;i>=0;i--){
      var r=list[i].getBoundingClientRect();
      if(x>=r.left-8&&x<=r.right+8&&y>=r.top-8&&y<=r.bottom+8){
        if(list[i].parentNode)list[i].parentNode.removeChild(list[i]);
        var pop=document.createElement("span");
        pop.className="soap-pop";
        pop.style.left=(r.left+r.width/2)+"px";
        pop.style.top=(r.top+r.height/2)+"px";
        stage.appendChild(pop);
        setTimeout(function(){if(pop.parentNode)pop.parentNode.removeChild(pop)},450);
        semburBusa(r.left+r.width/2,r.top+r.height/2,5);
        return true;
      }
    }
    return false;
  }

  function mulai(){
    if(timer)clearInterval(timer);
    if(!aktif||reduced||document.hidden)return;
    for(var i=0;i<7;i++){
      (function(idx){setTimeout(function(){buatBusa(6+idx*13+Math.random()*5)},idx*220)})(i);
    }
    timer=setInterval(function(){buatBusa()},950);
  }

  document.addEventListener("visibilitychange",function(){
    if(document.hidden){if(timer){clearInterval(timer);timer=null}}
    else if(aktif&&!reduced){mulai()}
  });

  if(btn){
    btn.addEventListener("click",function(){
      aktif=!aktif;
      try{localStorage.setItem(KEY,aktif?"1":"0")}catch(e){}
      syncUI();
      goyangkan(btn);
      if(aktif){
        mulai();
        var r=btn.getBoundingClientRect();
        semburBusa(r.left+r.width/2,r.top+r.height/2,6);
      }else{
        if(timer)clearInterval(timer);
        stage.innerHTML="";
      }
    });
  }

  document.addEventListener("click",function(e){
    if(!aktif||reduced)return;
    var x=e.clientX,y=e.clientY;
    if(x===0&&y===0)return;
    var popped=pecahkanDi(x,y);
    var target=e.target&&e.target.closest?e.target.closest(".btn,.card,.pk,.chip,.tema,.menu-btn,ol li,.testi figure,.hero-pills span"):null;
    if(target){
      goyangkan(target);
      if(!popped)semburBusa(x,y,4);
    }
  });

  document.addEventListener("pointermove",function(e){
    if(!aktif||reduced||e.pointerType==="touch")return;
    var now=Date.now();
    if(now-lastTrail<240)return;
    lastTrail=now;
    if(stage.childElementCount<MAX_BUSA+4)semburBusa(e.clientX,e.clientY,1);
  },{passive:true});

  ["tambah","simpan","pakai"].forEach(function(id){
    var el=document.getElementById(id);
    if(!el)return;
    el.addEventListener("click",function(){
      goyangkan(el.closest(".calc,.cart"));
      var r=el.getBoundingClientRect();
      semburBusa(r.left+r.width/2,r.top,6);
    });
  });

  ["formbooking","fulasan"].forEach(function(id){
    var f=document.getElementById(id);
    if(!f)return;
    f.addEventListener("submit",function(){
      goyangkan(f);
      var r=f.getBoundingClientRect();
      semburBusa(r.left+r.width/2,Math.max(80,r.top+40),7);
    });
  });

  syncUI();
  mulai();

  /* Pilih layanan cepat dari kartu ke kalkulator */
  var selLayanan=document.getElementById("layanan"),calcBox=document.getElementById("hitung");
  if(selLayanan&&calcBox){
    function pilihKartu(k){
      var idx=+k.getAttribute("data-layanan-idx");
      if(isNaN(idx)||!selLayanan.options[idx])return;
      selLayanan.selectedIndex=idx;
      selLayanan.dispatchEvent(new Event("input"));
      selLayanan.dispatchEvent(new Event("change"));
      calcBox.scrollIntoView({behavior:"smooth",block:"center"});
      goyangkan(calcBox);
      var r=k.getBoundingClientRect();
      semburBusa(r.left+r.width/2,r.top+r.height/2,6);
    }
    document.querySelectorAll(".card[data-layanan-idx]").forEach(function(k){
      k.addEventListener("click",function(){pilihKartu(k)});
      k.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();pilihKartu(k)}});
    });
  }

  /* Tombol pil cepat berat/jumlah di kalkulator */
  var qtyWrap=document.getElementById("berat-cepat"),beratIn=document.getElementById("berat");
  if(qtyWrap&&beratIn&&selLayanan){
    var chips=qtyWrap.querySelectorAll("[data-qty]");
    function syncChips(){
      var unit=selLayanan.options[selLayanan.selectedIndex].getAttribute("data-unit")||"kg";
      var val=parseFloat(beratIn.value);
      chips.forEach(function(c){
        var q=+c.getAttribute("data-qty");
        c.textContent=q+" "+unit+(unit==="kg"&&q===5?" (Gratis Ongkir)":"");
        c.classList.toggle("aktif",val===q);
      });
    }
    chips.forEach(function(c){
      c.addEventListener("click",function(){
        beratIn.value=c.getAttribute("data-qty");
        beratIn.dispatchEvent(new Event("input"));
        beratIn.dispatchEvent(new Event("change"));
        goyangkan(calcBox);
        syncChips();
      });
    });
    beratIn.addEventListener("input",syncChips);
    selLayanan.addEventListener("change",syncChips);
    selLayanan.addEventListener("input",syncChips);
    syncChips();
  }
})();

/* Penanda tautan navigasi aktif saat halaman digulir */
(function(){
  if(!("IntersectionObserver" in window))return;
  var links=document.querySelectorAll('#nav-menu a[href^="#"]');
  if(!links.length)return;
  var map={};
  links.forEach(function(a){map[a.getAttribute("href").slice(1)]=a});
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      var id=e.target.id;
      if(!map[id])return;
      links.forEach(function(a){a.classList.remove("aktif")});
      map[id].classList.add("aktif");
    });
  },{rootMargin:"-35% 0px -55% 0px"});
  Object.keys(map).forEach(function(id){var s=document.getElementById(id);if(s)io.observe(s)});
})();

/* Registrasi Service Worker untuk dukungan PWA */
(function(){
  if("serviceWorker" in navigator&&location.protocol.indexOf("http")===0){
    window.addEventListener("load",function(){
      navigator.serviceWorker.register("./sw.js").catch(function(){});
    });
  }
})();