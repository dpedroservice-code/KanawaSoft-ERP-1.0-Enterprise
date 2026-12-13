import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../app/index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app/app.js', import.meta.url), 'utf8');
const cloud = readFileSync(new URL('../app/cloud.js', import.meta.url), 'utf8');

test('password recovery requests and verifies the dedicated Supabase recovery OTP type', () => {
  assert.match(cloud, /resetPasswordForEmail\(normalizedEmail/);
  assert.match(cloud, /verifyOtp\(\{[\s\S]*?email:\s*normalizedEmail,[\s\S]*?token:\s*code,[\s\S]*?type:\s*'recovery'/);
  assert.match(cloud, /updateUser\(\{\s*password:\s*password\s*\}\)/);
});

test('normal sign-in and signup keep their own OTP types', () => {
  assert.match(cloud, /verifyOtp\(\{email:String\(identifier\|\|''\)\.trim\(\)\.toLowerCase\(\),token:code,type:'email'\}\)/);
  assert.match(cloud, /type: otpType === 'email' \? 'email' : 'signup'/);
});

test('login screen exposes a separate recovery flow with password confirmation', () => {
  assert.match(html, /id="forgotPasswordBtn"/);
  assert.match(html, /id="recoveryNewPassword"/);
  assert.match(html, /id="recoveryConfirmPassword"/);
  assert.match(app, /forgotPasswordButton\.addEventListener\('click'/);
  assert.match(app, /requestPasswordRecoveryOtp\(identifier\)/);
  assert.match(app, /verifyPasswordRecoveryOtp\(emailInput\.value, codeInput\.value, newPassword\)/);
  assert.match(app, /newPassword !== confirmPassword/);
});
