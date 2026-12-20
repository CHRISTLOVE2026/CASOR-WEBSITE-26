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
    posts: 'Posts',
    postLikes: 'PostLikes',
    ministryDescriptions: 'Ministry Positions',
    programs: 'Programs',
    books: 'Books',
    about: 'About',
    founder: 'Founder',
    membership: 'Membership',
    settings: 'Settings',
    students: 'StudentRegistrations',
    ministerialStaff: 'MinisterialStaff',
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
      if (['founder','membership','students','admins','accounts','audit','approvals','settings','postLikes'].indexOf(String(p.module))!==-1) throw new Error('This data is private.');
      const moduleKey=String(p.module || '');
      result = listRecords(moduleKey);
      if(moduleKey==='ministries') {
        const publicFields=['id','name','position','leadershipLevel','level','zone','state','subZone','chapter','session','imageUrl','description','quote','ministerialStaff','ministerialDesignation'];
        result.rows=(result.rows||[]).map(row=>{const safe={};publicFields.forEach(k=>{if(row[k]!==undefined)safe[k]=row[k];});return safe;});
      } else if(moduleKey==='posts') {
        result.rows=(result.rows||[]).filter(row=>String(row.status||'Published')==='Published').map(row=>({id:row.id,caption:row.caption||'',imageUrl:row.imageUrl||'',author:row.author||'CASOR Ambassador',status:row.status||'Published',createdAt:row.submittedAt||row.createdAt||''}));
      } else if(moduleKey==='ministryDescriptions') {
        result.rows=(result.rows||[]).map(row=>({id:row.id,position:row.position||row.name||'',description:row.description||''}));
      } else if(moduleKey==='ministerialStaff') {
        const publicFields=['id','name','position','leadershipLevel','level','zone','subZone','session','imageUrl','ministerialDesignation','description'];
        result.rows=(result.rows||[]).map(row=>{const safe={};publicFields.forEach(k=>{if(row[k]!==undefined)safe[k]=row[k];});return safe;});
      }
    } else if (p.action === 'suggestions') result = {ok:true, values:getDistinctValues_('ministries',String(p.field||''))};
    else if (p.action === 'sessions') result = {ok:true, values:getDistinctValues_('ministries','session')};
    else if (p.action === 'setting') { const key=String(p.key || ''); const allowed=['showBookPrices','membershipCounterBaseline','membershipCounterThreshold']; if(allowed.indexOf(key)<0) throw new Error('This setting is not publicly readable.'); result = {ok:true, value:getSetting_(key,key==='showBookPrices'?'false':'')}; }
    else if (p.action === 'publicSettings') result = {ok:true, studentRegistrationEnabled:getSetting_('studentRegistrationEnabled','true')==='true', executiveEventsEnabled:getSetting_('executiveEventsEnabled','false')==='true', executivePortalEnabled:getSetting_('executivePortalEnabled','true')==='true', logoUrl:getSetting_('siteLogoUrl',''), memberPostingEnabled:getSetting_('memberPostingEnabled','true')==='true', developerProfileVisible:getSetting_('developerProfileVisible','true')==='true', developerPhotoVisible:getSetting_('developerPhotoVisible','true')==='true', developerProfile:getPublicDeveloperProfile_().profile, birthdayTemplateUrl:getSetting_('birthdayTemplateUrl',''),birthdayTemplateFileId:getSetting_('birthdayTemplateFileId','')};
    else if (p.action === 'approvals') result = listApprovals_(String(p.eventId || ''));
    else if (p.action === 'stats') result = getPublicStats_();
    else if (p.action === 'developerProfile') result = getPublicDeveloperProfile_();
    else if (p.action === 'founder') result = getPublicFounder_();
    else if (p.action === 'birthdays') result = getUpcomingBirthdays_();
    else if (p.action === 'imageData') result = getPublicImageData_(String(p.fileId||''));
    else if (p.action === 'posts') result = getPublicPosts_(String(p.visitorId||''));
    else if (p.action === 'hierarchyOptions') result = getPublicHierarchyOptions_();
    else if (p.action === 'chapterMembers') result = getPublicChapterMembers_(String(p.zone||''),String(p.subZone||''),String(p.chapter||''));
    else result = {ok:true, service:'CASOR External Catalog API', actions:['list','sessions','setting','stats','publicSettings','approvals','developerProfile','founder','birthdays','imageData','chapterMembers','posts','hierarchyOptions']};
    if(p.action==='list'&&result&&Array.isArray(result.rows)){
      const privateKeys=['ownerHash','source','imageFileId','imageFile','visitorKey','voterKey','passwordHash','salt','inviteHash','resetCode','token'];
      result.rows=result.rows.map(row=>{const safe={};Object.keys(row||{}).forEach(k=>{if(privateKeys.indexOf(k)===-1)safe[k]=row[k];});return safe;});
    }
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
    else if (action==='adminPasswordResetRequest') { actor=authorizeRequest_(payload); if(!isMasterAdmin_(actor))throw new Error('Only the primary administrator or developer can request an officer password reset.'); result=requestAdminPasswordReset_(payload,actor); }
    else if (action==='adminPasswordResetComplete') result=completeAdminPasswordReset_(payload);
    else if (action==='developerProfileSave') result=saveDeveloperProfile_(payload);
    else if (action==='founderSave') { actor=authorizeRequest_(payload); requireAdminPermission_(actor,'founder','write'); result=saveFounder_(payload.data||{},actor); }
    else if (action==='founderVisibility') { actor=authorizeRequest_(payload); result=setSetting_('founderVisible',payload.visible?'true':'false'); PropertiesService.getScriptProperties().setProperty('CASOR_FOUNDER_VISIBILITY_EXPLICIT','true'); audit_(actor,'FOUNDER_VISIBILITY','settings','founderVisible',payload.visible?'Shown':'Hidden'); }
    else if (action==='birthdayTemplateUpdate') { actor=authorizeRequest_(payload); requireAdminPermission_(actor,'settings','write'); if(!payload.imageFile||!payload.imageFile.base64)throw new Error('Choose a birthday design image.'); const im=saveImage_(payload.imageFile); setSetting_('birthdayTemplateUrl',im.url); result=setSetting_('birthdayTemplateFileId',im.id); }
    else if (action==='developerProfileVisibility') { actor=authorizeRequest_(payload); if(String(actor.role||'')!=='primary')throw new Error('Only the primary administrator can hide or show the developer profile photograph.'); result=setSetting_('developerPhotoVisible',payload.visible?'true':'false'); }
    else if (action==='developerFullVisibility') result=setDeveloperFullVisibility_(payload);
    else if (action==='adminActivate') result=activateDesignatedAdmin_(payload);
    else if (action==='adminChangePassword') { actor=authorizeRequest_(payload); if(!payload.token) throw new Error('Administrator sign-in required.'); result=changeAdminPassword_(payload,actor); }
    else if (action==='login') result=loginAdmin_(payload);
    else if (action==='executiveSubmit') result=submitExecutive_(payload.data || {});
    else if (action==='postAuthorVerify') result=verifyPostAuthor_(payload);
    else if (action==='postCreate') result=createPublicPost_(payload);
    else if (action==='postLike') result=likePublicPost_(payload);
    else if (action==='executiveEventSubmit') result=submitExecutiveEvent_(payload.data || {});
    else if (action==='studentSubmit') result=submitStudent_(payload.data || {});
    else if (action==='membershipSubmit') result=submitMembership_(payload.data || {});
    else {
      actor = authorizeRequest_(payload);
      if(['adminList','adminCreateOfficer','adminSetStatus','adminSetRole','adminChangePassword','approve','toggleApproval','eventStatus','logoUpdate'].indexOf(action)!==-1 && !payload.token) throw new Error('Please sign in with your designated administrator account.');
      if (action==='list') {
        if (['admins','accounts','approvals','audit'].indexOf(String(payload.module))!==-1) throw new Error('This administrative data cannot be listed through the generic endpoint.');
        requireModulePermission_(actor,payload.module,'read');
        result=listRecords(payload.module);
      } else if(action==='adminList') {
        if(!isMasterAdmin_(actor)) throw new Error('Only the primary administrator or developer can view and manage designated officers.');
        if(String(payload.module||'')!=='admins') throw new Error('Invalid administrative list request.');
        const adminData=listDesignatedAdmins_();
        result={ok:true,headers:['id','name','email','designation','role','active','addedBy'],rows:adminData.map(r=>({id:r.id,name:r.name,email:r.email,designation:r.designation,role:normalizeAdminRole_(r.role),active:r.active,addedBy:r.addedBy||''}))};
      } else if(action==='adminCreateOfficer') {
        result=createDesignatedAdmin_(payload,actor);
      } else if(action==='adminSetStatus') {
        if(!isMasterAdmin_(actor)) throw new Error('Only the primary administrator or developer can change administrator access.');
        result=setDesignatedAdminStatus_(payload,actor);
      } else if(action==='adminSetRole') {
        if(!isMasterAdmin_(actor)) throw new Error('Only the primary administrator or developer can change officer roles.');
        result=setDesignatedAdminRole_(payload,actor);
      } else if(action==='adminDeleteOfficer') {
        if(!isMasterAdmin_(actor)) throw new Error('Only the primary administrator or developer can delete designated officers.');
        result=deleteDesignatedAdmin_(payload,actor);
      } else if(action==='adminUpdateOfficer') {
        if(!isMasterAdmin_(actor)) throw new Error('Only the primary administrator or developer can edit designated officers.');
        result=updateDesignatedAdmin_(payload,actor);
      } else if(action==='adminForcePasswordResetRequest') {
        if(!isMasterAdmin_(actor)) throw new Error('Only the primary administrator or developer can issue an officer temporary password.');
        result=issueAdminTemporaryPassword_(payload,actor);
      } else if (action==='save') {
        if(['admins','accounts','approvals','audit'].indexOf(String(payload.module))!==-1) throw new Error('Use the dedicated account or administrator management action for this data.');
        requireModulePermission_(actor,payload.module,'write');
        result=payload.module==='founder'?saveFounder_(payload.data||{},actor):saveRecordCore_(payload.module,payload.data||{},'admin','');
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
      } else if (action==='adminGetSetting') {
        requireAdminPermission_(actor,'settings','read');
        const key=String(payload.key||''); if(key!=='authorizedPosterEmails') throw new Error('Unsupported private setting.');
        result={ok:true,value:getSetting_(key,'')};
      } else if (action==='setting') {
        if(['developerProfileVisible','developerPhotoVisible'].indexOf(String(payload.key||''))!==-1) throw new Error('Developer visibility must use its dedicated authorization action.');
        if(String(payload.key||'')==='showBookPrices') requireAdminPermission_(actor,'books','bookSettings');
        else requireAdminPermission_(actor,'settings','write');
        result=setSetting_(payload.key,payload.value);
        if(result.ok) audit_(actor,'SETTING', 'settings', payload.key, 'Setting changed to '+String(payload.value));
      } else if (action==='eventStatus') { requireAdminPermission_(actor,'programs','eventStatus'); result=changeEventStatus_(payload,actor); }
      else if (action==='approve' || action==='toggleApproval') { requireAdminPermission_(actor,'programs','approve'); result=toggleProgramApproval_(payload,actor); }
      else if (action==='auditList') { if(!isMasterAdmin_(actor)) throw new Error('Only the primary administrator or developer can view the audit trail.'); result=listRecords('audit'); }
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
/** Manual-delivery password recovery for designated officers. No MailApp call is made. */
function requestAdminPasswordReset_(p,actor) {
  const email=String(p.email||'').trim().toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid administrator email address.');
  const record=getDesignatedAdmin_(email);
  if(!record || !record.active || !record.salt || !record.passwordHash) return {ok:true,message:'If an active designated administrator account exists for that email, a reset code has been generated for the authorized administrator to deliver manually.'};
  const code=String(Math.floor(100000+Math.random()*900000));
  const rateKey='CASOR_ADMIN_RESET_RATE_'+adminPropertyKey_(email),cache=CacheService.getScriptCache();if(cache.get(rateKey))throw new Error('A reset code was requested recently. Wait one minute before requesting another.');cache.put(rateKey,'1',60);
  const key='CASOR_ADMIN_RESET_'+adminPropertyKey_(email);
  PropertiesService.getScriptProperties().setProperty(key,JSON.stringify({hash:hashInvite_(code),expires:Date.now()+15*60*1000,attempts:0}));
  // Deliberately do not email this code. It is returned only to the authenticated
  // Primary Admin/Developer caller so they can copy and relay it securely.
  audit_(actor||{name:'CASOR Master Admin',email:'',designation:'Master Administrator'},'ADMIN_RESET_CODE_ISSUED','scriptProperties',adminPropertyKey_(email),'A 15-minute administrator reset code was generated for manual delivery.');
  return {ok:true,resetCode:code,expiresInMinutes:15,message:'Reset code generated. Copy it and send it securely to the officer. It expires in 15 minutes.'};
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
  record.salt=Utilities.getUuid();record.passwordHash=passwordHash_(next,record.salt);record.mustChangePassword=false;delete record.temporaryPasswordExpiresAt;saveDesignatedAdmin_(record);props.deleteProperty(key);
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
  return Object.keys(props).filter(k=>/^CASOR_ADMIN_[0-9a-f]{40}$/i.test(k)).map(k=>{try{return JSON.parse(props[k]);}catch(e){return null;}}).filter(r=>r&&r.email&&r.id);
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
  const inviterRole=normalizeAdminRole_(actor&&actor.role);
  const isMaster=isMasterAdmin_(actor);
  const allowedRoles=['secretary','events_coordinator','ministry_coordinator','librarian','membership_officer','communications_editor'];
  let role=isMaster?String(p.role||'secretary').trim():inviterRole;
  if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!designation)throw new Error('Enter the officer name, valid email and designation.');
  if(allowedRoles.indexOf(role)===-1)throw new Error('Your account cannot invite this administrator role.');
  if(!isMaster&&p.role&&normalizeAdminRole_(p.role)!==inviterRole)throw new Error('A designated officer can only invite another officer with the same role.');
  if(email===getPrimaryAdminEmail_()||email===String(PropertiesService.getScriptProperties().getProperty('CASOR_DEVELOPER_EMAIL')||'').trim().toLowerCase())throw new Error('Primary Admin and Developer master accounts cannot be created through officer invitations.');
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
function updateDesignatedAdmin_(p,actor){const email=String(p.email||'').trim().toLowerCase(),r=getDesignatedAdmin_(email);if(!r)throw new Error('Designated officer not found.');if(r.role==='primary'||email===getPrimaryAdminEmail_())throw new Error('The primary administrator account cannot be edited here.');const name=String(p.name||r.name).trim(),designation=String(p.designation||r.designation).trim();if(!name||!designation)throw new Error('Name and designation are required.');r.name=name;r.designation=designation;saveDesignatedAdmin_(r);audit_(actor,'EDIT_DESIGNATED_ADMIN','scriptProperties',r.id,'Officer name/designation updated');return {ok:true,message:'Designated officer details updated.'};}
function deleteDesignatedAdmin_(p,actor){const email=String(p.email||'').trim().toLowerCase(),r=getDesignatedAdmin_(email);if(!r)throw new Error('Designated officer not found.');if(r.role==='primary'||email===getPrimaryAdminEmail_())throw new Error('The primary administrator account cannot be deleted.');PropertiesService.getScriptProperties().deleteProperty(adminPropertyKey_(email));audit_(actor,'DELETE_DESIGNATED_ADMIN','scriptProperties',r.id,'Designated officer deleted');return {ok:true,message:'Designated officer deleted.'};}
/**
 * A master administrator cannot recover a stored password hash. Instead,
 * issue a random, short-lived temporary password, disclose it once to the
 * authenticated primary administrator/developer, and force a change at login.
 */
function issueAdminTemporaryPassword_(p,actor) {
  const email=String(p.email||'').trim().toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid designated-officer email address.');
  if(email===getPrimaryAdminEmail_()) throw new Error('The primary administrator password cannot be reset from the officer table.');
  const developerEmail=String(PropertiesService.getScriptProperties().getProperty('CASOR_DEVELOPER_EMAIL')||'').trim().toLowerCase();
  if(email===developerEmail) throw new Error('The developer master account is managed separately.');
  const record=getDesignatedAdmin_(email);
  if(!record||!record.active) throw new Error('No active designated officer was found for that email.');
  const temporaryPassword=Utilities.getUuid().replace(/-/g,'')+'aA7!';
  record.salt=Utilities.getUuid();
  record.passwordHash=passwordHash_(temporaryPassword,record.salt);
  record.mustChangePassword=true;
  record.temporaryPasswordExpiresAt=Date.now()+15*60*1000;
  saveDesignatedAdmin_(record);
  audit_(actor,'ADMIN_TEMP_PASSWORD_ISSUED','scriptProperties',record.id,'A 15-minute temporary password was issued; the officer must change it at first sign-in.');
  return {ok:true,temporaryPassword:temporaryPassword,expiresInMinutes:15,mustChangePassword:true,message:'Temporary password issued. It is shown only in this response, expires in 15 minutes, and must be changed at first sign-in.'};
}

function setDesignatedAdminStatus_(p,actor) {
  const email=String(p.email||'').trim().toLowerCase(),record=getDesignatedAdmin_(email);
  if(!record)throw new Error('Designated administrator not found.');
  if(record.role==='primary'||email===getPrimaryAdminEmail_())throw new Error('The primary administrator cannot be disabled here.');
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
  const props=PropertiesService.getScriptProperties(),devEmail=String(props.getProperty('CASOR_DEVELOPER_EMAIL')||'').trim().toLowerCase();
  if(devEmail&&email===devEmail){const cache=CacheService.getScriptCache(),attemptKey='CASOR_DEVELOPER_LOGIN_ATTEMPTS',attempts=Number(cache.get(attemptKey)||0);if(attempts>=10)throw new Error('Too many developer sign-in attempts. Try again in 30 minutes.');const salt=props.getProperty('CASOR_DEVELOPER_PASSWORD_SALT')||'',hash=props.getProperty('CASOR_DEVELOPER_PASSWORD_HASH')||'';if(!salt||!hash||passwordHash_(password,salt)!==hash){cache.put(attemptKey,String(attempts+1),1800);throw new Error('Invalid developer sign-in details.');}cache.remove(attemptKey);const token=Utilities.getUuid()+Utilities.getUuid();const actor={id:'CASOR_DEVELOPER',name:props.getProperty('CASOR_DEVELOPER_NAME')||'CASOR Developer',email:devEmail,designation:'Developer',role:'developer'};cache.put('CASOR_AUTH_'+token,JSON.stringify(actor),21600);audit_(actor,'DEVELOPER_LOGIN','scriptProperties','CASOR_DEVELOPER','Developer master account logged in');return {ok:true,token,user:actor,expiresIn:21600};}
  let record=getDesignatedAdmin_(email);const primary=getPrimaryAdminEmail_(),bootstrap=String(props.getProperty('ADMIN_API_KEY')||'');
  if(record&&primary&&email===primary&&!record.salt&&!record.passwordHash&&bootstrap&&password===bootstrap){record.salt=Utilities.getUuid();record.passwordHash=passwordHash_(password,record.salt);saveDesignatedAdmin_(record);props.setProperty('PRIMARY_ADMIN_BOOTSTRAPPED','true');}
  const cache=CacheService.getScriptCache(),attemptKey='CASOR_LOGIN_ATTEMPTS_'+adminPropertyKey_(email),attempts=Number(cache.get(attemptKey)||0);
  if(attempts>=10)throw new Error('Too many sign-in attempts. Try again in 30 minutes.');
  if(!record||!record.active||!record.salt||passwordHash_(password,String(record.salt))!==String(record.passwordHash)){cache.put(attemptKey,String(attempts+1),1800);throw new Error('Invalid administrator email or password, or your account is not designated.');}
  if(record.mustChangePassword&&Number(record.temporaryPasswordExpiresAt||0)<Date.now()) throw new Error('This temporary password has expired. Ask the primary administrator or developer to issue a new one.');
  cache.remove(attemptKey);const token=Utilities.getUuid()+Utilities.getUuid();
  const actor={id:record.id,name:record.name,email:record.email,designation:record.designation,role:record.role,mustChangePassword:!!record.mustChangePassword};
  CacheService.getScriptCache().put('CASOR_AUTH_'+token,JSON.stringify(actor),21600);audit_(actor,'LOGIN','scriptProperties',record.id,'Designated administrator logged in');
  return {ok:true,token,user:actor,expiresIn:21600};
}
/** Run once in Apps Script by the owner to configure the exclusive developer master login. */
function configureDeveloperMasterAccount(email,password,name){ensurePrimaryAdmin_();const e=String(email||'').trim().toLowerCase(),p=String(password||'');if(!/^\S+@\S+\.\S+$/.test(e)||p.length<16)throw new Error('Use a valid email and a developer password of at least 16 characters.');if(e===getPrimaryAdminEmail_())throw new Error('The developer master email must be different from the primary administrator email.');const props=PropertiesService.getScriptProperties(),salt=Utilities.getUuid();props.setProperties({CASOR_DEVELOPER_EMAIL:e,CASOR_DEVELOPER_PASSWORD_SALT:salt,CASOR_DEVELOPER_PASSWORD_HASH:passwordHash_(p,salt),CASOR_DEVELOPER_NAME:String(name||'CASOR Developer')},false);return 'Developer master account configured for '+e;}
function configureDeveloperMasterAccountFromProperties(){const props=PropertiesService.getScriptProperties(),email=props.getProperty('CASOR_DEVELOPER_SETUP_EMAIL'),password=props.getProperty('CASOR_DEVELOPER_SETUP_PASSWORD'),name=props.getProperty('CASOR_DEVELOPER_SETUP_NAME')||'CASOR Developer';if(!email||!password)throw new Error('First add CASOR_DEVELOPER_SETUP_EMAIL and CASOR_DEVELOPER_SETUP_PASSWORD to Script Properties.');const result=configureDeveloperMasterAccount(email,password,name);props.deleteProperty('CASOR_DEVELOPER_SETUP_EMAIL');props.deleteProperty('CASOR_DEVELOPER_SETUP_PASSWORD');props.deleteProperty('CASOR_DEVELOPER_SETUP_NAME');return result+' Temporary setup properties were deleted.';}
function isMasterAdmin_(actor){return ['primary','developer'].includes(String(actor&&actor.role||''));}
function hashInvite_(value) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(value),Utilities.Charset.UTF_8)); }
function changeAdminPassword_(p,actor) {
  const current=String(p.currentPassword||''),next=String(p.newPassword||'');
  if(String(actor.role||'')==='developer'){
    if(next.length<16)throw new Error('The Developer master password must contain at least 16 characters.');
    const props=PropertiesService.getScriptProperties(),salt=props.getProperty('CASOR_DEVELOPER_PASSWORD_SALT')||'',hash=props.getProperty('CASOR_DEVELOPER_PASSWORD_HASH')||'';
    if(!salt||!hash||passwordHash_(current,salt)!==hash)throw new Error('Current password is incorrect.');
    const nextSalt=Utilities.getUuid();props.setProperty('CASOR_DEVELOPER_PASSWORD_SALT',nextSalt);props.setProperty('CASOR_DEVELOPER_PASSWORD_HASH',passwordHash_(next,nextSalt));
    audit_(actor,'DEVELOPER_PASSWORD_CHANGED','scriptProperties','CASOR_DEVELOPER','Developer master password changed');
    return {ok:true,message:'Developer master password updated.'};
  }
  if(next.length<12)throw new Error('The new password must contain at least 12 characters.');
  const record=getDesignatedAdmin_(actor.email);if(!record||!record.salt||passwordHash_(current,String(record.salt))!==String(record.passwordHash))throw new Error('Current password is incorrect.');
  record.salt=Utilities.getUuid();record.passwordHash=passwordHash_(next,record.salt);record.mustChangePassword=false;delete record.temporaryPasswordExpiresAt;saveDesignatedAdmin_(record);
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
  const actor=JSON.parse(raw);
  if(String(actor.role||'')==='developer'){
    const current=String(PropertiesService.getScriptProperties().getProperty('CASOR_DEVELOPER_EMAIL')||'').trim().toLowerCase();
    if(!current||current!==String(actor.email||'').toLowerCase()){CacheService.getScriptCache().remove('CASOR_AUTH_'+token);throw new Error('Developer access has changed. Please sign in again.');}
  }else{
    const current=getDesignatedAdmin_(actor.email||'');
    if(!current||!current.active||String(current.id)!==String(actor.id)){CacheService.getScriptCache().remove('CASOR_AUTH_'+token);throw new Error('Your designated administrator access is no longer active. Please contact the primary administrator.');}
    if(normalizeAdminRole_(current.role)!==normalizeAdminRole_(actor.role)){CacheService.getScriptCache().remove('CASOR_AUTH_'+token);throw new Error('Your administrator role has changed. Please sign in again.');}
    if(current.mustChangePassword){
      if(Number(current.temporaryPasswordExpiresAt||0)<Date.now()) throw new Error('Your temporary password has expired. Ask the primary administrator or developer to issue a new one.');
      actor.mustChangePassword=true;
      if(!['adminChangePassword','logout'].includes(String((p&&p.action)||''))) throw new Error('You must change your temporary password before using the administrator dashboard.');
    } else actor.mustChangePassword=false;
  }
  return actor;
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
    developer: {modules:['*'], actions:['*']},
    secretary: {modules:['ministries','ministryDescriptions','programs','books','about','founder','membership','students','posts','logo','settings'], actions:['approve','eventStatus','bookSettings']},
    events_coordinator: {modules:['programs'], actions:['approve','eventStatus']},
    ministry_coordinator: {modules:['ministries','ministryDescriptions'], actions:[]},
    librarian: {modules:['books'], actions:['bookSettings']},
    membership_officer: {modules:['membership','students'], actions:[]},
    communications_editor: {modules:['about','founder','logo'], actions:[]}
  };
}
function requireAdminPermission_(actor, resource, operation) {
  const role=normalizeAdminRole_(actor && actor.role);
  const config=adminRolePermissions_()[role];
  if(!config) throw new Error('Your administrator role is not recognized. Contact the primary administrator.');
  if(role==='primary'||role==='developer') return true;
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
  const mapped=(module==='leaders'||module==='ministerialStaff')?'ministries':module;
  return requireAdminPermission_(actor,mapped,operation||'read');
}

