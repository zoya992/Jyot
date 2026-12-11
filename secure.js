// secure.js: cryptography for Jyot (browser WebCrypto only, no outside library).
// Private keys never leave the phone unencrypted. Everything stored on the server is ciphertext.
(function(root){
"use strict";
var C=root.crypto||null,S=C&&C.subtle;
var enc=new TextEncoder(),dec=new TextDecoder();
var ALPHA="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // 32 symbols, no 0 O 1 I
var SEC={ok:!!S};

function rnd(n){var a=new Uint8Array(n);C.getRandomValues(a);return a;}
function b64(u){var s="";for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s);}
function unb64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
SEC.rnd=rnd;SEC.b64=b64;SEC.unb64=unb64;

// ---------- codes people can type: family id, invite code, recovery code ----------
function toB32(u){var bits=0,val=0,out="";for(var i=0;i<u.length;i++){val=((val<<8)|u[i])&0xFFFF;bits+=8;while(bits>=5){out+=ALPHA.charAt((val>>>(bits-5))&31);bits-=5;val&=(1<<bits)-1;}}if(bits>0)out+=ALPHA.charAt((val<<(5-bits))&31);return out;}
function fromB32(s){var bits=0,val=0,out=[];for(var i=0;i<s.length;i++){var k=ALPHA.indexOf(s.charAt(i));if(k<0)return null;val=((val<<5)|k)&0xFFFF;bits+=5;if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8;val&=(1<<bits)-1;}}return new Uint8Array(out);}
function randCode(n){var u=rnd(n),s="";for(var i=0;i<n;i++)s+=ALPHA.charAt(u[i]&31);return s;}
function group(s,k){var o=[];for(var i=0;i<s.length;i+=k)o.push(s.substr(i,k));return o.join("-");}
function clean(s){return String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");}
SEC.cleanCode=clean;
SEC.newFid=function(){return randCode(12);};
SEC.fmtFid=function(f){return group(f,4);};
SEC.newInvite=function(){return randCode(8);};
SEC.fmtInvite=function(c){return group(c,4);};
SEC.newSecret=function(){return rnd(15);};                         // 120 bits
SEC.fmtSecret=function(u){return group(toB32(u),4);};            // XXXX-XXXX-XXXX-XXXX-XXXX-XXXX
SEC.parseSecret=function(s){s=clean(s);if(s.length!==24)return null;var u=fromB32(s);return(u&&u.length===15)?u:null;};

// ---------- identity keys (ECDH P-256) ----------
var ECP={name:"ECDH",namedCurve:"P-256"};
function pubOnly(j){return {kty:"EC",crv:"P-256",x:j.x,y:j.y};}
SEC.genKeys=function(){
  return S.generateKey(ECP,true,["deriveBits"]).then(function(kp){
    return Promise.all([S.exportKey("jwk",kp.privateKey),S.exportKey("jwk",kp.publicKey)]).then(function(r){return {privJwk:r[0],pub:pubOnly(r[1])};});
  });
};
SEC.importPriv=function(jwk){return S.importKey("jwk",jwk,ECP,false,["deriveBits"]);};   // not extractable
SEC.importPub=function(j){return S.importKey("jwk",{kty:"EC",crv:"P-256",x:j.x,y:j.y,ext:true},ECP,false,[]);};

// key shared by two people (ECDH, then HKDF). "info" names the purpose and the two people.
SEC.pairKey=function(priv,peerPub,info){
  return S.deriveBits({name:"ECDH",public:peerPub},priv,256)
    .then(function(bits){return S.importKey("raw",bits,"HKDF",false,["deriveKey"]);})
    .then(function(h){return S.deriveKey({name:"HKDF",hash:"SHA-256",salt:new Uint8Array(32),info:enc.encode(info)},h,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);});
};

// ---------- encrypt / decrypt (AES-256-GCM). "aad" ties the data to its place, so it cannot be moved ----------
SEC.seal=function(key,obj,aad){
  var iv=rnd(12);
  return S.encrypt({name:"AES-GCM",iv:iv,additionalData:enc.encode(aad)},key,enc.encode(JSON.stringify(obj)))
    .then(function(ct){return {iv:b64(iv),ct:b64(new Uint8Array(ct))};});
};
SEC.open=function(key,box,aad){
  return S.decrypt({name:"AES-GCM",iv:unb64(box.iv),additionalData:enc.encode(aad)},key,unb64(box.ct))
    .then(function(pt){return JSON.parse(dec.decode(pt));});
};

// family key (one key for the family's status information)
SEC.newFK=function(){return rnd(32);};
SEC.fkKey=function(raw){return S.importKey("raw",raw,"AES-GCM",false,["encrypt","decrypt"]);};

// ---------- recovery backup: private key locked with the recovery code ----------
function kdf(secret,salt,it){
  return S.importKey("raw",secret,"PBKDF2",false,["deriveKey"]).then(function(k){
    return S.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:salt,iterations:it},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  });
}
SEC.backup=function(secret,privJwk,aad){
  var salt=rnd(16),it=200000;
  return kdf(secret,salt,it).then(function(k){return SEC.seal(k,privJwk,aad);}).then(function(b){return {salt:b64(salt),it:it,iv:b.iv,ct:b.ct};});
};
SEC.restore=function(secret,bk,aad){
  return kdf(secret,unb64(bk.salt),bk.it).then(function(k){return SEC.open(k,bk,aad);});
};

