/**
 * MASTER CATALOG BACKEND
 * One Apps Script project + one master spreadsheet + one shared Drive folder.
 *
 * Configure MASTER_SPREADSHEET_ID and MASTER_DRIVE_FOLDER_ID below.
 * The user-entered field columns are NOT hardcoded here: new submitted field
 * names are appended automatically to the relevant category tab.
 */

const CONFIG = {
  MASTER_SPREADSHEET_ID: 'PASTE_YOUR_MASTER_SPREADSHEET_ID', // Script Properties override this value when configured.
  MASTER_DRIVE_FOLDER_ID: 'PASTE_YOUR_DRIVE_FOLDER_ID', // Script Properties override this value when configured.
  TIMEZONE: 'Africa/Lagos',
  MAX_IMAGE_BYTES: 5 * 1024 * 1024,
  MODULES: {
    ministries: 'Ministries',
    ministryDescriptions: 'MinistryDescriptions',
    programs: 'Programs',
    books: 'Books',
    about: 'About',
    membership: 'Membership',
    settings: 'Settings',
    students: 'StudentRegistrations',
    accounts: 'MemberAccounts',
    approvals: 'ProgramApprovals',
    audit: 'AuditLog'
  },
  // These are technical metadata columns, not the user form fields.
  SYSTEM_HEADERS: ['id', 'submittedAt', 'updatedAt', 'source', 'ownerHash', 'imageUrl', 'imageFileId']
};

