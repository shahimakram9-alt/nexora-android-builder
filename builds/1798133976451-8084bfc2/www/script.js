var products=[
{id:1,name:"বিলাহী 1kg",cat:"sabji",emoji:"🍅",price:40,old:60},
{id:2,name:"আলু 1kg",cat:"sabji",emoji:"🥔",price:30,old:45},
{id:3,name:"ৰৌ মাছ 1kg",cat:"mas",emoji:"🐟",price:280,old:350},
{id:4,name:"মুৰ্গী মাংস 1kg",cat:"mas",emoji:"🍗",price:220,old:260},
{id:5,name:"চাউল 5kg",cat:"kirana",emoji:"🍚",price:299,old:350},
{id:6,name:"মচুৰ দালি 1kg",cat:"kirana",emoji:"🫘",price:110,old:140},
{id:7,name:"আপেল 1kg",cat:"fal",emoji:"🍎",price:150,old:200},
{id:8,name:"কল 1 dozen",cat:"fal",emoji:"🍌",price:60,old:80}
];
var cart=JSON.parse(localStorage.getItem('gbCart')||'[]');
var orders=JSON.parse(localStorage.getItem('gbOrders')||'[]');
var currentCat='all', searchQ='';

setTimeout(function(){
  document.getElementById('splash').style.opacity='0';
  setTimeout(function(){
    document.getElementById('splash').style.display='none';
    var u=localStorage.getItem('gbUser');
    if(u){ showApp(u); }else{ document.getElementById('loginPage').style.display='flex'; }
  },600);
},2400);