// ---------- Shamir secret sharing, 2 of N, over GF(256) ----------
function gm(a,b){var p=0;for(var i=0;i<8;i++){if(b&1)p^=a;var hi=a&0x80;a=(a<<1)&0xFF;if(hi)a^=0x1b;b>>=1;}return p;}
function ginv(a){var r=1,e=254,b=a;while(e){if(e&1)r=gm(r,b);b=gm(b,b);e>>=1;}return r;}
SEC.shareMake=function(secret,a1,x){var y=new Uint8Array(secret.length);for(var i=0;i<secret.length;i++)y[i]=secret[i]^gm(a1[i],x);return y;};
SEC.shareJoin=function(x1,y1,x2,y2){
  if(x1===x2||!x1||!x2)return null;
  var inv=ginv(x1^x2),s=new Uint8Array(y1.length);
  for(var i=0;i<y1.length;i++)s[i]=gm(gm(y1[i],x2)^gm(y2[i],x1),inv);
  return s;
};

// ---------- safety code: lets two people check they hold the same public key ----------
SEC.fingerprint=function(pub){
  return S.digest("SHA-256",enc.encode(pub.x+"."+pub.y)).then(function(h){
    var u=new Uint8Array(h),o=[];
    for(var i=0;i<5;i++){var v=((u[i*4]<<24)|(u[i*4+1]<<16)|(u[i*4+2]<<8)|u[i*4+3])>>>0;o.push(("00000"+(v%100000)).slice(-5));}
    return o.join(" ");
  });
};

// ---------- PIN for the app lock ----------
SEC.pinHash=function(pin,saltB64){
  return S.importKey("raw",enc.encode(pin),"PBKDF2",false,["deriveBits"]).then(function(k){
    return S.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:unb64(saltB64),iterations:150000},k,256);
  }).then(function(b){return b64(new Uint8Array(b));});
};

// ---------- key vault on this phone (IndexedDB) ----------
function idb(cb){
  var rq=root.indexedDB.open("jyot-keys",1);
  rq.onupgradeneeded=function(){rq.result.createObjectStore("k");};
  rq.onsuccess=function(){cb(null,rq.result);};
  rq.onerror=function(){cb(rq.error||new Error("idb"));};
}
function tx(mode,fn){
  return new Promise(function(res,rej){
    idb(function(e,db){
      if(e){rej(e);return;}
      var t,out;try{t=db.transaction("k",mode);out=fn(t.objectStore("k"));}catch(x){try{db.close();}catch(y){}rej(x);return;}
      t.oncomplete=function(){db.close();res(out&&out.result);};
      t.onerror=function(){rej(t.error);};
    });
  });
}
SEC.vaultPut=function(id,v){return tx("readwrite",function(s){return s.put(v,id);});};
SEC.vaultGet=function(id){return tx("readonly",function(s){return s.get(id);}).then(function(v){return v||null;});};
SEC.vaultDel=function(id){return tx("readwrite",function(s){return s.delete(id);});};
SEC.vaultWipe=function(){return new Promise(function(res){try{var r=root.indexedDB.deleteDatabase("jyot-keys");r.onsuccess=r.onerror=r.onblocked=function(){res();};}catch(e){res();}});};
SEC.persist=function(){try{if(root.navigator&&navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}};

root.SEC=SEC;
if(typeof module!=="undefined"&&module.exports)module.exports=SEC;
})(typeof window!=="undefined"?window:globalThis);