/** External-host API. Reads use JSONP (GET); writes use JSON POST. */
function doGet(e) {
  const p = (e && e.parameter) || {};
  let result;
  try {
    if (p.action === 'list') {
      if (String(p.module) === 'membership' || String(p.module) === 'students' || String(p.module) === 'admins' || String(p.module) === 'accounts' || String(p.module) === 'audit' || String(p.module) === 'approvals') throw new Error('This data is private.');
      result = listRecords(String(p.module || ''));
    } else if (p.action === 'suggestions') result = {ok:true, values:getDistinctValues_('ministries',String(p.field||''))};
    else if (p.action === 'sessions') result = {ok:true, values:getDistinctValues_('ministries','session')};
    else if (p.action === 'setting') { const key=String(p.key || 'showBookPrices'); result = {ok:true, value:getSetting_(key,key==='showBookPrices'?'false':'')}; }
    else if (p.action === 'publicSettings') result = {ok:true, studentRegistrationEnabled:getSetting_('studentRegistrationEnabled','true')==='true', executiveEventsEnabled:getSetting_('executiveEventsEnabled','false')==='true', executivePortalEnabled:getSetting_('executivePortalEnabled','true')==='true', logoUrl:getSetting_('siteLogoUrl','')};
    else if (p.action === 'approvals') result = listApprovals_(String(p.eventId || ''));
    else if (p.action === 'stats') result = getPublicStats_();
    else result = {ok:true, service:'CASOR External Catalog API', actions:['list','sessions','setting','stats','publicSettings','approvals']};
  } catch(err) { result={ok:false,message:err.message||String(err)}; }
  const body=JSON.stringify(result);
  if (p.callback) return ContentService.createTextOutput(String(p.callback).replace(/[^\w.$]/g,'')+'('+body+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let result;
  let actor = {name:'Legacy Admin', email:'', designation:'Administrator'};
  try {
    const payload=JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const action=payload.action || 'save';
    if (action==='memberSignup') result=signupMember_(payload);
    else if (action==='memberLogin') result=loginMember_(payload);
    else if (action==='memberPasswordResetRequest') result=requestMemberPasswordReset_(payload);
    else if (action==='memberPasswordResetComplete') result=completeMemberPasswordReset_(payload);
    else if (action==='adminPasswordResetRequest') result=requestAdminPasswordReset_(payload);
    else if (action==='adminPasswordResetComplete') result=completeAdminPasswordReset_(payload);
    else if (action==='adminActivate') result=activateDesignatedAdmin_(payload);
    else if (action==='adminChangePassword') { actor=authorizeRequest_(payload); if(!payload.token) throw new Error('Administrator sign-in required.'); result=changeAdminPassword_(payload,actor); }
    else if (action==='login') result=loginAdmin_(payload);
    else if (action==='executiveSubmit') result=submitExecutive_(payload.data || {});
    else if (action==='executiveEventSubmit') result=submitExecutiveEvent_(payload.data || {});
    else if (action==='studentSubmit') result=submitStudent_(payload.data || {});
    else {
      actor = authorizeRequest_(payload);
      if(['adminList','adminCreateOfficer','adminSetStatus','adminSetRole','adminChangePassword','approve','toggleApproval','eventStatus','logoUpdate'].indexOf(action)!==-1 && !payload.token) throw new Error('Please sign in with your designated administrator account.');
      if (action==='list') {
        if (['admins','accounts','approvals','audit'].indexOf(String(payload.module))!==-1) throw new Error('This administrative data cannot be listed through the generic endpoint.');
        requireModulePermission_(actor,payload.module,'read');
        result=listRecords(payload.module);
      } else if(action==='adminList') {
        if(String(actor.role||'')!=='primary') throw new Error('Only the primary administrator can view and manage designated officers.');
        if(String(payload.module||'')!=='admins') throw new Error('Invalid administrative list request.');
        const adminData=listDesignatedAdmins_();
        result={ok:true,headers:['id','name','email','designation','role','active','addedBy'],rows:adminData.map(r=>({id:r.id,name:r.name,email:r.email,designation:r.designation,role:normalizeAdminRole_(r.role),active:r.active,addedBy:r.addedBy||''}))};
      } else if(action==='adminCreateOfficer') {
        if(String(actor.role||'')!=='primary') throw new Error('Only the primary administrator can invite designated officers.');
        result=createDesignatedAdmin_(payload,actor);
      } else if(action==='adminSetStatus') {
        if(String(actor.role||'')!=='primary') throw new Error('Only the primary administrator can change administrator access.');
        result=setDesignatedAdminStatus_(payload,actor);
      } else if(action==='adminSetRole') {
        if(String(actor.role||'')!=='primary') throw new Error('Only the primary administrator can change officer roles.');
        result=setDesignatedAdminRole_(payload,actor);
      } else if (action==='save') {
        if(['admins','accounts','approvals','audit'].indexOf(String(payload.module))!==-1) throw new Error('Use the dedicated account or administrator management action for this data.');
        requireModulePermission_(actor,payload.module,'write');
        result=saveRecordCore_(payload.module,payload.data||{},'admin','');
        if (result.ok) { audit_(actor,'CREATE_OR_UPDATE',payload.module,result.id,'Record saved'); if(payload.module==='programs' && result.created) { result.notification=notifyMembers_(payload.data||{},'NEW'); if(!result.notification.ok) result.notificationWarning='Program saved, but email notification could not be sent: '+(result.notification.message||'check MailApp authorization'); } }
      } else if (action==='delete') {
        if(['admins','accounts','approvals','audit'].indexOf(String(payload.module))!==-1) throw new Error('This protected record type cannot be deleted through the catalog endpoint.');
        requireModulePermission_(actor,payload.module,'delete');
        result=deleteRecord(payload.module,payload.id);
        if (result.ok) audit_(actor,'DELETE',payload.module,payload.id,'Record deleted');
      } else if (action==='logoUpdate') {
        requireAdminPermission_(actor,'logo','write');
        result=updateSiteLogo_(payload);
        if(result.ok)audit_(actor,'SITE_LOGO_UPDATED','settings','siteLogoUrl','Site logo replaced');
      } else if (action==='setting') {
        if(String(payload.key||'')==='showBookPrices') requireAdminPermission_(actor,'books','bookSettings');
        else requireAdminPermission_(actor,'settings','write');
        result=setSetting_(payload.key,payload.value);
        if(result.ok) audit_(actor,'SETTING', 'settings', payload.key, 'Setting changed to '+String(payload.value));
      } else if (action==='eventStatus') { requireAdminPermission_(actor,'programs','eventStatus'); result=changeEventStatus_(payload,actor); }
      else if (action==='approve' || action==='toggleApproval') { requireAdminPermission_(actor,'programs','approve'); result=toggleProgramApproval_(payload,actor); }
      else if (action==='studentList') { requireModulePermission_(actor,'students','read'); result=listRecords('students'); }
      else if (action==='studentSave') { requireModulePermission_(actor,'students','write'); result=saveRecordCore_('students',payload.data||{},'admin',''); if(result.ok)audit_(actor,'UPDATE','students',result.id,'Student registration updated'); }
      else if (action==='studentDelete') { requireModulePermission_(actor,'students','delete'); result=deleteRecord('students',payload.id); if(result.ok)audit_(actor,'DELETE','students',payload.id,'Student registration deleted'); }
      else if (action==='logout') { CacheService.getScriptCache().remove('CASOR_AUTH_'+String(payload.token||'')); result={ok:true}; }
      else result={ok:false,message:'Unknown action.'};
    }
  } catch(err) { result={ok:false,message:err.message||String(err)}; }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}


/** Public membership accounts are deliberately separate from designated administrators. */
function signupMember_(p) {
  const name=String(p.name||'').trim(), email=String(p.email||'').trim().toLowerCase(), password=String(p.password||''), phone=String(p.phone||'').trim();
  if(!name || !email || !/^\S+@\S+\.\S+$/.test(email) || password.length<10) throw new Error('Enter your name, a valid email and a password of at least 10 characters.');
  if((listRecords('accounts').rows||[]).some(r=>String(r.email).toLowerCase()===email)) throw new Error('An account with this email already exists. Please sign in.');
  const salt=Utilities.getUuid(), hash=passwordHash_(password,salt);
  const saved=saveRecordCore_('accounts',{name,email,phone,salt,passwordHash:hash,active:true},'public','');
  if(!saved.ok) throw new Error(saved.message);
  return {ok:true,message:'Your CASOR account has been created. You can now sign in.'};
}
function loginMember_(p) {
  const email=String(p.email||'').trim().toLowerCase(), password=String(p.password||'');
  const row=(listRecords('accounts').rows||[]).find(r=>String(r.email).toLowerCase()===email && String(r.active)!=='false');
  if(!row || passwordHash_(password,String(row.salt))!==String(row.passwordHash)) throw new Error('Invalid email or password.');
  const token=Utilities.getUuid()+Utilities.getUuid();
  CacheService.getScriptCache().put('CASOR_MEMBER_'+token,JSON.stringify({id:row.id,name:row.name,email:row.email,phone:row.phone||''}),21600);
  return {ok:true,token:token,user:{name:row.name,email:row.email,phone:row.phone||''},expiresIn:21600};
}

/** Email-verified password recovery for ordinary member accounts. */
function requestMemberPasswordReset_(p) {
  const email=String(p.email||'').trim().toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid email address.');
  const row=(listRecords('accounts').rows||[]).find(r=>String(r.email||'').toLowerCase()===email && String(r.active)!=='false');
  if(!row) return {ok:true,message:'If an active account exists for that email, a verification code has been sent.'};
  const code=String(Math.floor(100000+Math.random()*900000));
  const rateKey='CASOR_MEMBER_RESET_RATE_'+adminPropertyKey_(email),cache=CacheService.getScriptCache();if(cache.get(rateKey))throw new Error('A reset code was requested recently. Wait one minute before requesting another.');cache.put(rateKey,'1',60);
  const key='CASOR_MEMBER_RESET_'+adminPropertyKey_(email);
  PropertiesService.getScriptProperties().setProperty(key,JSON.stringify({hash:hashInvite_(code),expires:Date.now()+15*60*1000,attempts:0,recordId:row.id}));
  MailApp.sendEmail({to:email,subject:'CASOR member password reset code',body:'Your CASOR password reset code is '+code+'. It expires in 15 minutes. If you did not request this, ignore this email.'});
  return {ok:true,message:'If an active account exists for that email, a verification code has been sent.'};
}
function completeMemberPasswordReset_(p) {
  const email=String(p.email||'').trim().toLowerCase(),code=String(p.code||'').trim(),next=String(p.newPassword||'');
  if(next.length<10) throw new Error('Choose a password of at least 10 characters.');
  const props=PropertiesService.getScriptProperties(),key='CASOR_MEMBER_RESET_'+adminPropertyKey_(email),raw=props.getProperty(key);
  if(!raw) throw new Error('The reset code is invalid or expired. Request a new code.');
  const saved=JSON.parse(raw);if(Date.now()>saved.expires) {props.deleteProperty(key);throw new Error('The reset code has expired. Request a new one.');}
  if(saved.attempts>=6) {props.deleteProperty(key);throw new Error('Too many incorrect attempts. Request a new code.');}
  if(hashInvite_(code)!==saved.hash) {saved.attempts++;props.setProperty(key,JSON.stringify(saved));throw new Error('The verification code is incorrect.');}
  const row=(listRecords('accounts').rows||[]).find(r=>String(r.id)===String(saved.recordId));if(!row)throw new Error('Member account could not be found.');
  row.salt=Utilities.getUuid();row.passwordHash=passwordHash_(next,row.salt);saveRecordCore_('accounts',row,'admin','');props.deleteProperty(key);
  return {ok:true,message:'Your CASOR member password has been reset. You can now sign in.'};
}
/** Email-verified password recovery for designated officers. */
function requestAdminPasswordReset_(p) {
  const email=String(p.email||'').trim().toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid administrator email address.');
  const record=getDesignatedAdmin_(email);
  if(!record || !record.active || !record.salt || !record.passwordHash) return {ok:true,message:'If an active designated administrator account exists for that email, a verification code has been sent.'};
  const code=String(Math.floor(100000+Math.random()*900000));
  const rateKey='CASOR_ADMIN_RESET_RATE_'+adminPropertyKey_(email),cache=CacheService.getScriptCache();if(cache.get(rateKey))throw new Error('A reset code was requested recently. Wait one minute before requesting another.');cache.put(rateKey,'1',60);
  const key='CASOR_ADMIN_RESET_'+adminPropertyKey_(email);
  PropertiesService.getScriptProperties().setProperty(key,JSON.stringify({hash:hashInvite_(code),expires:Date.now()+15*60*1000,attempts:0}));
  MailApp.sendEmail({to:email,subject:'CASOR administrator password reset code',body:'Your CASOR administrator password reset code is '+code+'. It expires in 15 minutes. If you did not request this, ignore this email and notify the primary administrator.'});
  return {ok:true,message:'If an active designated administrator account exists for that email, a verification code has been sent.'};
}
function completeAdminPasswordReset_(p) {
  const email=String(p.email||'').trim().toLowerCase(),code=String(p.code||'').trim(),next=String(p.newPassword||'');
  if(next.length<12) throw new Error('Choose a password of at least 12 characters.');
  const props=PropertiesService.getScriptProperties(),key='CASOR_ADMIN_RESET_'+adminPropertyKey_(email),raw=props.getProperty(key);
  if(!raw) throw new Error('The reset code is invalid or expired. Request a new code.');
  const saved=JSON.parse(raw);if(Date.now()>saved.expires) {props.deleteProperty(key);throw new Error('The reset code has expired. Request a new one.');}
  if(saved.attempts>=6) {props.deleteProperty(key);throw new Error('Too many incorrect attempts. Request a new code.');}
  if(hashInvite_(code)!==saved.hash) {saved.attempts++;props.setProperty(key,JSON.stringify(saved));throw new Error('The verification code is incorrect.');}
  const record=getDesignatedAdmin_(email);if(!record || !record.active)throw new Error('The designated administrator account is unavailable.');
  record.salt=Utilities.getUuid();record.passwordHash=passwordHash_(next,record.salt);saveDesignatedAdmin_(record);props.deleteProperty(key);
  audit_({name:record.name,email:record.email,designation:record.designation},'ADMIN_PASSWORD_RESET','scriptProperties',record.id,'Password reset using email verification');
  return {ok:true,message:'Administrator password reset successfully. You can now sign in.'};
}

/** Designated administrators live in Script Properties, not in a spreadsheet. */
function adminPropertyKey_(email) {
  const digest=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(email).trim().toLowerCase(),Utilities.Charset.UTF_8);
  return 'CASOR_ADMIN_'+digest.map(b=>('0'+((b+256)%256).toString(16)).slice(-2)).join('').slice(0,40);
}
function listDesignatedAdmins_() {
  const props=PropertiesService.getScriptProperties().getProperties();
  return Object.keys(props).filter(k=>k.indexOf('CASOR_ADMIN_')===0).map(k=>{try{return JSON.parse(props[k]);}catch(e){return null;}}).filter(Boolean);
}
function getDesignatedAdmin_(email) {
  const raw=PropertiesService.getScriptProperties().getProperty(adminPropertyKey_(email));
  if(!raw)return null;
  try{return JSON.parse(raw);}catch(e){throw new Error('Administrator record is unreadable. Contact the primary administrator.');}
}
function saveDesignatedAdmin_(record) {
  PropertiesService.getScriptProperties().setProperty(adminPropertyKey_(record.email),JSON.stringify(record));
}
function createDesignatedAdmin_(p,actor) {
  const name=String(p.name||'').trim(),email=String(p.email||'').trim().toLowerCase(),designation=String(p.designation||'').trim();
  const role=String(p.role||'secretary').trim();
  const allowedRoles=['secretary','events_coordinator','ministry_coordinator','librarian','membership_officer','communications_editor'];
  if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!designation)throw new Error('Enter the officer name, valid email and designation.');
  if(allowedRoles.indexOf(role)===-1)throw new Error('Choose a valid officer role. The primary role cannot be assigned through invitations.');
  if(getDesignatedAdmin_(email))throw new Error('This email is already registered as a designated administrator.');
  if(listDesignatedAdmins_().length>=40)throw new Error('The designated administrator limit of 40 has been reached.');
  const rateKey='CASOR_ADMIN_INVITES_'+adminPropertyKey_(actor.email||actor.name||'primary');
  const cache=CacheService.getScriptCache(), rate=Number(cache.get(rateKey)||0);
  if(rate>=20) throw new Error('Too many administrator invitations. Try again later.');
  const inviteCode=Utilities.getUuid().replace(/-/g,'').slice(0,20).toUpperCase();
  const record={id:Utilities.getUuid(),name,email,designation,role:role,active:true,inviteHash:hashInvite_(inviteCode),addedBy:actor.email||actor.name||'Primary Administrator',createdAt:new Date().toISOString()};
  saveDesignatedAdmin_(record);cache.put(rateKey,String(rate+1),3600);audit_(actor,'ADD_DESIGNATED_ADMIN','scriptProperties',record.id,'Designated administrator added');
  return {ok:true,message:'Designated administrator added. Give this one-time activation code to the officer: '+inviteCode,inviteCode};
}
function setDesignatedAdminStatus_(p,actor) {
  const email=String(p.email||'').trim().toLowerCase(),record=getDesignatedAdmin_(email);
  if(!record)throw new Error('Designated administrator not found.');
  if(record.role==='primary')throw new Error('The primary administrator cannot be disabled here.');
  record.active=String(p.active)==='true'; saveDesignatedAdmin_(record);
  audit_(actor,'ADMIN_STATUS','scriptProperties',record.id,record.active?'Administrator enabled':'Administrator disabled');
  return {ok:true,message:record.active?'Administrator enabled.':'Administrator disabled.'};
}
function setDesignatedAdminRole_(p,actor) {
  const email=String(p.email||'').trim().toLowerCase();
  const role=String(p.role||'').trim();
  const allowedRoles=['secretary','events_coordinator','ministry_coordinator','librarian','membership_officer','communications_editor'];
  const record=getDesignatedAdmin_(email);
  if(!record) throw new Error('Designated administrator not found.');
  if(record.role==='primary' || email===getPrimaryAdminEmail_()) throw new Error('The primary administrator role cannot be changed.');
  if(allowedRoles.indexOf(role)===-1) throw new Error('Choose a valid officer role.');
  const previous=normalizeAdminRole_(record.role);
  record.role=role;
  saveDesignatedAdmin_(record);
  audit_(actor,'ADMIN_ROLE_CHANGED','scriptProperties',record.id,'Role changed from '+previous+' to '+role);
  return {ok:true,message:'Officer role updated to '+role.replace(/_/g,' ')+'.'};
}
function activateDesignatedAdmin_(p) {
  const email=String(p.email||'').trim().toLowerCase(),password=String(p.password||''),name=String(p.name||'').trim();
  if(!email||password.length<12)throw new Error('Enter your designated email and a password of at least 12 characters.');
  const inviteCode=String(p.inviteCode||'').trim().toUpperCase(),record=getDesignatedAdmin_(email);
  if(!record||!record.active)throw new Error('This email has not been added to the designated administrators list. Ask an administrator to add it first.');
  if(record.salt&&record.passwordHash)throw new Error('This designated administrator account has already been activated. Please sign in.');
  const cache=CacheService.getScriptCache(),attemptKey='CASOR_INVITE_ATTEMPTS_'+adminPropertyKey_(email),attempts=Number(cache.get(attemptKey)||0);
  if(attempts>=8)throw new Error('Too many activation attempts. Try again in 30 minutes.');
  if(!record.inviteHash||!inviteCode||hashInvite_(inviteCode)!==String(record.inviteHash)){cache.put(attemptKey,String(attempts+1),1800);throw new Error('The activation code is invalid. Ask the administrator who added you for the current code.');}
  cache.remove(attemptKey); record.salt=Utilities.getUuid();record.passwordHash=passwordHash_(password,record.salt);delete record.inviteHash;
  if(name)record.name=name;record.activatedAt=new Date().toISOString();saveDesignatedAdmin_(record);
  audit_({name:record.name,email:record.email,designation:record.designation},'ADMIN_ACCOUNT_ACTIVATED','scriptProperties',record.id,'Designated administrator activated account');
  return {ok:true,message:'Administrator account activated. You can now sign in.'};
}
function getPrimaryAdminEmail_() {
  const props=PropertiesService.getScriptProperties();
  const configured=String(props.getProperty('PRIMARY_ADMIN_EMAIL')||props.getProperty('PROGRAM_APPROVER_EMAILS')||'').trim().toLowerCase();
  if(configured && /[,;]/.test(configured)) throw new Error('Configure exactly one primary administrator email in PRIMARY_ADMIN_EMAIL (or PROGRAM_APPROVER_EMAILS).');
  return configured;
}
function ensurePrimaryAdmin_() {
  const email=getPrimaryAdminEmail_();if(!email)return;
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('PRIMARY_ADMIN_EMAIL must contain one valid email address.');
  let record=getDesignatedAdmin_(email);
  if(record){if(record.role!=='primary'){record.role='primary';record.designation='Primary Administrator';record.active=true;saveDesignatedAdmin_(record);}return;}
  saveDesignatedAdmin_({id:Utilities.getUuid(),name:'Primary Administrator',email,designation:'Primary Administrator',role:'primary',active:true,createdAt:new Date().toISOString()});
}
function migrateLegacyAdmins_() {
  const props=PropertiesService.getScriptProperties();if(props.getProperty('CASOR_ADMINS_MIGRATED')==='true')return;
  const ss=getMasterSpreadsheet_();
  ['DesignatedAdmins','AdminUsers'].forEach(tabName=>{
    const sheet=ss.getSheetByName(tabName);if(!sheet||sheet.getLastRow()<2)return;
    const values=sheet.getDataRange().getValues(),headers=values[0].map(String);
    for(let i=1;i<values.length;i++){
      const r={};headers.forEach((h,j)=>r[h]=values[i][j]);const email=String(r.email||'').trim().toLowerCase();
      if(!email||getDesignatedAdmin_(email))continue;
      saveDesignatedAdmin_({id:String(r.id||Utilities.getUuid()),name:r.name||r.fullName||'Designated Administrator',email,designation:r.designation||r.position||'Administrator',role:r.role||'admin',active:r.active===undefined?true:String(r.active)!=='false',salt:r.salt||'',passwordHash:r.passwordHash||'',inviteHash:r.inviteHash||'',addedBy:r.addedBy||'Migrated administrator'});
    }
  });
  props.setProperty('CASOR_ADMINS_MIGRATED','true');
}
function loginAdmin_(p) {
  const email=String(p.email||'').trim().toLowerCase(),password=String(p.password||'');ensurePrimaryAdmin_();
  let record=getDesignatedAdmin_(email);const props=PropertiesService.getScriptProperties(),primary=getPrimaryAdminEmail_(),bootstrap=String(props.getProperty('ADMIN_API_KEY')||'');
  if(record&&primary&&email===primary&&!record.salt&&!record.passwordHash&&bootstrap&&password===bootstrap){record.salt=Utilities.getUuid();record.passwordHash=passwordHash_(password,record.salt);saveDesignatedAdmin_(record);props.setProperty('PRIMARY_ADMIN_BOOTSTRAPPED','true');}
  const cache=CacheService.getScriptCache(),attemptKey='CASOR_LOGIN_ATTEMPTS_'+adminPropertyKey_(email),attempts=Number(cache.get(attemptKey)||0);
  if(attempts>=10)throw new Error('Too many sign-in attempts. Try again in 30 minutes.');
  if(!record||!record.active||!record.salt||passwordHash_(password,String(record.salt))!==String(record.passwordHash)){cache.put(attemptKey,String(attempts+1),1800);throw new Error('Invalid administrator email or password, or your account is not designated.');}
  cache.remove(attemptKey);const token=Utilities.getUuid()+Utilities.getUuid();
  const actor={id:record.id,name:record.name,email:record.email,designation:record.designation,role:record.role};
  CacheService.getScriptCache().put('CASOR_AUTH_'+token,JSON.stringify(actor),21600);audit_(actor,'LOGIN','scriptProperties',record.id,'Designated administrator logged in');
  return {ok:true,token,user:actor,expiresIn:21600};
}
function hashInvite_(value) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(value),Utilities.Charset.UTF_8)); }
function changeAdminPassword_(p,actor) {
  const current=String(p.currentPassword||''),next=String(p.newPassword||'');if(next.length<12)throw new Error('The new password must contain at least 12 characters.');
  const record=getDesignatedAdmin_(actor.email);if(!record||!record.salt||passwordHash_(current,String(record.salt))!==String(record.passwordHash))throw new Error('Current password is incorrect.');
  record.salt=Utilities.getUuid();record.passwordHash=passwordHash_(next,record.salt);saveDesignatedAdmin_(record);
  audit_(actor,'ADMIN_PASSWORD_CHANGED','scriptProperties',record.id,'Administrator password changed');return {ok:true,message:'Administrator password updated.'};
}
function passwordHash_(password,salt) {
  let value=String(salt)+'|'+String(password);
  for(let i=0;i<12000;i++) value=Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,value,Utilities.Charset.UTF_8));
  return value;
}
function authorizeRequest_(p) {
  // All privileged API actions require a live session created by loginAdmin_.
  // ADMIN_API_KEY is intentionally NOT accepted as a general API credential.
  const token=String((p && p.token) || '');
  if(!token || token.length < 32) {
    throw new Error('Administrator sign-in required. Please sign in again.');
  }
  const raw=CacheService.getScriptCache().get('CASOR_AUTH_'+token);
  if(!raw) {
    throw new Error('Your administrator session has expired. Please sign in again.');
  }
  return JSON.parse(raw);
}

