
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const plan = params.get('plan') || 'Pro';
  const price = params.get('price') || '699';

  // Update plan & summary
  document.getElementById('selectedPlan').textContent = `${plan} — $${price}/month`;
  document.getElementById('summaryPlan').textContent = plan;
  document.getElementById('summaryPrice').textContent = `$${price}`;
  document.getElementById('summaryTotal').textContent = `$${price}`;

  // Elements
  const cardNumberInput = document.getElementById('cardNumber');
  const cardNameInput = document.getElementById('cardName');
  const expiryInput = document.getElementById('expiry');
  const cvcInput = document.getElementById('cvc');
  const emailInput = document.getElementById('email');

  const previewNumber = document.getElementById('previewNumber');
  const previewName = document.getElementById('previewName');
  const previewExpiry = document.getElementById('previewExpiry');
  const cardBrandLabel = document.getElementById('cardBrand');
  const brandTop = document.getElementById('brandTop');

  const payBtn = document.getElementById('payBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const formError = document.getElementById('formError');
  const successBanner = document.getElementById('success');

  // Card brand detection
  function detectCardBrand(num) {
    const n = num.replace(/\D/g,'');
    if (/^4/.test(n)) return 'Visa';
    if (/^(5[1-5]|2[2-7])/.test(n)) return 'Mastercard';
    if (/^3[47]/.test(n)) return 'American Express';
    if (/^6(?:011|5)/.test(n)) return 'Discover';
    return 'Unknown';
  }

  function luhnCheck(cardNum) {
    const digits = cardNum.replace(/\D/g,'').split('').reverse().map(d => parseInt(d,10));
    let sum = 0;
    for (let i=0;i<digits.length;i++){
      let val = digits[i];
      if (i % 2 === 1) { val *=2; if(val>9) val-=9; }
      sum += val;
    }
    return sum % 10 === 0;
  }

  // Card number formatting
  cardNumberInput.addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g,'').slice(0,19);
    const brand = detectCardBrand(v);
    let parts = [];
    if (brand === 'American Express') {
      parts.push(v.slice(0,4));
      if(v.length>4) parts.push(v.slice(4,10));
      if(v.length>10) parts.push(v.slice(10,15));
    } else {
      for(let i=0;i<v.length;i+=4) parts.push(v.slice(i,i+4));
    }
    e.target.value = parts.filter(Boolean).join(' ');
    previewNumber.textContent = e.target.value.replace(/\d(?=\d{4})/g, '•').padEnd(19,'•');
    const brandDetected = detectCardBrand(v);
    cardBrandLabel.textContent = brandDetected;
    brandTop.textContent = brandDetected === 'Unknown' ? '' : brandDetected.toUpperCase();
  });

  // Card name preview
  cardNameInput.addEventListener('input', () => {
    previewName.textContent = cardNameInput.value.trim().toUpperCase() || 'FULL NAME';
  });

  // Expiry formatting
  expiryInput.addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g,'').slice(0,4);
    if(v.length>=3) v = v.slice(0,2)+'/'+v.slice(2);
    e.target.value = v;
    previewExpiry.textContent = v || 'MM/YY';
  });

  // CVC digits only
  cvcInput.addEventListener('input', e => e.target.value = e.target.value.replace(/\D/g,'').slice(0,4));

  // Cancel button
  cancelBtn.addEventListener('click', () => window.location.href='buy.html');

  function showError(msg){
    formError.style.display='block';
    formError.textContent = msg;
    return false;
  }

  function validateForm() {
    formError.style.display='none';
    const cardNum = cardNumberInput.value.replace(/\s/g,'');
    if(!cardNum||cardNum.length<13) return showError('Invalid card number');
    if(!luhnCheck(cardNum)) return showError('Card number invalid');
    const brand = detectCardBrand(cardNum);
    const cvc = cvcInput.value.trim();
    if(brand==='American Express' && cvc.length!==4) return showError('AmEx CVC must be 4 digits');
    if(brand!=='American Express' && cvc.length!==3) return showError('CVC must be 3 digits');
    const exp = expiryInput.value.split('/');
    if(exp.length!==2) return showError('Expiry must be MM/YY');
    const mm = parseInt(exp[0],10), yy = parseInt(exp[1],10);
    if(!(mm>=1&&mm<=12)) return showError('Expiry month 01-12');
    const expiryDate = new Date(2000+yy, mm, 1);
    if(expiryDate<=new Date()) return showError('Card expired');
    if(!cardNameInput.value.trim()) return showError('Enter card name');
    const email = emailInput.value.trim();
    if(!email || !/^\S+@\S+\.\S+$/.test(email)) return showError('Valid email required');
    return {cardNum, brand, cvc, expiry:expiryInput.value, name:cardNameInput.value.trim(), email, plan, price};
  }

  async function simulatePayment(payload){
    payBtn.disabled=true;
    payBtn.textContent='Processing... ';
    const spinner=document.createElement('span'); spinner.className='spinner'; payBtn.appendChild(spinner);
    return new Promise((resolve,reject)=>{
      setTimeout(()=>{
        const ok = Math.random()>0.08;
        if(ok) resolve({status:'success', id:'demo_txn_'+Math.random().toString(36).slice(2,9)});
        else reject({status:'failed', reason:'Card declined (simulated)'});
      },1500+Math.random()*1200);
    }).finally(()=>{
      payBtn.disabled=false;
      payBtn.textContent='Pay securely';
    });
  }

  payBtn.addEventListener('click', async ()=>{
    const data = validateForm();
    if(!data) return;
    try{
      const result = await simulatePayment(data);
      successBanner.style.display='block';
      setTimeout(()=>{
        window.location.href = `payment-success.html?plan=${encodeURIComponent(plan)}&price=${encodeURIComponent(price)}&txn=${result.id}&email=${encodeURIComponent(data.email)}`;
      },900);
    }catch(err){
      showError(err.reason||'Payment failed. Try another card.');
    }
  });

  [cardNumberInput, cardNameInput, expiryInput, cvcInput, emailInput].forEach(el=>{
    el.addEventListener('keydown', e=>{ if(e.key==='Enter'){e.preventDefault(); payBtn.click();} });
  });

  if(params.get('demo')==='1'){
    cardNumberInput.value='4242 4242 4242 4242'; cardNumberInput.dispatchEvent(new Event('input'));
    cardNameInput.value='John Demo'; cardNameInput.dispatchEvent(new Event('input'));
    expiryInput.value='12/30'; expiryInput.dispatchEvent(new Event('input'));
    cvcInput.value='123';
    emailInput.value='demo@example.com';
  }
});
