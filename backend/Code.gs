// IPme backend — Google Apps Script + Sheet + Gmail
// Setup: create Sheet "IPme Subscribers", Extensions > Apps Script, paste this, Deploy > Web app (Execute as Me, Access Anyone).
const OWNER_EMAIL = 'servepro03@gmail.com';
const ADMIN_KEY = 'CHANGE_ME_LONG_RANDOM_KEY'; // set your own before deploy
function sheet_(){ const ss=SpreadsheetApp.getActiveSpreadsheet(); let sh=ss.getSheetByName('Subscribers'); if(!sh){sh=ss.insertSheet('Subscribers'); sh.appendRow(['Email','Code','Status','RegisteredAt','ApprovedAt','QRSentAt']);} return sh; }
function code_(){ const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s='IP-'; for(let i=0;i<6;i++) s+=c[Math.floor(Math.random()*c.length)]; return s; }
function json_(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doPost(e){
  const data=JSON.parse(e.postData.contents||'{}');
  const email=String(data.email||'').trim().toLowerCase();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json_({error:'Invalid email'});
  const sh=sheet_(), rows=sh.getDataRange().getValues();
  for(let i=1;i<rows.length;i++) if(rows[i][0]===email) return json_({ok:true,existing:true,status:rows[i][2]});
  const code=code_();
  sh.appendRow([email,code,'pending',new Date(),'','']);
  MailApp.sendEmail(email,'IPme — Submission confirmed, waiting for approval',
    'Hello,\n\nThank you for registering with IPme using '+email+'.\nThis confirms your submission was successfully received and is waiting for approval.\nAfter approval, your unique QR pass will be emailed to this address.\n\nThank you,\nIPme Team');
  MailApp.sendEmail(OWNER_EMAIL,'IPme — New registration waiting approval: '+email,
    'New IPme registration: '+email+'\nCode: '+code+'\nApprove in the IPme Subscribers sheet (set Status to approved, then run sendApprovedQRs) or admin link.');
  return json_({ok:true,status:'pending'});
}
function sendApprovedQRs(){
  const sh=sheet_(), rows=sh.getDataRange().getValues();
  for(let i=1;i<rows.length;i++){
    const [email,code,status,,,qrSent]=rows[i];
    if(status==='approved' && !qrSent){
      const payload='IPME:'+code+':'+email;
      const qr=UrlFetchApp.fetch('https://api.qrserver.com/v1/create-qr-code/?size=600x600&data='+encodeURIComponent(payload)).getBlob().setName(code+'.png');
      MailApp.sendEmail({to:email,subject:'Your IPme QR pass — '+code,
        body:'Hello,\n\nYour IPme registration is approved.\nYour unique QR pass code is '+code+'.\nPlease keep the attached QR code safe; it is unique to '+email+'.\n\nThank you,\nIPme Team',attachments:[qr]});
      sh.getRange(i+1,5).setValue(new Date()); sh.getRange(i+1,6).setValue(new Date());
    }
  }
}
function doGet(e){
  if(e.parameter.key!==ADMIN_KEY) return HtmlService.createHtmlOutput('IPme backend running.');
  if(e.parameter.approve){ const sh=sheet_(),rows=sh.getDataRange().getValues();
    for(let i=1;i<rows.length;i++) if(rows[i][0]===e.parameter.approve) sh.getRange(i+1,3).setValue('approved');
    sendApprovedQRs(); return HtmlService.createHtmlOutput('Approved + QR sent: '+e.parameter.approve); }
  const rows=sheet_().getDataRange().getValues();
  let h='<h2>IPme approvals</h2>';
  rows.slice(1).forEach(r=>{ h+='<p>'+r[0]+' | '+r[1]+' | '+r[2]+(r[2]==='pending'?' <a href="?key='+ADMIN_KEY+'&approve='+encodeURIComponent(r[0])+'">Approve + send QR</a>':'')+'</p>'; });
  return HtmlService.createHtmlOutput(h);
}