function audit_(actor,action,moduleKey,recordId,details) {
  try { saveRecordCore_('audit',{actorName:actor.name||'',actorEmail:actor.email||'',designation:actor.designation||'',action,module:moduleKey||'',recordId:recordId||'',details:details||'',timestamp:new Date().toISOString()},'system',''); } catch(e) { console.warn('Audit write failed: '+e); }
}
function submitExecutive_(data) {
  if(getSetting_('executivePortalEnabled','true')!=='true') throw new Error('Executive entry is currently unavailable.');
  const level=String(data.leadershipLevel||data.level||'').trim();
  if(['National','Zone','Sub-Zone','Chapter'].indexOf(level)===-1) throw new Error('Select National, Zone, Sub-Zone or Chapter leadership level.');
  const isStaff=String(data.ministerialStaff||'No')==='Yes';
  const allowed=['name','position','leadershipLevel','level','zone','state','subZone','chapter','contact','phone','email','session','imageUrl','imageFile','ministerialStaff','ministerialDesignation'];
  const clean={}; allowed.forEach(k=>{if(data[k]!==undefined)clean[k]=data[k];});
  if(!clean.name || !clean.position || !clean.session) throw new Error('Name, position and session are required.');
  if(isStaff && !String(clean.ministerialDesignation||'').trim()) throw new Error('Enter your ministerial staff designation.');
  if(isStaff){delete clean.chapter;clean.description='';const saved=saveRecordCore_('ministerialStaff',clean,'portal','');if(saved.ok)audit_({name:'Public Executive Portal',email:'',designation:clean.ministerialDesignation||'Ministerial Staff'},'MINISTERIAL_STAFF_SUBMISSION','ministerialStaff',saved.id,'New ministerial staff profile submitted');return saved;}
  clean.description=''; clean.quote='';
  const saved=saveRecordCore_('ministries',clean,'portal','');
  if(saved.ok) audit_({name:'Public Executive Portal',email:'',designation:level},'EXECUTIVE_SUBMISSION','ministries',saved.id,'New student executive profile submitted');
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

function getPublicPosts_(visitorId) {
  const visitor=String(visitorId||'');
  const rows=(listRecords('posts').rows||[]).filter(r=>String(r.status||'Published')==='Published');
  const likes=listRecords('postLikes').rows||[];
  return {ok:true,rows:rows.map(r=>({id:r.id,caption:r.caption||'',imageUrl:r.imageUrl||'',author:r.author||'CASOR Ambassador',createdAt:r.submittedAt||r.createdAt||'',likes:likes.filter(x=>String(x.postId)===String(r.id)).length,likedByMe:!!visitor&&likes.some(x=>String(x.postId)===String(r.id)&&String(x.visitorKey||x.voterKey||'')===visitor)}))};
}
function normalizePersonName_(v){return String(v||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleUpperCase();}
function verifyPostAuthor_(p) {
  const data=p.data||{},email=String(data.email||'').trim().toLowerCase(),name=normalizePersonName_(data.name||data.fullname);
  if(!/^\S+@\S+\.\S+$/.test(email)||!name) throw new Error('Enter the email address and full name used for your CASOR student registration.');
  if(getSetting_('memberPostingEnabled','true')!=='true') throw new Error('Member posting is currently disabled by the administrator.');
  const registered=(listRecords('students').rows||[]).some(r=>String(r.email||'').trim().toLowerCase()===email&&normalizePersonName_(r.fullname||r.name)===name);
  if(!registered) throw new Error('We could not match that email and name to a Student Registration. Please register first or check the details you entered.');
  return {ok:true,verified:true,message:'Student registration verified. You can publish your post.'};
}
function createPublicPost_(p) {
  const data=p.data||{},email=String(data.email||'').trim().toLowerCase(),name=normalizePersonName_(data.name||data.fullname);
  if(!/^\S+@\S+\.\S+$/.test(email)||!name) throw new Error('Enter the email address and full name used for your CASOR student registration.');
  if(getSetting_('memberPostingEnabled','true')!=='true') throw new Error('Member posting is currently disabled by the administrator.');
  const registered=(listRecords('students').rows||[]).some(r=>String(r.email||'').trim().toLowerCase()===email&&normalizePersonName_(r.fullname||r.name)===name);
  if(!registered) throw new Error('We could not match that email and name to a Student Registration. Please register first or check the details you entered.');
  if(!data.imageFile||!data.imageFile.base64) throw new Error('Choose an image for your post.');
  const saved=saveRecordCore_('posts',{caption:String(data.caption||'').trim(),author:String(data.name||data.fullname).trim(),status:'Published',imageFile:data.imageFile},'portal','');
  if(!saved.ok) throw new Error(saved.message); return saved;
}
function likePublicPost_(p) {
  const postId=String(p.postId||''),visitor=String(p.visitorId||'');
  if(!postId||visitor.length<24||visitor.length>180) throw new Error('Refresh the page and try liking this post again.');
  if(!(listRecords('posts').rows||[]).some(r=>String(r.id)===postId&&String(r.status||'Published')==='Published')) throw new Error('Post not found.');
  const lock=LockService.getScriptLock();lock.waitLock(20000);
  try {
    const existing=(listRecords('postLikes').rows||[]).find(r=>String(r.postId)===postId&&(String(r.visitorKey||'')===visitor));
    if(existing) return {ok:true,liked:true,alreadyLiked:true,message:'You have already liked this post.'};
    const sheet=getModuleSheet_('postLikes'),now=new Date(),record={id:Utilities.getUuid(),postId:postId,visitorKey:visitor,likedAt:now,submittedAt:now,updatedAt:now,source:'public',ownerHash:'',imageUrl:'',imageFileId:''};
    ensureHeaders_(sheet,Object.keys(record));writeRecord_(sheet,record);return {ok:true,liked:true,message:'Thank you for liking this post.'};
  } finally {lock.releaseLock();}
}

function submitMembership_(data) {
  const clean={};
  Object.keys(data||{}).forEach(k=>{if(!['id','source','ownerHash','submittedAt','updatedAt','agree','picture','fileData'].includes(k)) clean[k]=data[k];});
  clean.fullname=String(clean.fullname||clean.name||'').trim();
  clean.email=String(clean.email||'').trim().toLowerCase();
  if(!clean.fullname) throw new Error('Full name is required.');
  if(!/^\S+@\S+\.\S+$/.test(clean.email)) throw new Error('Enter a valid email address.');
  if(data.imageFile && data.imageFile.base64) clean.imageFile=data.imageFile;
  const saved=saveRecordCore_('membership',clean,'public','');
  if(saved.ok) audit_({name:clean.fullname,email:clean.email,designation:'Member applicant'},'MEMBERSHIP_APPLICATION','membership',saved.id,'Public membership application submitted');
  return saved;
}

function submitStudent_(data) {
  if(getSetting_('studentRegistrationEnabled','true')!=='true') throw new Error('Student registration is currently closed.');
  const clean={}; Object.keys(data||{}).forEach(k=>{if(!['id','source','ownerHash','submittedAt','updatedAt'].includes(k))clean[k]=data[k];});
  clean.fullname=String(clean.fullname||clean.name||'').trim();
  if(!clean.fullname) throw new Error('Student full name is required.');
  if(!String(clean.session||'').trim()) throw new Error('Session is required.');
  clean.dateOfBirth=String(clean.dateOfBirth||clean.dob||'').trim();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(clean.dateOfBirth)) throw new Error('Date of birth is required.');
  const composite=String(clean.institutionChapter||'').trim();
  if(composite){const parts=composite.split(/\s+[—–|]\s+|\s+\|\s+/).map(x=>x.trim()).filter(Boolean);clean.institution=parts[0]||composite;clean.chapter=parts.length>1?parts.slice(1).join(' — '):'';}
  delete clean.institutionChapter; delete clean.level;
  const match=findMembershipMatch_(clean.email,clean.phone);
  if(match){clean.membershipId=match.id;clean.membershipMatch='Matched';clean.canonicalName=match.fullname||match.name||clean.fullname;clean.canonicalEmail=match.email||clean.email||'';clean.canonicalPhone=match.phone||clean.phone||'';clean.zone=match.zone||'';clean.subZone=match.subZone||'';clean.chapter=match.chapter||clean.chapter||'';clean.memberImageUrl=match.imageUrl||'';clean.memberImageFileId=match.imageFileId||'';}
  else clean.membershipMatch='Student registration only';
  const saved=saveRecordCore_('students',clean,'public','');
  if(saved.ok) audit_({name:clean.fullname,email:clean.email||'',designation:'Student'},'STUDENT_REGISTRATION','students',saved.id,match?'Student registration linked to existing membership record':'Public student registration submitted without a matching membership record');
  return saved;
}
function normalizeIdentity_(v){return String(v||'').trim().toLowerCase().replace(/[\s()+-]/g,'');}
function findMembershipMatch_(email,phone){
  const rows=(listRecords('membership').rows||[]),e=normalizeIdentity_(email),p=normalizeIdentity_(phone);
  if(!e&&!p)return null;
  return rows.find(r=>{const em=r.email||r.emailAddress||r['Email address']||'',ph=r.phone||r.contact||r.phoneNumber||r.mobile||'';return (e&&normalizeIdentity_(em)===e)||(p&&normalizeIdentity_(ph)===p);})||null;
}
function listApprovals_(eventId) {
  const rows=(listRecords('approvals').rows||[]).filter(r=>String(r.eventId)===String(eventId));
  return {ok:true,rows:rows.map(r=>({name:r.name,email:r.email,designation:r.designation,approvedAt:r.approvedAt})),count:rows.length};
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
  const record=rowToObject_(sheet,row); record.status=status; record.updatedAt=new Date();
  // A status decision is independent of scheduling. This endpoint changes only
  // status and updatedAt; it never asks for or writes replacement dates. Resume
  // restores Active while preserving the original startDate/endDate for countdowns.
  ensureHeaders_(sheet,Object.keys(record)); writeRecord_(sheet,record);
  const saved={ok:true,id:id,message:'Program status updated to '+status+'.'};
  audit_(actor,'EVENT_STATUS','programs',id,'Status changed to '+status);
  if(status==='Cancelled'||status==='On Hold'||status==='Denied'||status==='Suspended') { saved.notification=notifyMembers_(record,status.toUpperCase()); if(!saved.notification.ok)saved.notificationWarning='Status updated, but email notification could not be sent.'; }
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



function getPublicHierarchyOptions_() {
  // Build the public hierarchy from both membership locations and submitted
  // leadership locations. This avoids hiding a zone/sub-zone that has leaders
  // but does not yet have a corresponding member row.
  const out=[], seen={};
  const normalizeHeader=h=>String(h||'').toLowerCase().replace(/[ _-]/g,'');
  ['membership','ministries','ministerialStaff'].forEach(moduleKey=>{
    const sheet=getModuleSheet_(moduleKey), lr=sheet.getLastRow(), lc=sheet.getLastColumn();
    if(lr<2||!lc) return;
    const headers=sheet.getRange(1,1,1,lc).getDisplayValues()[0];
    const idx=names=>headers.findIndex(h=>names.includes(normalizeHeader(h)));
    const zi=idx(['zone','zonename']), si=idx(['subzone','subzonename']), ci=idx(['chapter','chaptername']), sti=idx(['state','stateoforigin','chapterstate','subzonestate']);
    const values=sheet.getRange(2,1,lr-1,lc).getDisplayValues();
    values.forEach(row=>{
      const zone=zi>=0?String(row[zi]||'').trim():'', subZone=si>=0?String(row[si]||'').trim():'', chapter=ci>=0?String(row[ci]||'').trim():'', state=sti>=0?String(row[sti]||'').trim():'';
      if(!zone&&!subZone&&!chapter) return;
      const key=[zone,subZone,chapter].join('|').toLowerCase();
      if(!seen[key]){seen[key]=true;out.push({zone,subZone,chapter,state});}
      else if(state){const found=out.find(x=>[x.zone,x.subZone,x.chapter].join('|').toLowerCase()===key);if(found&&!found.state)found.state=state;}
    });
  });
  const unique=k=>Array.from(new Set(out.map(x=>x[k]).filter(Boolean))).sort((a,b)=>a.localeCompare(b));
  return {ok:true,zones:unique('zone'),subZones:out.filter(x=>x.subZone),chapters:out.filter(x=>x.chapter)};
}

function getPublicChapterMembers_(zone,subZone,chapter) {
  if(!chapter) throw new Error('Chapter is required.');
  const norm=v=>String(v||'').trim().toLowerCase().replace(/\s+/g,' ');
  const collect=moduleKey=>{const sheet=getModuleSheet_(moduleKey),lr=sheet.getLastRow(),lc=sheet.getLastColumn();if(lr<2||!lc)return[];const headers=sheet.getRange(1,1,1,lc).getDisplayValues()[0],idx=names=>headers.findIndex(h=>names.includes(String(h||'').toLowerCase().replace(/[ _-]/g,'')));const ni=idx(['fullname','name','membername','firstname']),li=idx(['lastname','surname','familyname']),ci=idx(['chapter','chaptername']),zi=idx(['zone','zonename']),si=idx(['subzone','subzonename']);if(ci<0)return[];return sheet.getRange(2,1,lr-1,lc).getDisplayValues().map(row=>{const first=ni>=0?String(row[ni]||'').trim():'',last=li>=0?String(row[li]||'').trim():'',name=li>=0&&ni>=0&&String(headers[ni]).toLowerCase().replace(/[ _-]/g,'')==='firstname'?(first+' '+last).trim():first;return{name,chapter:String(row[ci]||'').trim(),zone:zi>=0?String(row[zi]||'').trim():'',subZone:si>=0?String(row[si]||'').trim():''};}).filter(x=>x.name&&norm(x.chapter)===norm(chapter)&&(!zone||!x.zone||norm(x.zone)===norm(zone))&&(!subZone||!x.subZone||norm(x.subZone)===norm(subZone)));};
  const primary=collect('membership'),fallback=collect('students'),seen={};const rows=[];primary.concat(fallback).forEach(x=>{const k=norm(x.name);if(!seen[k]){seen[k]=true;rows.push({name:x.name});}});return {ok:true,rows};
}

function ensureFounderVisibilityDefault_(){
  // One-time migration: older admin screens could leave founderVisible=false
  // before the visibility control was correctly integrated with platform settings.
  // On this first upgraded run, default the existing Founder profile to visible.
  // After migration, the administrator may intentionally turn it off and that
  // explicit choice is preserved.
  const props=PropertiesService.getScriptProperties();
  const migrationKey='CASOR_FOUNDER_VISIBILITY_DEFAULT_ON_V1';
  if(props.getProperty(migrationKey)!=='true'){
    const saved=setSetting_('founderVisible','true');
    if(saved && saved.ok===false) throw new Error(saved.message||'Could not enable the default Founder profile visibility.');
    props.setProperty(migrationKey,'true');
  }
}
function getPublicFounder_(){
  ensureFounderVisibilityDefault_();
  const rows=listRecords('founder').rows||[];
  // Founder is a singleton. listRecords returns the newest record first.
  const profile=rows.find(r=>String(r.name||'').trim())||{};
  const hasRecord=!!String(profile.name||'').trim();
  const setting=String(getSetting_('founderVisible','true')).trim().toLowerCase();
  const visible=hasRecord && setting!=='false' && setting!=='0' && setting!=='off';
  const imageUrl=profile.imageUrl||(profile.imageFileId?'https://drive.google.com/thumbnail?id='+encodeURIComponent(profile.imageFileId)+'&sz=w600':'');
  return {ok:true,visible:visible,profile:{name:profile.name||'',dateOfBirth:profile.dateOfBirth||'',foundingYear:profile.foundingYear||'',designation:profile.designation||'',quote:profile.quote||'',bio:profile.bio||'',imageUrl:imageUrl}};
}
function saveFounder_(data,actor){
  const rows=listRecords('founder').rows||[],existing=[...rows].reverse().find(r=>String(r.name||'').trim()&&!/^founder\s+profile\s*[—-]/i.test(String(r.name||'')))||rows[0]||{};
  const clean={id:existing.id||'',name:String(data.name||'').trim(),dateOfBirth:String(data.dateOfBirth||'').trim(),foundingYear:String(data.foundingYear||'').trim(),designation:String(data.designation||'').trim(),quote:String(data.quote||'').trim(),bio:String(data.bio||'').trim()};
  if(!clean.name||!clean.designation||!clean.bio)throw new Error('Founder name, designation and biography are required.');
  if(data.imageFile&&data.imageFile.base64)clean.imageFile=data.imageFile;else if(existing.imageUrl)clean.imageUrl=existing.imageUrl;else throw new Error('Choose the founder profile photograph from your device.');
  const saved=saveRecordCore_('founder',clean,'admin','');
  if(saved.ok){audit_(actor||{name:'Admin',email:'',designation:'Administrator'},'FOUNDER_PROFILE_SAVED','founder',saved.id,'Founder profile created or updated');}
  return saved;
}
function getUpcomingBirthdays_(){
  const studentRows=(listRecords('students').rows||[]),membershipRows=(listRecords('membership').rows||[]);
  const todayParts=Utilities.formatDate(new Date(),CONFIG.TIMEZONE,'yyyy-MM-dd').split('-').map(Number),baseMs=Date.UTC(todayParts[0],todayParts[1]-1,todayParts[2]);
  const buckets={};for(let i=0;i<=7;i++)buckets[i]=[];
  const people=new Map();
  function addPerson(r,source){
    const raw=String(r.dateOfBirth||r.dob||'').trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(raw))return;
    const name=String(r.fullname||r.name||'').trim();if(!name)return;
    const email=String(r.email||'').trim().toLowerCase();
    const key=email||name.toLowerCase().replace(/\s+/g,' ');
    const prior=people.get(key)||{};
    // Prefer student-registration photo/chapter details when the same person exists in both tabs.
    people.set(key,Object.assign({},prior,{
      name:name||prior.name,
      dateOfBirth:raw,
      imageUrl:String((source==='students'?(r.imageUrl||r.memberImageUrl):(r.imageUrl||r.memberImageUrl))||prior.imageUrl||''),
      imageFileId:String((r.imageFileId||r.memberImageFileId)||prior.imageFileId||''),
      chapter:String(r.chapter||r.school||prior.chapter||''),
      institution:String(r.institution||r.school||prior.institution||''),
      _source:source==='students'?'students':(prior._source||'membership')
    }));
  }
  membershipRows.forEach(r=>addPerson(r,'membership'));
  studentRows.forEach(r=>addPerson(r,'students'));
  people.forEach(r=>{
    const parts=r.dateOfBirth.split('-').map(Number);let nextMs=Date.UTC(todayParts[0],parts[1]-1,parts[2]);if(nextMs<baseMs)nextMs=Date.UTC(todayParts[0]+1,parts[1]-1,parts[2]);
    const days=Math.round((nextMs-baseMs)/86400000);if(days<0||days>7)return;
    buckets[days].push({name:r.name,imageUrl:r.imageUrl,imageFileId:r.imageFileId,birthdayMonthDay:r.dateOfBirth.slice(5),chapter:r.chapter,institution:r.institution});
  });
  Object.keys(buckets).forEach(k=>buckets[k].sort((a,b)=>a.name.localeCompare(b.name)));
  return {ok:true,days:buckets,today:Utilities.formatDate(new Date(),CONFIG.TIMEZONE,'yyyy-MM-dd'),total:Object.keys(buckets).reduce((n,k)=>n+buckets[k].length,0)};
}

function getPublicImageData_(fileId){
  if(!fileId)throw new Error('Image reference is missing.');
  const allowed=[getSetting_('birthdayTemplateFileId','')];
  (listRecords('students').rows||[]).forEach(r=>{if(r.imageFileId)allowed.push(String(r.imageFileId));if(r.memberImageFileId)allowed.push(String(r.memberImageFileId));});
  if(allowed.indexOf(fileId)===-1)throw new Error('This image is not available for public birthday graphics.');
  const blob=DriveApp.getFileById(fileId).getBlob();return {ok:true,mimeType:blob.getContentType()||'image/jpeg',base64:Utilities.base64Encode(blob.getBytes())};
}
function getPublicDeveloperProfile_() {
  const visible=getSetting_('developerProfileVisible','true')==='true';
  const props=PropertiesService.getScriptProperties();
  const developerChoiceMade=props.getProperty('CASOR_DEVELOPER_VISIBILITY_EXPLICIT')==='true';
  const adminPhotoVisible=getSetting_('developerPhotoVisible','true')==='true';
  // Before the developer makes an explicit choice, the primary admin's photo
  // control applies. Once the developer explicitly enables the full profile,
  // that higher-priority choice also restores the photograph.
  const photoVisible=visible&&((developerChoiceMade&&visible)||adminPhotoVisible);
  const photoFileId=getSetting_('developerPhotoFileId','');
  const savedPhotoUrl=getSetting_('developerPhotoUrl','');
  const stablePhotoUrl=photoFileId?'https://drive.google.com/thumbnail?id='+encodeURIComponent(photoFileId)+'&sz=w800':savedPhotoUrl;
  const fallbackPhotoUrl=photoFileId?'https://drive.google.com/uc?export=view&id='+encodeURIComponent(photoFileId):'';
  const profile={name:getSetting_('developerName',''),designation:getSetting_('developerDesignation',''),description:getSetting_('developerDescription',''),photoVisible:photoVisible,photoUrl:(photoVisible?stablePhotoUrl:''),photoFallbackUrl:(photoVisible?fallbackPhotoUrl:'')};
  return {ok:true,visible:visible,profile:profile};
}
function verifyDeveloperCode_(code){const props=PropertiesService.getScriptProperties(),expected=props.getProperty('CASOR_DEVELOPER_ACCESS_HASH')||'',salt=props.getProperty('CASOR_DEVELOPER_ACCESS_SALT')||'';if(!expected||!salt)throw new Error('Developer access has not been configured by the script owner.');const supplied=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,salt+String(code||''),Utilities.Charset.UTF_8).map(b=>('0'+((b+256)%256).toString(16)).slice(-2)).join('');if(supplied!==expected)throw new Error('Developer authorization failed.');return true;}
function setDeveloperFullVisibility_(p){const actor=authorizeRequest_(p);if(String(actor.role||'')!=='developer')verifyDeveloperCode_(p.code);const r=setSetting_('developerProfileVisible',p.visible?'true':'false');if(r.ok){PropertiesService.getScriptProperties().setProperty('CASOR_DEVELOPER_VISIBILITY_EXPLICIT','true');audit_(actor,'DEVELOPER_PROFILE_VISIBILITY','settings','developerProfileVisible',p.visible?'Shown':'Hidden');}return r;}
function saveDeveloperProfile_(p) {
  const developerActor=authorizeRequest_(p);if(String(developerActor.role||'')!=='developer')verifyDeveloperCode_(p.code);
  // Preserve the currently saved photograph when an administrator edits only text fields.
  const fields={developerName:String(p.name||'').trim(),developerDesignation:String(p.designation||'').trim(),developerDescription:String(p.description||'').trim()};
  if(p.imageFile&&p.imageFile.base64){const uploaded=saveImage_(p.imageFile);fields.developerPhotoUrl=uploaded.url;fields.developerPhotoFileId=uploaded.id;}
  if(!fields.developerName||!fields.developerDesignation||!fields.developerDescription) throw new Error('Name, designation and description are required.');
  Object.keys(fields).forEach(k=>setSetting_(k,fields[k]));
  return {ok:true,message:'Developer profile saved.'};
}

