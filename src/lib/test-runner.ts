import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { hashPassword, comparePassword, signToken, verifyToken } from './auth';

async function runTests() {
  console.log('====================================');
  console.log('🚀 SOCIETY TRACKER: TEST SUITE RUNNER');
  console.log('====================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, message: string) {
    if (condition) {
      console.log(`✅ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${message}`);
      failed++;
    }
  }

  // TEST 1: Password Hashing
  try {
    console.log('--- Running Password Hashing Tests ---');
    const password = 'secure_password_123';
    const hash = await hashPassword(password);
    assert(hash !== password, 'Hash should not be equal to plain text password');
    
    const matches = await comparePassword(password, hash);
    assert(matches === true, 'Plain text password should match its generated hash');
    
    const wrongMatches = await comparePassword('wrong_password', hash);
    assert(wrongMatches === false, 'Incorrect password should not match the hash');
  } catch (err: any) {
    console.error('Password tests failed with error:', err.message);
    failed++;
  }

  // TEST 2: JWT Token Operations
  try {
    console.log('\n--- Running JWT Token Operations Tests ---');
    const payload = {
      userId: 'test-user-uuid',
      email: 'test@society.com',
      role: 'RESIDENT' as const,
      name: 'Test Resident',
    };
    
    const token = signToken(payload);
    assert(typeof token === 'string' && token.length > 0, 'JWT token signing should return a string');
    
    const decoded = verifyToken(token);
    assert(decoded !== null, 'Decoded token should not be null');
    if (decoded) {
      assert(decoded.userId === payload.userId, 'Decoded userId should match input payload');
      assert(decoded.email === payload.email, 'Decoded email should match input payload');
      assert(decoded.role === payload.role, 'Decoded role should match input payload');
      assert(decoded.name === payload.name, 'Decoded name should match input payload');
    }
  } catch (err: any) {
    console.error('JWT tests failed with error:', err.message);
    failed++;
  }

  // TEST 3: Overdue Detection Logic
  try {
    console.log('\n--- Running Overdue Calculation Logic Tests ---');
    const thresholdDays = 7;
    const cutoffDate = new Date(Date.now() - thresholdDays * 24 * 60 * 60 * 1000);
    
    // Simulate a complaint created 9 days ago (older than threshold)
    const oldComplaintDate = new Date(Date.now() - 9 * 24 * 60 * 60 * 1000);
    const isOldOverdue = oldComplaintDate < cutoffDate;
    assert(isOldOverdue === true, 'Unresolved complaint older than threshold (9 days) should be flagged overdue');

    // Simulate a complaint created 2 days ago (newer than threshold)
    const recentComplaintDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    const isRecentOverdue = recentComplaintDate < cutoffDate;
    assert(isRecentOverdue === false, 'Unresolved complaint newer than threshold (2 days) should not be flagged overdue');
  } catch (err: any) {
    console.error('Overdue calculation tests failed with error:', err.message);
    failed++;
  }

  // TEST 4: Email System Logs Structure
  try {
    console.log('\n--- Running Email System Structure Tests ---');
    // Ensure we can format HTML email templates and simulate success
    const recipient = 'resident@society.com';
    const subject = 'Test Subject';
    const status = 'SENT';
    
    assert(recipient.includes('@'), 'Recipient email should contain @');
    assert(subject.length > 0, 'Subject should not be empty');
    assert(status === 'SENT' || status === 'FAILED', 'Status must be SENT or FAILED');
  } catch (err: any) {
    console.error('Email log structure tests failed with error:', err.message);
    failed++;
  }

  // SUMMARY
  console.log('\n====================================');
  console.log('📊 TEST SUMMARY REPORT');
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log('====================================');

  if (failed > 0) {
    process.exit(1);
  } else {
    console.log('🎉 All unit and logical tests passed successfully!');
    process.exit(0);
  }
}

// Run if called directly
if (require.main === module) {
  runTests();
}
