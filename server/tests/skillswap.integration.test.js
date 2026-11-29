process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_skillswap_suite';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { Server } = require('socket.io');
const { io: ioClient } = require('socket.io-client');

const createApp = require('../app');
const { initSockets } = require('../sockets');
const { seedCategories } = require('../config/seed');
const { User, SkillCategory, CreditTransaction } = require('../models');

describe('SkillSwap End-to-End Integration Suite', () => {
  let mongoServer;
  let httpServer;
  let serverUrl;
  let app;

  let studentAToken;
  let studentAId;
  let studentBToken;
  let studentBId;
  let studentCToken;
  let studentCId;
  let adminToken;

  let programmingCatId;
  let designCatId;
  let studentASkillId;
  let studentBSkillId;
  let exchangeRequestId;
  let conversationId;
  let sessionId;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
    await seedCategories();

    const progCat = await SkillCategory.findOne({ name: 'Programming' });
    const uxCat = await SkillCategory.findOne({ name: 'UI/UX Design' });
    programmingCatId = progCat._id.toString();
    designCatId = uxCat._id.toString();

    app = createApp();
    httpServer = http.createServer(app);
    const io = new Server(httpServer, { cors: { origin: '*' } });
    initSockets(io);

    await new Promise((resolve) => {
      httpServer.listen(0, '127.0.0.1', () => {
        const { port } = httpServer.address();
        serverUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await mongoose.disconnect();
    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('1. Registers users, enforces duplicates/invalid login, and blocks unauthenticated access', async () => {
    // Unauthenticated protected route check
    const unauthRes = await request(app).get('/api/auth/me');
    assert.equal(unauthRes.status, 401);

    // Register Student A (knows JavaScript, wants UI/UX Design)
    const regA = await request(app).post('/api/auth/register').send({
      fullName: 'Student Alpha',
      username: 'student_a',
      email: 'studenta@test.dev',
      password: 'Password123!',
    });
    assert.equal(regA.status, 201);
    assert.equal(regA.body.success, true);
    assert.ok(regA.body.data.token);
    assert.equal(regA.body.data.user.role, 'user');
    assert.equal(regA.body.data.user.skillCredits, 5);
    studentAToken = regA.body.data.token;
    studentAId = regA.body.data.user._id;

    // Duplicate email rejection
    const dupRes = await request(app).post('/api/auth/register').send({
      fullName: 'Duplicate User',
      username: 'other_name',
      email: 'studenta@test.dev',
      password: 'Password123!',
    });
    assert.equal(dupRes.status, 409);

    // Invalid password login rejection
    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'studenta@test.dev',
      password: 'WrongPassword!',
    });
    assert.equal(badLogin.status, 401);

    // Register Student B (knows UI/UX Design, wants JavaScript)
    const regB = await request(app).post('/api/auth/register').send({
      fullName: 'Student Beta',
      username: 'student_b',
      email: 'studentb@test.dev',
      password: 'Password123!',
    });
    assert.equal(regB.status, 201);
    studentBToken = regB.body.data.token;
    studentBId = regB.body.data.user._id;

    // Register Student C (knows Photography, wants Spanish - no match with A)
    const regC = await request(app).post('/api/auth/register').send({
      fullName: 'Student Gamma',
      username: 'student_c',
      email: 'studentc@test.dev',
      password: 'Password123!',
    });
    assert.equal(regC.status, 201);
    studentCToken = regC.body.data.token;
    studentCId = regC.body.data.user._id;

    // Create Admin directly in DB and log in
    await User.create({
      fullName: 'Admin User',
      username: 'admin_test',
      email: 'admin@test.dev',
      password: 'Password123!',
      role: 'admin',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@test.dev',
      password: 'Password123!',
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.data.token;

    // Regular user cannot access admin endpoints
    const forbiddenAdmin = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(forbiddenAdmin.status, 403);
  });

  it('2. Updates user profiles while preventing credit/role tampering', async () => {
    const updateA = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        bio: 'Full-stack JavaScript learner building web apps.',
        location: 'Delhi',
        education: 'B.Tech CS',
        experienceLevel: 'Advanced',
        preferredMode: 'Online',
        skillsToTeach: [{ name: 'JavaScript', level: 'Advanced' }],
        skillsToLearn: [{ name: 'UI/UX Design', level: 'Beginner' }],
        availability: { days: ['Saturday', 'Sunday'], timeSlots: ['Evening'], timezone: 'UTC' },
        skillCredits: 9999,
        role: 'admin',
      });

    assert.equal(updateA.status, 200);
    assert.equal(updateA.body.data.user.skillCredits, 5);
    assert.equal(updateA.body.data.user.role, 'user');

    const updateB = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${studentBToken}`)
      .send({
        bio: 'UI/UX Designer specializing in Figma and prototyping.',
        experienceLevel: 'Expert',
        preferredMode: 'Online',
        skillsToTeach: [{ name: 'UI/UX Design', level: 'Expert' }],
        skillsToLearn: [{ name: 'JavaScript', level: 'Beginner' }],
        availability: { days: ['Saturday', 'Sunday'], timeSlots: ['Evening'], timezone: 'UTC' },
      });
    assert.equal(updateB.status, 200);

    const updateC = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${studentCToken}`)
      .send({
        bio: 'Photographer learning Spanish.',
        preferredMode: 'Offline',
        skillsToTeach: [{ name: 'Photography', level: 'Intermediate' }],
        skillsToLearn: [{ name: 'Spanish', level: 'Beginner' }],
        availability: { days: ['Monday'], timeSlots: ['Morning'], timezone: 'UTC' },
      });
    assert.equal(updateC.status, 200);
  });

  it('3. Creates, searches, filters, and enforces ownership on marketplace skill listings', async () => {
    const createA = await request(app)
      .post('/api/skills')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        title: 'JavaScript Mastery & DOM',
        category: programmingCatId,
        description: 'Practical JavaScript workshops covering closures, async, and React basics.',
        experienceLevel: 'Advanced',
        teachingMode: 'Online',
        desiredExchangeSkills: ['UI/UX Design'],
      });
    assert.equal(createA.status, 201);
    studentASkillId = createA.body.data.skill._id;

    const createB = await request(app)
      .post('/api/skills')
      .set('Authorization', `Bearer ${studentBToken}`)
      .send({
        title: 'UI/UX Design Systems in Figma',
        category: designCatId,
        description: 'Learn layout grids, typography systems, and interactive Figma components.',
        experienceLevel: 'Expert',
        teachingMode: 'Online',
        desiredExchangeSkills: ['JavaScript'],
      });
    assert.equal(createB.status, 201);
    studentBSkillId = createB.body.data.skill._id;

    // Student A cannot edit Student B's skill
    const unauthEdit = await request(app)
      .put(`/api/skills/${studentBSkillId}`)
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({ title: 'Hacked title' });
    assert.equal(unauthEdit.status, 403);

    // Search by keyword & username
    const searchRes = await request(app).get('/api/skills?search=Figma&category=UI/UX%20Design');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.skills.length, 1);
    assert.equal(searchRes.body.data.skills[0]._id, studentBSkillId);

    const byUserRes = await request(app).get('/api/skills?username=student_a');
    assert.equal(byUserRes.status, 200);
    assert.equal(byUserRes.body.data.skills.length, 1);
  });

  it('4. Matching engine prioritizes genuine mutual two-way exchange (A <-> B)', async () => {
    const matchRes = await request(app)
      .get('/api/matches')
      .set('Authorization', `Bearer ${studentAToken}`);

    assert.equal(matchRes.status, 200);
    const matches = matchRes.body.data.matches;
    assert.ok(matches.length >= 2);

    const topMatch = matches[0];
    assert.equal(topMatch.user._id, studentBId);
    assert.equal(topMatch.isMutualExchange, true);
    assert.ok(topMatch.matchScore >= 80, `Expected mutual match score >= 80, got ${topMatch.matchScore}`);
    assert.equal(topMatch.skillsYouCanLearn[0].skill, 'UI/UX Design');
    assert.equal(topMatch.skillsYouCanTeach[0].skill, 'JavaScript');

    const nonMatch = matches.find((m) => m.user._id === studentCId);
    assert.equal(nonMatch.isMutualExchange, false);
    assert.ok(topMatch.matchScore > nonMatch.matchScore);
  });

  it('5. Handles exchange requests (self/duplicate guards, accept creates conversation)', async () => {
    // Cannot send request to oneself
    const selfReq = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        receiverId: studentAId,
        requestedSkillTitle: 'JavaScript',
        offeredSkillTitle: 'JavaScript',
      });
    assert.equal(selfReq.status, 400);

    // Send valid request A -> B
    const reqRes = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        receiverId: studentBId,
        requestedSkillId: studentBSkillId,
        requestedSkillTitle: 'UI/UX Design',
        offeredSkillId: studentASkillId,
        offeredSkillTitle: 'JavaScript',
        message: 'Let us swap JS and UI/UX Design!',
      });
    assert.equal(reqRes.status, 201);
    exchangeRequestId = reqRes.body.data.request._id;

    // Prevent duplicate pending request
    const dupReq = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        receiverId: studentBId,
        requestedSkillTitle: 'UI/UX Design',
        offeredSkillTitle: 'JavaScript',
      });
    assert.equal(dupReq.status, 409);

    // Sender cannot accept their own sent request
    const wrongAccept = await request(app)
      .put(`/api/requests/${exchangeRequestId}/accept`)
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(wrongAccept.status, 403);

    // Receiver accepts request
    const acceptRes = await request(app)
      .put(`/api/requests/${exchangeRequestId}/accept`)
      .set('Authorization', `Bearer ${studentBToken}`);
    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.body.data.request.status, 'Accepted');
    assert.ok(acceptRes.body.data.conversationId);
    conversationId = acceptRes.body.data.conversationId;
  });

  it('6. Real-time Socket.IO chat authenticates, blocks non-participants, and persists messages', async () => {
    // Unauthenticated socket fails
    const badSocket = ioClient(serverUrl, { autoConnect: true, reconnection: false });
    await new Promise((resolve) => {
      badSocket.on('connect_error', (err) => {
        assert.ok(err.message);
        badSocket.close();
        resolve();
      });
    });

    const socketA = ioClient(serverUrl, { auth: { token: studentAToken }, reconnection: false });
    const socketB = ioClient(serverUrl, { auth: { token: studentBToken }, reconnection: false });
    const socketC = ioClient(serverUrl, { auth: { token: studentCToken }, reconnection: false });

    await Promise.all([
      new Promise((r) => socketA.on('connect', r)),
      new Promise((r) => socketB.on('connect', r)),
      new Promise((r) => socketC.on('connect', r)),
    ]);

    // Student C cannot join A-B conversation
    const joinC = await new Promise((resolve) => {
      socketC.emit('join_conversation', conversationId, resolve);
    });
    assert.equal(joinC.ok, false);

    // Student A and B join conversation
    const joinA = await new Promise((resolve) => socketA.emit('join_conversation', conversationId, resolve));
    const joinB = await new Promise((resolve) => socketB.emit('join_conversation', conversationId, resolve));
    assert.equal(joinA.ok, true);
    assert.equal(joinB.ok, true);

    const receivedPromise = new Promise((resolve) => {
      socketB.once('message:new', (msg) => resolve(msg));
    });

    const sendAck = await new Promise((resolve) => {
      socketA.emit(
        'send_message',
        { conversationId, content: 'Hello Beta! Ready for our first UI/UX session?' },
        resolve
      );
    });
    assert.equal(sendAck.ok, true);

    const receivedMsg = await receivedPromise;
    assert.equal(receivedMsg.content, 'Hello Beta! Ready for our first UI/UX session?');

    // Verify persistence via REST endpoint
    const msgsRes = await request(app)
      .get(`/api/messages/${conversationId}`)
      .set('Authorization', `Bearer ${studentBToken}`);
    assert.equal(msgsRes.status, 200);
    assert.equal(msgsRes.body.data.messages.length, 1);

    socketA.close();
    socketB.close();
    socketC.close();
  });

  it('7. Books sessions, detects conflicts, requires dual confirmation, awards credits once, and accepts reviews', async () => {
    const futureDate = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();

    const bookRes = await request(app)
      .post('/api/sessions')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        exchangeRequestId,
        teacherId: studentBId,
        skillTitle: 'Figma Component Architecture',
        scheduledDate: futureDate,
        durationMinutes: 60,
        mode: 'Online',
      });
    assert.equal(bookRes.status, 201);
    sessionId = bookRes.body.data.session._id;

    // Conflict detection on overlapping time
    const conflictRes = await request(app)
      .post('/api/sessions')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        exchangeRequestId,
        teacherId: studentBId,
        skillTitle: 'Overlapping Session',
        scheduledDate: futureDate,
        durationMinutes: 60,
        mode: 'Online',
      });
    assert.equal(conflictRes.status, 409);

    // Cannot review before completion
    const prematureReview = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({ sessionId, rating: 5, comment: 'Too early to review!' });
    assert.equal(prematureReview.status, 400);

    // First confirmation (Student A confirms) -> not completed yet!
    const confirmA = await request(app)
      .put(`/api/sessions/${sessionId}/complete`)
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(confirmA.status, 200);
    assert.equal(confirmA.body.data.bothConfirmed, false);
    assert.equal(confirmA.body.data.session.status, 'Scheduled');

    // Second confirmation (Student B confirms) -> Completed & teacher earns +2 credits!
    const confirmB = await request(app)
      .put(`/api/sessions/${sessionId}/complete`)
      .set('Authorization', `Bearer ${studentBToken}`);
    assert.equal(confirmB.status, 200);
    assert.equal(confirmB.body.data.bothConfirmed, true);
    assert.equal(confirmB.body.data.session.status, 'Completed');

    // Verify no duplicate completion / duplicate credit reward
    const dupConfirm = await request(app)
      .put(`/api/sessions/${sessionId}/complete`)
      .set('Authorization', `Bearer ${studentBToken}`);
    assert.equal(dupConfirm.status, 400);

    const creditHistory = await request(app)
      .get('/api/credits/history')
      .set('Authorization', `Bearer ${studentBToken}`);
    assert.equal(creditHistory.status, 200);
    assert.equal(creditHistory.body.data.balance, 7); // 5 welcome + 2 taught
    const taughtTxCount = await CreditTransaction.countDocuments({
      user: studentBId,
      relatedSession: sessionId,
      type: 'SESSION_TAUGHT',
    });
    assert.equal(taughtTxCount, 1);

    // Student A submits review for Student B
    const reviewRes = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        sessionId,
        rating: 5,
        comment: 'Fantastic Figma mentor! Clear explanations and actionable feedback.',
      });
    assert.equal(reviewRes.status, 201);
    assert.equal(reviewRes.body.data.partnerRating.ratingAverage, 5);

    // Duplicate review prevented
    const dupReview = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        sessionId,
        rating: 4,
        comment: 'Trying to submit a second review.',
      });
    assert.equal(dupReview.status, 409);
  });

  it('8. Admin aggregation analytics, user status moderation, and reports work accurately', async () => {
    // Student A submits a report
    const reportRes = await request(app)
      .post('/api/reports')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        targetType: 'Skill',
        targetId: studentBSkillId,
        reason: 'Other',
        description: 'Testing moderation report pipeline end-to-end.',
      });
    assert.equal(reportRes.status, 201);
    const reportId = reportRes.body.data.report._id;

    // Admin analytics via MongoDB aggregation pipelines
    const adminDash = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminDash.status, 200);
    assert.equal(adminDash.body.data.cards.totalUsers, 3);
    assert.equal(adminDash.body.data.cards.completedSessions, 1);
    assert.equal(adminDash.body.data.cards.completionRate, 100);
    assert.ok(adminDash.body.data.charts.topCategories.length >= 2);

    // Admin resolves report
    const resolveRes = await request(app)
      .put(`/api/admin/reports/${reportId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Resolved', adminNotes: 'Reviewed and closed.' });
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.body.data.report.status, 'Resolved');

    // Admin suspends Student C and blocks their login
    const suspendRes = await request(app)
      .put(`/api/admin/users/${studentCId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'suspended' });
    assert.equal(suspendRes.status, 200);

    const suspendedLogin = await request(app).post('/api/auth/login').send({
      email: 'studentc@test.dev',
      password: 'Password123!',
    });
    assert.equal(suspendedLogin.status, 403);
  });
});