/**
 * Role-based authorization. These checks run on the server for every
 * privileged operation; hiding buttons in the browser is only convenience.
 * Legacy role "admin" is treated as "secretary" to preserve existing access.
 */
function normalizeAdminRole_(role) {
  const value=String(role||'').trim().toLowerCase();
  return value==='admin' ? 'secretary' : value;
}
function adminRolePermissions_() {
  return {
    primary: {modules:['*'], actions:['*']},
    secretary: {modules:['ministries','ministryDescriptions','programs','books','about','membership','students','logo','settings'], actions:['approve','eventStatus','bookSettings']},
    events_coordinator: {modules:['programs'], actions:['approve','eventStatus']},
    ministry_coordinator: {modules:['ministries','ministryDescriptions'], actions:[]},
    librarian: {modules:['books'], actions:['bookSettings']},
    membership_officer: {modules:['membership','students'], actions:[]},
    communications_editor: {modules:['about','logo'], actions:[]}
  };
}
function requireAdminPermission_(actor, resource, operation) {
  const role=normalizeAdminRole_(actor && actor.role);
  const config=adminRolePermissions_()[role];
  if(!config) throw new Error('Your administrator role is not recognized. Contact the primary administrator.');
  if(role==='primary') return true;
  const key=String(resource||'');
  const action=String(operation||'read');
  const moduleAllowed=config.modules.indexOf('*')!==-1 || config.modules.indexOf(key)!==-1;
  const actionAllowed=config.actions.indexOf('*')!==-1 || config.actions.indexOf(action)!==-1;
  if(!moduleAllowed || ((action==='approve' || action==='eventStatus' || action==='bookSettings') && !actionAllowed)) {
    throw new Error('Your role ('+role.replace(/_/g,' ')+') does not have permission to '+action+' '+key+'. Contact the primary administrator if you need access.');
  }
  return true;
}
function requireModulePermission_(actor, moduleKey, operation) {
  const module=String(moduleKey||'');
  const mapped=module==='leaders'?'ministries':module;
  return requireAdminPermission_(actor,mapped,operation||'read');
}

