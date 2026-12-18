// Himmat Qare - starter application. Firebase is intentionally not connected until project config and secure rules are supplied.
const $=id=>document.getElementById(id);
const students = [
"أحمد محمد","آمنة علي","إبراهيم سالم","أسماء سعيد","بدر خالد","بثينة حمد",
"جود أحمد","حمد راشد","خالد سالم","دانية محمد","رزان علي","ريان أحمد",
"سارة خالد","سعيد راشد","شذى محمد","ضحى سالم","طلال أحمد","عبدالله سعيد",
"علي حمد","عمر خالد","فاطمة أحمد","فهد سالم","ليان محمد","مازن راشد",
"مريم علي","محمد سعيد","مها حمد","نورة أحمد","هند سالم","يوسف محمد"
]; // Replace with verified two-part names from teacher's final roster before launch.
let cards=[{title:"بطاقة القراءة الأولى",text:"ذهبَ سامي إلى المدرسةِ مبكرًا، وحملَ حقيبتَهُ وكتابَهُ."},{title:"بطاقة القراءة الثانية",text:"تشرقُ الشمسُ كلَّ صباحٍ، فتملأُ الدنيا نورًا ودفئًا."}];
let dictations=[{title:"إملاء تدريبي ١",date:"",text:"أنا أحب لغتي الجميلة."},{title:"إملاء تدريبي ٢",date:"",text:"ذهب أحمد إلى المدرسة مبكرًا."}];
let current=null, mediaRecorder=null, chunks=[], lastBlob=null, submissions=JSON.parse(localStorage.getItem("hq_submissions")||"[]");
function save(){localStorage.setItem("hq_submissions",JSON.stringify(submissions));}
function render(){
 $("studentSelect").innerHTML='<option value="">اختَر اسمك</option>'+students.map((s,i)=>`<option value="${i}">${s}</option>`).join("");
 $("cards").innerHTML=cards.map((c,i)=>`<div class="card"><h3>${c.title}</h3><p>بطاقة تدريبية للقراءة</p><button data-card="${i}">افتح البطاقة</button></div>`).join("");
 $("dictations").innerHTML=dictations.map((d,i)=>`<div class="dict-item"><b>${d.title}</b><p>التاريخ: ${d.date||"متاحة للتدريب"}</p><button data-dict="${i}">ابدأ الإملاء</button><div id="dictWork${i}" class="hidden"><p>استمعي إلى الإملاء من المعلمة أو ولي الأمر، ثم اكتبي النص.</p><textarea rows="3" placeholder="اكتب ما سمعت..."></textarea><button data-check="${i}">تصحيح تدريبي</button><p class="message"></p></div></div>`).join("");
 $("roster").innerHTML=students.map((s,i)=>`<div class="student-row"><span>${s}</span><span>طالب ${i+1}</span></div>`).join("");
 $("submissions").innerHTML=submissions.length?submissions.map(x=>`<div class="student-row"><span>${x.name} — ${x.title}</span><span>${x.kind} · ${x.date}</span></div>`).join(""):"لا توجد مشاركات محفوظة على هذا الجهاز.";
}
render();
$("loginBtn").onclick=()=>{let i=$("studentSelect").value,p=$("pin").value;if(i===""||!/^\d{4}$/.test(p)){$("loginMsg").textContent="اختَر اسمك وأدخل رمزًا من 4 أرقام.";return} $("loginMsg").textContent="الدخول بالرمز غير مفعّل حتى إعداد الرموز الآمنة من لوحة المعلمة والخادم.";};
$("teacherBtn").onclick=()=>{$("teacherArea").classList.remove("hidden");$("teacherArea").scrollIntoView({behavior:"smooth"});};
$("teacherLogout").onclick=()=>$("teacherArea").classList.add("hidden");
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(t=>t.classList.add("hidden"));$(b.dataset.tab).classList.remove("hidden");});
$("logoutBtn").onclick=()=>{$("studentArea").classList.add("hidden");$("login").classList.remove("hidden");};
$("cards").onclick=e=>{let b=e.target.closest("[data-card]");if(!b)return;current=cards[+b.dataset.card];$("cardTitle").textContent=current.title;$("cardText").textContent=current.text;$("reader").classList.remove("hidden");$("reader").scrollIntoView({behavior:"smooth"});};
$("recordBtn").onclick=async()=>{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){$("recordMsg").textContent="التسجيل يحتاج متصفحًا يدعم الميكروفون واتصالًا آمنًا (HTTPS).";return}try{let stream=await navigator.mediaDevices.getUserMedia({audio:true});chunks=[];mediaRecorder=new MediaRecorder(stream);mediaRecorder.ondataavailable=e=>chunks.push(e.data);mediaRecorder.onstop=()=>{lastBlob=new Blob(chunks,{type:mediaRecorder.mimeType||"audio/webm"});$("playback").src=URL.createObjectURL(lastBlob);$("playback").classList.remove("hidden");$("playBtn").disabled=false;$("submitReadBtn").disabled=false;stream.getTracks().forEach(t=>t.stop());};mediaRecorder.start();$("recordBtn").disabled=true;$("stopBtn").disabled=false;$("recordMsg").textContent="جارٍ التسجيل...";}catch(e){$("recordMsg").textContent="تعذر الوصول إلى الميكروفون. تحققي من إذن المتصفح.";}}
$("stopBtn").onclick=()=>{if(mediaRecorder?.state==="recording"){mediaRecorder.stop();$("recordBtn").disabled=false;$("stopBtn").disabled=true;$("recordMsg").textContent="انتهى التسجيل. يمكنك الاستماع قبل الإرسال."}};
$("playBtn").onclick=()=>$("playback").play();
$("submitReadBtn").onclick=()=>{if(!lastBlob)return;let a=document.createElement("a");a.href=URL.createObjectURL(lastBlob);a.download="reading-recording.webm";a.click();$("recordMsg").textContent="حُفظ التسجيل على جهازك للتجربة فقط؛ لم يُرسل إلى المعلمة لأن التخزين السحابي لم يُربط بعد.";};
$("dictations").onclick=e=>{let w=e.target.closest("[data-dict]");if(w){$("dictWork"+w.dataset.dict).classList.toggle("hidden");return}let c=e.target.closest("[data-check]");if(c){let d=dictations[+c.dataset.check],box=c.parentElement.querySelector("textarea"),msg=c.parentElement.querySelector(".message");let norm=s=>s.replace(/[ًٌٍَُِّْـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/\s+/g," ").trim();let expected=norm(d.text).split(" "),actual=norm(box.value).split(" ");let errors=Math.max(expected.length,actual.length)-expected.filter((w,i)=>w===actual[i]).length;msg.textContent=`نتيجة تدريبية تقريبية: ${errors} اختلافًا. راجعي الإجابة مع المعلمة.`;submissions.push({name:"تجربة محلية",title:d.title,kind:"إملاء",date:new Date().toLocaleDateString("ar")});save();render();}};
$("addCard").onclick=()=>{let title=$("newCardTitle").value.trim(),text=$("newCardText").value.trim();if(!title||!text)return alert("أدخلي العنوان والنص");cards.push({title,text});render();$("newCardTitle").value=$("newCardText").value="";alert("أضيفت البطاقة لهذه الجلسة التجريبية.");};
$("addDict").onclick=()=>{let title=$("newDictTitle").value.trim(),text=$("newDictText").value.trim();if(!title||!text)return alert("أدخلي العنوان والنص");dictations.push({title,text,date:$("newDictDate").value});render();alert("أضيف الإملاء لهذه الجلسة التجريبية.");};