/** Public aggregate statistics only. Never returns membership records or personal details. */
function getPublicStats_() {
  const sheet = getModuleSheet_('membership');
  const lastRow = sheet.getLastRow();
  const baseline=Math.max(0,Number(getSetting_('membershipCounterBaseline','100'))||0);
  const threshold=Math.max(1,Number(getSetting_('membershipCounterThreshold','100'))||100);
  if (lastRow < 2) return {ok:true, memberCount:baseline, registeredCount:0, baseline:baseline, threshold:threshold};
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const idCol = headers.indexOf('id') + 1;
  if (!idCol) return {ok:true, memberCount:baseline, registeredCount:0, baseline:baseline, threshold:threshold};
  const ids = sheet.getRange(2, idCol, lastRow - 1, 1).getDisplayValues().flat();
  const count=new Set(ids.filter(Boolean).map(String)).size;
  // Below threshold, keep the manually configured public figure. Once the
  // unique registered count reaches the threshold, show the live DB count.
  return {ok:true, memberCount:count>=threshold?count:baseline, registeredCount:count, baseline:baseline, threshold:threshold};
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
    if ((moduleKey === 'about' || moduleKey === 'founder') && !rowNumber && sheet.getLastRow() >= 2) {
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
  if (moduleKey === 'about' || moduleKey === 'founder') return {ok:false, message:'This profile is managed as one administrator-edited record and is read-only from portal pages.'};
  if (!ownerToken || String(ownerToken).length < 24) return {ok:false, message:'A valid portal owner token is required.'};
  return saveRecordCore_(moduleKey, data || {}, 'portal', String(ownerToken));
}

/** Portal pages can delete only their own portal-tagged records. */
function portalDeleteRecord(moduleKey, id, ownerToken) {
  if (moduleKey === 'about' || moduleKey === 'founder') return {ok:false, message:'This singleton profile cannot be deleted.'};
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
    // The Ministry Positions sheet is the authoritative office hierarchy.
    // Return that catalogue in its actual spreadsheet row order, then use
    // the same order for every leadership record list and public display.
    if (moduleKey === 'ministryDescriptions') {
      rows.reverse(); // listRecords normally shows newest first; catalogue follows sheet index 2 order.
    } else if (moduleKey === 'ministries') {
      rows = sortMinistryPeopleByCatalogue_(rows);
    }
    // About and Founder are singleton records. listRecords is newest-first,
    // so retain the newest record rather than accidentally selecting the oldest.
    if ((moduleKey === 'about' || moduleKey === 'founder') && rows.length > 1) rows = [rows[0]];
    const publicHeaders = headers.filter(h => h !== 'ownerHash');
    return {ok: true, headers: publicHeaders, rows: rows};
  } catch (err) {
    return {ok: false, message: err.message || String(err), headers: [], rows: []};
  }
}