function audit_(actor,action,moduleKey,recordId,details) {
  try { saveRecordCore_('audit',{actorName:actor.name||'',actorEmail:actor.email||'',designation:actor.designation||'',action,module:moduleKey||'',recordId:recordId||'',details:details||'',timestamp:new Date().toISOString()},'system',''); } catch(e) { console.warn('Audit write failed: '+e); }
}
function submitExecutive_(data) {
  if(getSetting_('executivePortalEnabled','true')!=='true') throw new Error('Executive entry is currently unavailable.');
  const level=String(data.leadershipLevel||data.level||'').trim();
  if(['National','Zone','Sub-Zone'].indexOf(level)===-1) throw new Error('Select National, Zone or Sub-Zone leadership level.');
  const allowed=['name','position','leadershipLevel','level','zone','subZone','chapter','contact','phone','email','session','imageUrl','imageFile'];
  const clean={}; allowed.forEach(k=>{if(data[k]!==undefined)clean[k]=data[k];});
  if(!clean.name || !clean.position || !clean.session) throw new Error('Name, position and session are required.');
  clean.description=''; clean.quote='';
  const saved=saveRecordCore_('ministries',clean,'portal','');
  if(saved.ok) audit_({name:'Public Executive Portal',email:'',designation:level},'EXECUTIVE_SUBMISSION','ministries',saved.id,'New leadership profile submitted');
  return saved;
}
function submitExecutiveEvent_(data) {
  if(getSetting_('executivePortalEnabled','true')!=='true' || getSetting_('executiveEventsEnabled','false')!=='true') throw new Error('Executive event submissions are currently unavailable.');
  const clean={}; ['title','startDate','endDate','host','description'].forEach(k=>{if(data[k]!==undefined)clean[k]=data[k];});
  if(!clean.title || !clean.startDate || !clean.endDate || !clean.host) throw new Error('Event title, dates and host are required.');
  clean.status='Active';
  const saved=saveRecordCore_('programs',clean,'portal','');
  if(saved.ok){audit_({name:'Public Executive Portal',email:'',designation:'Executive'},'EXECUTIVE_EVENT_SUBMISSION','programs',saved.id,'New program submitted');saved.notification=notifyMembers_(clean,'NEW');if(!saved.notification.ok)saved.notificationWarning='Program saved, but email notification could not be sent.';}
  return saved;
}

