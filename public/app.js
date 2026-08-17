const API = "/api";
let cart = JSON.parse(localStorage.getItem("shopsphere_cart") || "[]");
let token = localStorage.getItem("shopsphere_token") || "";
let currentUser = JSON.parse(localStorage.getItem("shopsphere_user") || "null");

const emoji = { Electronics:"📱", Fashion:"👗", Home:"🛋️", Beauty:"💄", Sports:"👟", Books:"📚" };

function toast(msg){
  const el=document.getElementById("toast"); el.textContent=msg; el.style.display="block";
  setTimeout(()=>el.style.display="none",2500);
}
function saveCart(){localStorage.setItem("shopsphere_cart",JSON.stringify(cart));document.getElementById("cartCount").textContent=cart.reduce((s,i)=>s+i.quantity,0)}
async function api(path, options={}){
  const headers={"Content-Type":"application/json",...(options.headers||{})};
  if(token) headers.Authorization=`Bearer ${token}`;
  const res=await fetch(API+path,{...options,headers});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.message||"Something went wrong");
  return data;
}
async function loadProducts(){
  const search=encodeURIComponent(document.getElementById("search").value);
  const category=encodeURIComponent(document.getElementById("category").value);
  const grid=document.getElementById("productsGrid");
  grid.innerHTML='<div class="empty">Loading products...</div>';
  try{
    const products=await api(`/products?search=${search}&category=${category}`);
    if(!products.length){grid.innerHTML='<div class="empty">No products found.</div>';return}
    grid.innerHTML=products.map(p=>`
      <article class="card">
        <div class="pic">${emoji[p.category]||"🛍️"}</div>
        <div class="info">
          <button class="buy" onclick="addToCart('${p._id}')">＋ Cart</button>
          <h3>${escapeHtml(p.name)}</h3>
          <div class="vendor">${escapeHtml(p.seller?.storeName || p.seller?.name || "Marketplace seller")}</div>
          <div class="price">₹${Number(p.price).toLocaleString("en-IN")}</div>
          <div class="vendor">⭐ ${p.rating || "New"} · ${p.stock} in stock</div>
        </div>
      </article>`).join("");
  }catch(e){grid.innerHTML=`<div class="empty error">${e.message}</div>`}
}
async function addToCart(id){
  try{
    const products=await api("/products");
    const p=products.find(x=>x._id===id);
    if(!p)return;
    const existing=cart.find(x=>x.product===id);
    if(existing) existing.quantity++;
    else cart.push({product:id,name:p.name,price:p.price,quantity:1});
    saveCart(); toast("Added to cart");
  }catch(e){toast(e.message)}
}
function openCart(){
  const body=cart.length?cart.map((i,idx)=>`<div class="cartItem"><span>${escapeHtml(i.name)} × ${i.quantity}</span><b>₹${(i.price*i.quantity).toLocaleString("en-IN")}</b><button onclick="removeCart(${idx})">×</button></div>`).join(""):'<div class="empty">Your cart is empty.</div>';
  const total=cart.reduce((s,i)=>s+i.price*i.quantity,0);
  showModal(`<h2>Your Cart</h2>${body}<div class="cartTotal">Total: ₹${total.toLocaleString("en-IN")}</div>${cart.length?`<button class="primary" style="width:100%;margin-top:18px" onclick="checkout()">Checkout</button>`:""}`);
}
function removeCart(i){cart.splice(i,1);saveCart();openCart()}
async function checkout(){
  if(!currentUser){showAuth("login");return}
  if(currentUser.role!=="customer"){toast("Login as a customer to place an order");return}
  const address=prompt("Enter delivery address:");
  if(!address)return;
  try{
    await api("/orders",{method:"POST",body:JSON.stringify({items:cart,address})});
    cart=[];saveCart();closeModal();toast("Order placed successfully!");
    loadProducts();
  }catch(e){toast(e.message)}
}
function showAuth(mode,forcedRole){
  const seller=forcedRole==="seller";
  showModal(`
    <h2>${mode==="login"?"Welcome back":"Create account"}</h2>
    <form class="form" onsubmit="submitAuth(event,'${mode}')">
      ${mode==="register"?`<label>Name</label><input id="name" required placeholder="Your name">`:""}
      <label>Email</label><input id="email" type="email" required placeholder="you@example.com">
      <label>Password</label><input id="password" type="password" required minlength="6" placeholder="••••••••">
      ${mode==="register"?`<label>Account type</label><select id="role"><option value="${seller?"seller":"customer"}">${seller?"Seller":"Customer"}</option>${seller?"":"<option value='seller'>Seller</option>"}</select><input id="storeName" placeholder="Store name (for sellers)">`:""}
      <button class="primary" type="submit">${mode==="login"?"Login":"Create account"}</button>
      <div class="vendor">${mode==="login"?"New here? Create an account.":"Already registered? Login from the top."}</div>
    </form>`);
}
async function submitAuth(e, mode) {
  e.preventDefault();

  try {
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const nameInput = document.getElementById("name");
    const roleInput = document.getElementById("role");

    const body = {
      email: emailInput.value.trim(),
      password: passwordInput.value
    };

    if (mode === "register") {
      body.name = nameInput.value.trim();
      body.role = roleInput.value=="vendor"?"seller":roleInput.value;
    }

    // IMPORTANT: data is created HERE before using data.token/data.user
    const data = await api(`/auth/${mode}`, {
      method: "POST",
      body: JSON.stringify(body)
    });

    token = data.token;
    currentUser = data.user;

    localStorage.setItem("shopsphere_token", token);
    localStorage.setItem(
      "shopsphere_user",
      JSON.stringify(currentUser)
    );

    closeModal();

    toast(`Welcome, ${currentUser.name}!`);

    loadProducts();

  } catch (err) {
    console.error(err);
    toast(err.message || "Something went wrong");
  }
}
function showModal(html){document.getElementById("modalContent").innerHTML=html;document.getElementById("modal").classList.remove("hidden")}
function closeModal(){document.getElementById("modal").classList.add("hidden")}
function escapeHtml(s=""){return s.replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
saveCart();loadProducts();