function doLogin(){
  var n=document.getElementById('name').value.trim(), p=document.getElementById('phone').value.trim();
  if(!n){err('নাম লিখা');return;}
  if(p.length<10){err('10 অংকৰ মোবাইল নম্বৰ দিয়া');return;}
  localStorage.setItem('gbUser',n); showApp(n);
}
function err(m){document.getElementById('err').innerText='⚠️ '+m;}
function showApp(n){
  document.getElementById('loginPage').style.display='none';
  document.getElementById('app').style.display='flex';
  document.getElementById('myName').innerText='👋 '+n;
  renderProducts(); renderCart(); renderOrders();
}
function showPage(p){
  ['home','cart','orders','admin'].forEach(function(x){
    document.getElementById(x+'Page').classList.remove('active');
    document.getElementById('btn-'+x).classList.remove('active');
  });
  document.getElementById(p+'Page').classList.add('active');
  document.getElementById('btn-'+p).classList.add('active');
  if(p=='admin') renderAdmin();
}
function renderProducts(){
  var box=document.getElementById('productGrid'); box.innerHTML='';
  products.filter(function(pr){return (currentCat=='all'||pr.cat==currentCat) && pr.name.toLowerCase().includes(searchQ.toLowerCase());}).forEach(function(pr){
    box.innerHTML+='<div class="card"><div class="emoji">'+pr.emoji+'</div><h4>'+pr.name+'</h4><div><span class="price">₹'+pr.price+'</span> <span class="old">₹'+pr.old+'</span></div><button class="addBtn" onclick="addCart('+pr.id+')">+ Cart ত দিয়া</button></div>';
  });
  if(!box.innerHTML) box.innerHTML='<p style="grid-column:1/3;text-align:center;color:#888;padding:20px">বস্তু পোৱা নগ\'ল 😢</p>';
}
function filterCat(c,el){currentCat=c;document.querySelectorAll('.catBtn').forEach(function(b){b.classList.remove('active')});el.classList.add('active');renderProducts();}
function searchItem(q){searchQ=q;renderProducts();}
function addCart(id){
  var f=cart.find(function(x){return x.id==id});
  if(f) f.qty++; else cart.push({id:id,qty:1});
  saveCart(); renderCart(); alert('✅ Cart ত দিলো!');
}
function saveCart(){localStorage.setItem('gbCart',JSON.stringify(cart));}
function renderCart(){
  var box=document.getElementById('cartList'); box.innerHTML=''; var total=0,count=0;
  cart.forEach(function(it){
    var pr=products.find(function(x){return x.id==it.id});
    total+=pr.price*it.qty; count+=it.qty;
    box.innerHTML+='<div class="cartItem"><div><b>'+pr.emoji+' '+pr.name+'</b><br><span style="color:#0B3D2E">₹'+pr.price+' x '+it.qty+' = ₹'+(pr.price*it.qty)+'</span></div><div><button onclick="changeQty('+pr.id+',-1)" style="padding:6px 10px">−</button> <button onclick="changeQty('+pr.id+',1)" style="padding:6px 10px">+</button></div></div>';
  });
  if(!cart.length) box.innerHTML='<p style="text-align:center;color:#888;padding:20px;background:#fff;border-radius:12px">Cart খালী আছে 🛒</p>';
  document.getElementById('totalPrice').innerText='₹'+total;
  document.getElementById('cartCount').innerText=count;
  document.getElementById('navCartCount').innerText=count;
}
function changeQty(id,d){
  var f=cart.find(function(x){return x.id==id}); f.qty+=d;
  if(f.qty<=0) cart=cart.filter(function(x){return x.id!=id});
  saveCart(); renderCart();
}
function placeOrder(){
  if(!cart.length){alert('আগতে Cart ত বস্তু দিয়া!');return;}
  var total=0,items=[];
  cart.forEach(function(it){var pr=products.find(function(x){return x.id==it.id}); total+=pr.price*it.qty; items.push(pr.name+' x'+it.qty);});
  orders.unshift({id:Date.now(),items:items.join(', '),total:total,time:new Date().toLocaleString('en-IN'),status:'Pending ⏳'});
  localStorage.setItem('gbOrders',JSON.stringify(orders));
  cart=[]; saveCart(); renderCart(); renderOrders();
  alert('🎉 Order হ\'ল! ₹'+total);
  showPage('orders');
}
function renderOrders(){
  var box=document.getElementById('orderList'); box.innerHTML='';
  if(!orders.length){box.innerHTML='<p style="text-align:center;color:#888;padding:20px;background:#fff;border-radius:12px">এতিয়ালৈকে Order নাই 📦</p>';return;}
  orders.forEach(function(o){box.innerHTML+='<div class="orderCard"><b>Order #'+o.id.toString().slice(-5)+'</b> <span style="float:right;color:#B8860B">'+o.status+'</span><p style="font-size:13px;color:#555;margin:6px 0">'+o.items+'</p><b>₹'+o.total+'</b></div>';});
}
function renderAdmin(){
  document.getElementById('statOrders').innerText=orders.length;
  document.getElementById('statMoney').innerText='₹'+orders.reduce(function(a,o){return a+o.total},0);
  var box=document.getElementById('adminOrders'); box.innerHTML='<h4 style="margin-bottom:10px">সকলো Order</h4>';
  if(!orders.length){box.innerHTML+='<p style="color:#888;background:#fff;padding:15px;border-radius:12px;text-align:center">Order অহা নাই</p>';return;}
  orders.forEach(function(o,i){box.innerHTML+='<div class="orderCard"><b>#'+o.id.toString().slice(-5)+'</b><p style="font-size:13px;margin:5px 0">'+o.items+'</p><b>₹'+o.total+'</b><br><button onclick="doneOrder('+i+')" style="margin-top:8px;padding:7px 14px;background:#25D366;color:#fff;border:none;border-radius:8px;font-weight:bold">✅ Delivery হ\'ল</button></div>';});
}
function doneOrder(i){orders[i].status='Delivered ✅';localStorage.setItem('gbOrders',JSON.stringify(orders));renderAdmin();renderOrders();}
function clearOrders(){if(confirm('সকলো Order মচিবা?')){localStorage.removeItem('gbOrders');location.reload();}}