function submitStudent_(data) {
  if(getSetting_('studentRegistrationEnabled','true')!=='true') throw new Error('Student registration is currently closed.');
  const clean={}; Object.keys(data||{}).forEach(k=>{if(!['id','source','ownerHash','submittedAt','updatedAt'].includes(k))clean[k]=data[k];});
  if(!clean.fullname && !clean.name) throw new Error('Student full name is required.');
  const saved=saveRecordCore_('students',clean,'public','');
  if(saved.ok) audit_({name:clean.fullname||clean.name,email:clean.email||'',designation:'Student'},'STUDENT_REGISTRATION','students',saved.id,'Public student registration submitted');
  return saved;
}
function listApprovals_(eventId) {
  const rows=(listRecords('approvals').rows||[]).filter(r=>String(r.eventId)===String(eventId));
  return {ok:true,rows:rows.map(r=>({name:r.name,designation:r.designation,approvedAt:r.approvedAt})),count:rows.length};
}
function toggleProgramApproval_(p,actor) {
  const eventId=String(p.eventId||'');if(!eventId)throw new Error('Program ID is required.');
  const identity=String(actor.email||actor.id||'legacy-admin').toLowerCase();
  const existing=(listRecords('approvals').rows||[]).find(r=>String(r.eventId)===eventId && String(r.approverKey||r.email||'legacy-admin').toLowerCase()===identity);
  if(existing){const removed=deleteRecord('approvals',existing.id);if(!removed.ok)throw new Error(removed.message||'Could not withdraw approval.');audit_(actor,'WITHDRAW_APPROVAL','programs',eventId,'Administrator withdrew approval');return {ok:true,approved:false,message:'Your approval has been withdrawn.',count:listApprovals_(eventId).count};}
  const saved=saveRecordCore_('approvals',{eventId,name:actor.name||'Administrator',email:actor.email||'',approverKey:identity,designation:actor.designation||'Administrator',approvedAt:new Date().toISOString()},'system','');
  if(!saved.ok)throw new Error(saved.message);audit_(actor,'APPROVE','programs',eventId,'Program approved');return {ok:true,approved:true,message:'Your approval has been recorded.',count:listApprovals_(eventId).count};
}