/**
 * Sorts leadership profiles using the exact row order in the existing
 * "Ministry Positions" spreadsheet tab. Unknown/new titles remain visible
 * after listed offices and retain their relative order.
 */
function sortMinistryPeopleByCatalogue_(people) {
  const catalogue = listRecords('ministryDescriptions').rows || [];
  const normalize = value => String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const rank = new Map();
  catalogue.forEach((item, index) => {
    const key = normalize(item.position || item.name);
    if (key && !rank.has(key)) rank.set(key, index);
  });
  return (people || []).map((person, index) => ({person, index})).sort((a, b) => {
    const ar = rank.has(normalize(a.person.position)) ? rank.get(normalize(a.person.position)) : Number.MAX_SAFE_INTEGER;
    const br = rank.has(normalize(b.person.position)) ? rank.get(normalize(b.person.position)) : Number.MAX_SAFE_INTEGER;
    return ar === br ? a.index - b.index : ar - br;
  }).map(entry => entry.person);
}

/** Delete the row and move its associated uploaded image to Drive trash. */
function deleteRecord(moduleKey, id) {
  if (moduleKey === 'about' || moduleKey === 'founder') return {ok:false, message:'This singleton profile is editable and cannot be deleted.'};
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
  const founderSheet=getModuleSheet_('founder');if(founderSheet.getLastRow()<2){saveRecordCore_('founder',{name:'Founder profile — update this entry',designation:'Founder',quote:'',bio:'Add the founder’s approved biography and story here. This is an editable placeholder, not an official biography.'},'admin','');setSetting_('founderVisible','true');}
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



/**
 * Idempotently seed the MinistryDescriptions catalogue from the supplied
 * ministries.html office/description statement. Run manually once after
 * setupCatalogSheets(); safe to run again. Existing descriptions are preserved.
 */
function initializeCasorMinistryPositions() {
  const approved = [
  {
    "position": "President",
    "description": "Oversees the entire fellowship, provides spiritual direction,\n            coordinates executives, and ensures the vision of CASOR Nigeria is fulfilled."
  },
  {
    "position": "Vice President",
    "description": "Assists the president in leadership duties and supervises fellowship operations And handles administrative activities outside the campus."
  },
  {
    "position": "Vice President II",
    "description": "Supports departmental coordination and helps execute strategic fellowship activities And handles administrative activities relating to the School."
  },
  {
    "position": "Elect-Com Chairman",
    "description": "The king maker of the fellowship leadership system. Oversees elections,\n            appoints and confirms new executives, and ensures smooth leadership transitions\n            from the president downward."
  },
  {
    "position": "General Secretary",
    "description": "Handles official records, meeting minutes, documentation,\n            and fellowship communications."
  },
  {
    "position": "Assistant General Secretary",
    "description": "Assists the General Secretary in documentation and administrative coordination."
  },
  {
    "position": "Organizing Secretary",
    "description": "Coordinates logistics, event arrangements, and fellowship planning activities."
  },
  {
    "position": "Assistant Organizing Secretary",
    "description": "Supports organization of programs, conferences, and fellowship events."
  },
  {
    "position": "Sisters Coordinator",
    "description": "Coordinates the sisters fellowship arm and encourages spiritual development among sisters."
  },
  {
    "position": "Treasurer",
    "description": "Manages the organization’s finances. Keeps accurate records of all income and expenses, safeguards funds, and prepares financial reports for accountability and transparency."
  },
  {
    "position": "financial secretary",
    "description": "Handles financial documentation and records. Receives payments, issues receipts, maintains member financial records, and works closely with the Treasurer to ensure accurate bookkeeping."
  },
  {
    "position": "Assistant financial secretary",
    "description": "Assists to handles financial documentation and records. Receives payments, issues receipts, maintains member financial records, and works closely with the Treasurer to ensure accurate bookkeeping."
  },
  {
    "position": "Brothers Coordinator",
    "description": "Oversees the welfare, spiritual growth, and unity of the brothers within the fellowship."
  },
  {
    "position": "Assistant Brothers Coordinator",
    "description": "Assists to oversees the welfare, spiritual growth, and unity of the brothers within the fellowship."
  },
  {
    "position": "Prayer Coordinator",
    "description": "Leads prayer activities, intercession programs, vigils, and spiritual warfare sessions."
  },
  {
    "position": "Assistant Prayer Coordinator",
    "description": "Assists in prayer activities, intercession programs, vigils, and spiritual warfare sessions."
  },
  {
    "position": "Bible Study Coordinator",
    "description": "Organizes Bible study teachings, discipleship classes, and scripture growth sessions."
  },
  {
    "position": "Assistant Bible Study Coordinator",
    "description": "Assists in the Bible study sessions and campus discipleship activities."
  },
  {
    "position": "Sunday School Director",
    "description": "Supervises Sunday school teachings, lesson coordination, and Christian education."
  },
  {
    "position": "ASSISTANT Sunday School Director",
    "description": "Assists in managing Sunday school programs and educational activities."
  },
  {
    "position": "Evangelism Coordinator",
    "description": "Leads outreach programs, evangelism campaigns, and soul-winning activities."
  },
  {
    "position": "Assistant Evangelism Coordinator",
    "description": "Assists in organizing outreach missions and campus evangelism activities."
  },
  {
    "position": "Academic Director",
    "description": "Oversees all academic-related activities. Coordinates tutorials, study groups, seminars, and academic support programs to help members excel in their studies."
  },
  {
    "position": "Assistant Academic Director",
    "description": "Assistant to oversees all academic-related activities. Coordinates tutorials, study groups, seminars, and academic support programs to help members excel in their studies."
  },
  {
    "position": "Music Director",
    "description": "Leads the choir ministry, worship sessions, and music administration."
  },
  {
    "position": "Assistant Music Director",
    "description": "Assists in choir rehearsals, worship coordination, and music development."
  },
  {
    "position": "Technical Director",
    "description": "Oversees media systems, sound equipment, livestreaming, and technical operations."
  },
  {
    "position": "Assistant Technical Director",
    "description": "Supports all technical operations and ensures smooth digital ministry activities."
  },
  {
    "position": "Drama Coordinator",
    "description": "Oversees gospel drama ministrations, stage productions, and creative presentations."
  },
  {
    "position": "Assistant Drama Coordinator",
    "description": "Assists in organizing drama rehearsals and stage ministry activities."
  },
  {
    "position": "Welfare Coordinator",
    "description": "Cares for the well-being of members by identifying needs, offering support, and coordinating assistance during times of illness, bereavement, or hardship. Organizes welfare drives, visits, and programs that foster a sense of belonging and care within the organization."
  },
  {
    "position": "Assistant welfare Coordinator",
    "description": "Assists to cares for the well-being of members by identifying needs, offering support, and coordinating assistance during times of illness, bereavement, or hardship. Organizes welfare drives, visits, and programs that foster a sense of belonging and care within the organization."
  },
  {
    "position": "Sanitation Secretary",
    "description": "Ensures a clean and healthy environment for all activities. Organizes sanitation exercises, assigns cleaning duties, and promotes hygiene standards during meetings and events."
  },
  {
    "position": "Assistant Sanitation Secretary",
    "description": "Assists to ensures a clean and healthy environment for all activities. Organizes sanitation exercises, assigns cleaning duties, and promotes hygiene standards during meetings and events."
  },
  {
    "position": "FYB Chairman",
    "description": "Supports final-year members through graduation and transition. Organizes send-off programs, provides guidance on projects/defenses, and ensures they are carried along in fellowship activities."
  },
  {
    "position": "Follow-Up Chairman I",
    "description": "Ensures new converts and members are integrated and spiritually nurtured."
  },
  {
    "position": "Follow-Up Chairman II",
    "description": "Coordinates member retention and discipleship follow-up programs."
  },
  {
    "position": "Follow-Up Chairman III",
    "description": "Oversees welfare tracking and member engagement activities."
  }
];
  const existing=listRecords('ministryDescriptions').rows||[];
  const byName={}; existing.forEach(r=>{byName[String(r.position||r.name||'').trim().toLowerCase().replace(/\s+/g,' ')]=r;});
  let inserted=0,skipped=0;
  approved.forEach(item=>{
    const key=item.position.trim().toLowerCase().replace(/\s+/g,' ');
    if(byName[key]) { skipped++; return; }
    const saved=saveRecordCore_('ministryDescriptions',{position:item.position,description:item.description},'admin','');
    if(!saved.ok) throw new Error('Could not import '+item.position+': '+saved.message);
    inserted++;
  });
  const summary={ok:true,source:'supplied ministries.html',approvedPositions:approved.length,inserted:inserted,alreadyPresent:skipped,totalAfterRun:(listRecords('ministryDescriptions').rows||[]).length};
  Logger.log(JSON.stringify(summary)); return summary;
}


/** Run from the bound Apps Script editor to set/rotate the developer-only code. */
function configureCasorDeveloperAccessCode() {
  const code=Browser.inputBox('CASOR developer access','Enter a strong developer-only access code (minimum 16 characters):',Browser.Buttons.OK_CANCEL);
  if(code=== 'cancel') return {ok:false,message:'Cancelled.'};
  if(String(code).length<16) throw new Error('Developer access code must contain at least 16 characters.');
  const salt=Utilities.getUuid()+'-'+Utilities.getUuid();
  const hash=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,salt+String(code),Utilities.Charset.UTF_8).map(b=>('0'+((b+256)%256).toString(16)).slice(-2)).join('');
  const props=PropertiesService.getScriptProperties();props.setProperty('CASOR_DEVELOPER_ACCESS_SALT',salt);props.setProperty('CASOR_DEVELOPER_ACCESS_HASH',hash);
  return {ok:true,message:'Developer access code hash and salt saved in Script Properties. The raw code was not stored.'};
}
