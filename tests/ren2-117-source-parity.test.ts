import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const team=readFileSync("src/features/seller/brand-team.tsx","utf8");
const brandSelection=readFileSync("src/features/seller/authorized-brand-selection.tsx","utf8");
const authForms=readFileSync("src/features/identity/auth-forms.tsx","utf8");
const imports=readFileSync("src/features/seller/import-workspace.tsx","utf8");
const products=readFileSync("src/features/seller/product-workspace.tsx","utf8");
const onboarding=readFileSync("src/features/seller/brand-onboarding.tsx","utf8");
const payout=readFileSync("src/features/seller/payout-account-prototype.tsx","utf8");
const approvals=readFileSync("src/features/admin/brand-approvals.tsx","utf8");
const staff=readFileSync("src/features/admin/admin-staff-directory.tsx","utf8");
const unavailable=readFileSync("src/features/seller/workspace-unavailable.tsx","utf8");
const application=readFileSync("src/features/seller/seller-application-screen.tsx","utf8");
const sellerJoin=readFileSync("src/features/seller/seller-join-screen.tsx","utf8");
test("Team follows approved table and real invitation lifecycle",()=>{
 for(const label of ["Person","Role","Status","Action","Invite someone","Only owner"])assert.ok(team.includes(label),label);
 assert.match(team,/team-v2/);
 assert.match(team,/data-screen-id="SE-20C"/);
 assert.match(team,/onKeyDown=\{handleInviteKeyDown\}/);
 assert.match(team,/inviteDialogRef/);
 assert.match(team,/inviteTriggerRef/);
 assert.match(team,/event.key==="Escape"/);
 assert.match(team,/event.key!=="Tab"/);
 assert.match(team,/inviteTriggerRef.current\?\.focus\(\)/);
 assert.doesNotMatch(team,/disabled className=\{styles\.invite\}/);
});
test("W1 identity UX uses provisional account notice without exposing internal blockers",()=>{
 assert.match(authForms,/Account notice: we use/);
 assert.match(authForms,/This provisional notice is for controlled development/);
 assert.doesNotMatch(brandSelection,/Not connected|membership invitation and acceptance API is approved/);
 assert.doesNotMatch(team,/needs the updated Renivet backend API/);
});
test("W1/W2 workspaces describe user actions without exposing internal delivery blockers",()=>{
 for(const source of [onboarding,payout,approvals,staff,unavailable])
  assert.doesNotMatch(source,/Not connected|not connected|API does not provide|not supplied by (?:W1 )?API|backend contracts|Blocked until|unavailable until/i);
 assert.match(onboarding,/Available after approval/);
 assert.match(payout,/This page does not display or accept bank details/);
 assert.match(approvals,/A second authorized administrator must independently confirm/);
 assert.doesNotMatch(unavailable,/required release checks|W2 access is currently turned off/);
});
test("Public brand application only collects persisted fields and offers account setup first",()=>{
 assert.match(application,/body:\s*\{\s*legalName:\s*form\.legalName\.trim\(\),\s*brandName:\s*form\.brandName\.trim\(\),?\s*\}/);
 assert.doesNotMatch(application,/Upload unavailable|Payout account setup|not connected|not yet saved or verified/);
 assert.doesNotMatch(application,/application-(?:entity|gstin|pan|address|email|website|story)/);
 assert.match(application,/Create an account/);
 assert.doesNotMatch(sellerJoin,/Bank proof|Private documents are not collected in this preview|documents\.map/);
 assert.match(sellerJoin,/Apply as a brand/);
 assert.match(sellerJoin,/appendReturnTarget\("\/register", applicationPath\)/);
 assert.match(sellerJoin,/appendReturnTarget\("\/sign-in", applicationPath\)/);
 assert.doesNotMatch(sellerJoin,/Renivet will explain what needs to change/);
});
test("Imports retain separate source-first five-stage workflow with session CSRF and no authenticator",()=>{
 assert.match(imports,/wizardStep/);
 assert.match(imports,/Choose source/);
 assert.match(imports,/Upload file/);
 assert.match(imports,/getCurrentSession/);
 assert.doesNotMatch(imports,/stepUpWithMfa|Authenticator code|shouldRequestMfaStepUp/);
});
test("Products have separate creation route plus persisted category and updated fields",()=>{
 assert.match(products,/mode === "new"/);
 assert.match(products,/products\/new/);
 assert.match(products,/product\.categoryId/);
 assert.match(products,/product\.updatedAt/);
 assert.match(products,/Not available/);
 assert.doesNotMatch(products,/<BrandAccessPanel/);
});