function changeEventStatus_(p,actor) {
  const id=String(p.id||''), status=String(p.status||'');
  if(!id || ['Pending','Active','On Hold','Cancelled','Denied','Suspended'].indexOf(status)===-1) throw new Error('Invalid event status request.');
  const sheet=getModuleSheet_('programs'), row=findRowById_(sheet,id); if(!row) throw new Error('Program not found.');
  const record=rowToObject_(sheet,row); record.status=status;
  const saved=saveRecordCore_('programs',record,'admin','');
  if(saved.ok) { audit_(actor,'EVENT_STATUS','programs',id,'Status changed to '+status); if(status==='Cancelled'||status==='On Hold'||status==='Denied'||status==='Suspended') { saved.notification=notifyMembers_(record,status.toUpperCase()); if(!saved.notification.ok)saved.notificationWarning='Status updated, but email notification could not be sent.'; } }
  return saved;
}
function notifyMembers_(event,status) {
  try {
    const emails=[...new Set((listRecords('membership').rows||[]).map(r=>{const k=Object.keys(r).find(x=>['email','emailaddress','e-mail'].includes(x.toLowerCase().replace(/[ _-]/g,'')));return k?String(r[k]||'').trim():'';}).filter(x=>/^\S+@\S+\.\S+$/.test(x)))];
    if(!emails.length) return {ok:true,sent:0};
    const title=String(event.title||'CASOR Program'), start=String(event.startDate||''), end=String(event.endDate||''), host=String(event.host||'');
    const subject=status==='NEW'?'New CASOR Program: '+title:'CASOR Program Update: '+title;
    const body=(status==='NEW'?'A new CASOR program has been announced.':('The following program status has changed to '+status+'.'))+'\n\nProgram: '+title+'\nStart: '+start+'\nEnd: '+end+'\nHost: '+host+'\n\nCASOR Nigeria';
    // BCC batches protect recipients' email addresses and avoid exposing member lists.
    for(let i=0;i<emails.length;i+=80) { const options={to:emails[i],subject:subject,body:body}; const bcc=emails.slice(i+1,i+80); if(bcc.length) options.bcc=bcc.join(','); MailApp.sendEmail(options); }
    return {ok:true,sent:emails.length};
  } catch(e) { console.warn('Program email notification failed: '+e); return {ok:false,message:String(e)}; }
}

/** Public aggregate statistics only. Never returns membership records or personal details. */
function getPublicStats_() {
  const sheet = getModuleSheet_('membership');
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return {ok:true, memberCount:0};
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const idCol = headers.indexOf('id') + 1;
  if (!idCol) return {ok:true, memberCount:0};
  const ids = sheet.getRange(2, idCol, lastRow - 1, 1).getDisplayValues().flat();
  return {ok:true, memberCount:ids.filter(Boolean).length};
}

function requireAdmin_(key) {
  const expected=PropertiesService.getScriptProperties().getProperty('ADMIN_API_KEY');
  if (!expected || String(key)!==expected) throw new Error('Admin authorization failed. Configure ADMIN_API_KEY in Script Properties.');
}
function getDistinctValues_(moduleKey,field) {
  const r=listRecords(moduleKey); if(!r.ok) throw new Error(r.message);
  return [...new Set((r.rows||[]).map(x=>String(x[field]||'').trim()).filter(Boolean))].sort();
}
function getSetting_(key,fallback) {
  const r=listRecords('settings'); const row=(r.rows||[]).find(x=>x.key===key); return row ? String(row.value) : fallback;
}
function setSetting_(key,value) {
  if(!key) throw new Error('Setting key is required.');
  const r=listRecords('settings'); const row=(r.rows||[]).find(x=>x.key===key);
  return saveRecordCore_('settings',{id:row?row.id:'',key:key,value:String(value)},'admin','');
}

/**
 * Save or update one record. Any new data property becomes a new column
 * in the selected tab automatically.
 */
function saveRecord(moduleKey, data) {
  return saveRecordCore_(moduleKey, data || {}, 'admin', '');
}

/**
 * Shared save implementation. Admin submissions are tagged "admin".
 * Portal submissions are tagged "portal" and bound to a private owner token hash.
 */
function saveRecordCore_(moduleKey, data, source, ownerToken) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const sheet = getModuleSheet_(moduleKey);
    data = data || {};
    const now = new Date();
    let id = data.id ? String(data.id) : '';
    let rowNumber = id ? findRowById_(sheet, id) : 0;

    // About is a singleton: every save updates its first existing record.
    if (moduleKey === 'about' && !rowNumber && sheet.getLastRow() >= 2) {
      rowNumber = 2;
      id = String(rowToObject_(sheet, rowNumber).id || Utilities.getUuid());
    }
    if (!id) id = Utilities.getUuid();

    const oldRecord = rowNumber ? rowToObject_(sheet, rowNumber) : {};
    if (source === 'portal' && rowNumber) {
      if (oldRecord.source !== 'portal' || !ownerToken || oldRecord.ownerHash !== hashOwnerToken_(ownerToken)) {
        throw new Error('You can only edit records created by this portal page.');
      }
    }

    let imageUrl = oldRecord.imageUrl || data.imageUrl || '';
    let imageFileId = oldRecord.imageFileId || '';
    if (data.imageFile && data.imageFile.base64) {
      const newImage = saveImage_(data.imageFile);
      imageUrl = newImage.url;
      imageFileId = newImage.id;
      if (oldRecord.imageFileId && oldRecord.imageFileId !== imageFileId) trashFile_(oldRecord.imageFileId);
    }

    const cleanData = {};
    Object.keys(data).forEach(key => {
      if (['id', 'imageFile', 'imageUrl', 'imageFileId', 'submittedAt', 'updatedAt', 'source', 'ownerHash'].indexOf(key) === -1) {
        cleanData[key] = data[key];
      }
    });
    if (moduleKey === 'programs') {
      if (!cleanData.status) cleanData.status = 'Active';
      const startMs = Date.parse(String(cleanData.startDate || '') + 'T00:00:00Z');
      const endMs = Date.parse(String(cleanData.endDate || '') + 'T00:00:00Z');
      if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) {
        throw new Error('Choose a valid starting date and an ending date that is not earlier.');
      }
      cleanData.durationDays = Math.max(1, Math.round((endMs - startMs) / 86400000));
    }

    const record = Object.assign({}, oldRecord, cleanData, {
      id: id,
      submittedAt: oldRecord.submittedAt || now,
      updatedAt: now,
      source: oldRecord.source || source,
      ownerHash: oldRecord.ownerHash || (source === 'portal' ? hashOwnerToken_(ownerToken) : ''),
      imageUrl: imageUrl,
      imageFileId: imageFileId
    });
    ensureHeaders_(sheet, Object.keys(record));
    writeRecord_(sheet, record);
    return {ok: true, id: id, created: !rowNumber, message: rowNumber ? 'Record updated successfully.' : 'Record added successfully.'};
  } catch (err) {
    return {ok: false, message: err.message || String(err)};
  } finally {
    lock.releaseLock();
  }
}

function hashOwnerToken_(token) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(token), Utilities.Charset.UTF_8);
  return bytes.map(b => ('0' + ((b + 256) % 256).toString(16)).slice(-2)).join('');
}

/** Public-page bridge: reads all rows, but returns no ownership secrets. */
function portalListRecords(moduleKey) {
  const result = listRecords(moduleKey);
  if (result.ok) result.rows = result.rows.map(row => { const copy = Object.assign({}, row); delete copy.ownerHash; return copy; });
  return result;
}

/** Create a portal-owned record or edit one only when its private owner token matches. */
function portalSaveRecord(moduleKey, data, ownerToken) {
  if (moduleKey === 'about') return {ok:false, message:'About is managed as one administrator-edited profile and is read-only from portal pages.'};
  if (!ownerToken || String(ownerToken).length < 24) return {ok:false, message:'A valid portal owner token is required.'};
  return saveRecordCore_(moduleKey, data || {}, 'portal', String(ownerToken));
}

/** Portal pages can delete only their own portal-tagged records. */
function portalDeleteRecord(moduleKey, id, ownerToken) {
  if (moduleKey === 'about') return {ok:false, message:'The About profile cannot be deleted.'};
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    if (!ownerToken || String(ownerToken).length < 24) throw new Error('A valid portal owner token is required.');
    const sheet = getModuleSheet_(moduleKey);
    const rowNumber = findRowById_(sheet, String(id));
    if (!rowNumber) throw new Error('Record not found.');
    const record = rowToObject_(sheet, rowNumber);
    if (record.source !== 'portal' || record.ownerHash !== hashOwnerToken_(ownerToken)) {
      throw new Error('You can only delete records created by this portal page.');
    }
    if (record.imageFileId) trashFile_(record.imageFileId);
    sheet.deleteRow(rowNumber);
    return {ok:true, message:'Your portal record and its image were deleted.'};
  } catch (err) {
    return {ok:false, message:err.message || String(err)};
  } finally {
    lock.releaseLock();
  }
}

/** Return all rows and their actual current headers for dynamic table rendering. */
function listRecords(moduleKey) {
  try {
    const sheet = getModuleSheet_(moduleKey);
    const lastCol = sheet.getLastColumn();
    const lastRow = sheet.getLastRow();
    if (!lastCol || !lastRow) return {ok: true, headers: CONFIG.SYSTEM_HEADERS, rows: []};
    const headers = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0].filter(String);
    if (lastRow < 2) return {ok: true, headers: headers, rows: []};
    const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
    let rows = values.filter(row => row[headers.indexOf('id')] !== '').map(row => {
      const obj = {};
      headers.forEach((header, i) => { if (header !== 'ownerHash') obj[header] = serializeValue_(row[i], header); });
      if (!obj.source) obj.source = 'admin'; // legacy rows are treated as administrator records
      return obj;
    }).reverse();
    if (moduleKey === 'about' && rows.length > 1) rows = [rows[rows.length - 1]];
    const publicHeaders = headers.filter(h => h !== 'ownerHash');
    return {ok: true, headers: publicHeaders, rows: rows};
  } catch (err) {
    return {ok: false, message: err.message || String(err), headers: [], rows: []};
  }
}

/** Delete the row and move its associated uploaded image to Drive trash. */
function deleteRecord(moduleKey, id) {
  if (moduleKey === 'about') return {ok:false, message:'The About profile is a single editable record and cannot be deleted.'};
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const sheet = getModuleSheet_(moduleKey);
    const rowNumber = findRowById_(sheet, String(id));
    if (!rowNumber) return {ok: false, message: 'Record not found.'};
    const record = rowToObject_(sheet, rowNumber);
    if (record.imageFileId) trashFile_(record.imageFileId);
    sheet.deleteRow(rowNumber);
    return {ok: true, message: 'Record and associated image deleted.'};
  } catch (err) {
    return {ok: false, message: err.message || String(err)};
  } finally {
    lock.releaseLock();
  }
}

/** Run once manually in the Apps Script editor to authorize password-reset emails. */
function authorizeCasorEmailService() {
  const quota=MailApp.getRemainingDailyQuota();
  Logger.log('CASOR email service is authorized. Remaining recipient quota: '+quota);
  return quota;
}

/** Run once manually after configuring the master spreadsheet ID. */
function setupCatalogSheets() {
  Object.keys(CONFIG.MODULES).forEach(key => { const sheet = getModuleSheet_(key); backfillSource_(sheet); });
  migrateLegacyAdmins_();
  ensurePrimaryAdmin_();
  Logger.log('Master Catalog tabs are ready. Designated administrators are stored in Script Properties, not a spreadsheet tab.');
}

function getMasterSpreadsheet_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('MASTER_SPREADSHEET_ID') || CONFIG.MASTER_SPREADSHEET_ID;
  if (id && id.indexOf('PASTE_') !== 0) return SpreadsheetApp.openById(id);
  try { return SpreadsheetApp.getActiveSpreadsheet(); } catch (e) {}
  throw new Error('Master spreadsheet is not configured. Set MASTER_SPREADSHEET_ID in Script Properties or CONFIG.');
}

function getModuleSheet_(moduleKey) {
  const tabName = CONFIG.MODULES[moduleKey];
  if (!tabName) throw new Error('Unknown catalog category: ' + moduleKey);
  const ss = getMasterSpreadsheet_();
  let sheet = ss.getSheetByName(tabName);
  if (!sheet) sheet = ss.insertSheet(tabName);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, CONFIG.SYSTEM_HEADERS.length).setValues([CONFIG.SYSTEM_HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, CONFIG.SYSTEM_HEADERS.length).setFontWeight('bold');
  } else {
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].filter(String);
    if (headers.indexOf('id') === -1) {
      throw new Error('The first row of tab "' + tabName + '" must contain an id column. Back up existing data before adapting its headers.');
    }
    const missingSystem = CONFIG.SYSTEM_HEADERS.filter(h => headers.indexOf(h) === -1);
    if (missingSystem.length) ensureHeaders_(sheet, missingSystem);
  }
  return sheet;
}

function backfillSource_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const sourceCol = headers.indexOf('source') + 1;
  if (!sourceCol) return;
  const range = sheet.getRange(2, sourceCol, lastRow - 1, 1);
  const values = range.getValues();
  let changed = false;
  values.forEach(row => { if (!row[0]) { row[0] = 'admin'; changed = true; } });
  if (changed) range.setValues(values);
}

function ensureHeaders_(sheet, newHeaders) {
  const lastCol = sheet.getLastColumn();
  let headers = lastCol ? sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0].filter(String) : [];
  if (!headers.length) headers = [];
  const additions = newHeaders.filter(h => h && headers.indexOf(h) === -1);
  if (!headers.length) {
    headers = CONFIG.SYSTEM_HEADERS.slice();
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  if (additions.length) {
    sheet.getRange(1, headers.length + 1, 1, additions.length).setValues([additions]);
  }
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, sheet.getLastColumn()).setFontWeight('bold');
}

function findRowById_(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  const idCol = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].indexOf('id') + 1;
  if (!idCol) throw new Error('The id column is missing in ' + sheet.getName() + '.');
  const finder = sheet.getRange(2, idCol, lastRow - 1, 1).createTextFinder(String(id)).matchEntireCell(true).findNext();
  return finder ? finder.getRow() : 0;
}

function rowToObject_(sheet, rowNumber) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const values = sheet.getRange(rowNumber, 1, 1, headers.length).getValues()[0];
  const obj = {};
  headers.forEach((h, i) => { if (h) obj[h] = values[i]; });
  return obj;
}

function writeRecord_(sheet, record) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const values = headers.map(h => record[h] === undefined ? '' : record[h]);
  const rowNumber = findRowById_(sheet, String(record.id));
  if (rowNumber) sheet.getRange(rowNumber, 1, 1, headers.length).setValues([values]);
  else sheet.appendRow(values);
}

function saveImage_(fileData) {
  const folderId = PropertiesService.getScriptProperties().getProperty('MASTER_DRIVE_FOLDER_ID') || CONFIG.MASTER_DRIVE_FOLDER_ID;
  if (!folderId || folderId.indexOf('PASTE_') === 0) throw new Error('Shared Drive folder is not configured. Set MASTER_DRIVE_FOLDER_ID in Script Properties or CONFIG.');
  const bytes = Utilities.base64Decode(fileData.base64);
  if (bytes.length > CONFIG.MAX_IMAGE_BYTES) throw new Error('Image exceeds the 5 MB upload limit.');
  const mimeType = String(fileData.mimeType || 'image/jpeg');
  if (mimeType.indexOf('image/') !== 0) throw new Error('Only image files are accepted.');
  let folder;
  try {
    folder = DriveApp.getFolderById(folderId);
    // Force an access check now; getFolderById can return a handle before permission is tested.
    folder.getName();
  } catch (driveError) {
    // Recover from a deleted, mistyped or inaccessible configured folder by creating
    // a fresh CASOR uploads folder under the script owner's Drive and storing its ID.
    try {
      folder = DriveApp.createFolder('CASOR Shared Catalog Uploads');
      PropertiesService.getScriptProperties().setProperty('MASTER_DRIVE_FOLDER_ID', folder.getId());
      console.warn('Previous MASTER_DRIVE_FOLDER_ID was inaccessible. Created a replacement upload folder.');
    } catch (createError) {
      throw new Error('CASOR cannot access the configured Google Drive folder and could not create a replacement. Check the Apps Script account Drive permissions and rerun authorization. Details: ' + createError.message);
    }
  }
  const safeName = String(fileData.name || 'catalog-image').replace(/[^\w.\- ]/g, '_');
  const blob = Utilities.newBlob(bytes, mimeType, Date.now() + '_' + safeName);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  // Drive thumbnail URL is more reliable for displaying image previews in HTML tables.
  const fileId = file.getId();
  return {
    id: fileId,
    url: 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(fileId) + '&sz=w600'
  };
}

function updateSiteLogo_(p) {
  if(!p.imageFile || !p.imageFile.base64) throw new Error('Choose a logo image before saving.');
  const oldId=getSetting_('siteLogoFileId','');
  const uploaded=saveImage_(p.imageFile);
  setSetting_('siteLogoUrl',uploaded.url);setSetting_('siteLogoFileId',uploaded.id);
  if(oldId && oldId!==uploaded.id) trashFile_(oldId);
  return {ok:true,message:'CASOR site logo updated. Public pages will load the new logo automatically.',logoUrl:uploaded.url};
}

function trashFile_(fileId) {
  try {
    DriveApp.getFileById(String(fileId)).setTrashed(true);
  } catch (err) {
    console.warn('Could not move Drive image to trash: ' + err);
  }
}

function serializeValue_(value, header) {
  if (value instanceof Date) {
    if (header === 'submittedAt' || header === 'updatedAt') {
      return Utilities.formatDate(value, CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
    }
    return Utilities.formatDate(value, CONFIG.TIMEZONE, 'yyyy-MM-dd');
  }
  return value;
}

