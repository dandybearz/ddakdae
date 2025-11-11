// 필요한 모듈들을 불러옵니다.
const express = require('express');
const path = require('path');
const sql = require('mssql');
const session = require('express-session');
const http = require('http');
const { Server } = require("socket.io");
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const port = process.env.PORT || 3000;

require('dotenv').config();

const dbConfig = {
        server: process.env.DB_SERVER, // .env 파일의 DB_SERVER 값을 사용
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
        options: {
                encrypt: true,
                trustServerCertificate: true
        }
};

sql.connect(dbConfig).then(pool => {
        console.log('✅ MSSQL 데이터베이스에 성공적으로 연결되었습니다.');
}).catch(err => {
        console.error('❌ 데이터베이스 연결 실패:', err);
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const sessionMiddleware = session({
        secret: 'ddackdae-super-secret-key!@#$',
        resave: false,
        saveUninitialized: true,
        cookie: { secure: false }
});

app.use(sessionMiddleware);
io.engine.use(sessionMiddleware);

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => { res.sendFile(path.join(__dirname, 'public', 'loginpage.html')); });
app.get('/join', (req, res) => { res.sendFile(path.join(__dirname, 'public', 'join.html')); });
app.get('/main', (req, res) => { res.sendFile(path.join(__dirname, 'public', 'mainpage.html')); });
app.get('/matchingpage.html', (req, res) => { res.sendFile(path.join(__dirname, 'public', 'matchingpage.html')); });
app.get('/rankpage.html', (req, res) => { res.sendFile(path.join(__dirname, 'public', 'rankpage.html')); });
app.get('/dice.html', (req, res) => { res.sendFile(path.join(__dirname, 'public', 'dice.html')); });
app.get('/Rock_Paper_Scissors.html', (req, res) => { res.sendFile(path.join(__dirname, 'public', 'Rock_Paper_Scissors.html')); });

// ================================================== 로그인 API =======================================================================
app.post('/login-process', async (req, res) => {
        const { userid, userpassword } = req.body;
        console.log('프론트엔드에서 받은 데이터:', userid);
        try {
                const result = await sql.query`SELECT MI_id, MI_name FROM DDD_MEMBER_INFO WHERE MI_id = ${userid} AND MI_pw = ${userpassword}`;
                if (result.recordset.length > 0) {
                        req.session.user = result.recordset[0];
                        req.session.save(() => {
                                console.log('로그인 성공 및 세션 저장:', req.session.user);
                                res.json({ success: true, user: result.recordset[0] });
                        });
                } else {
                        console.log('로그인 실패: 일치하는 사용자가 없습니다.');
                        res.json({ success: false, message: '아이디 또는 비밀번호가 일치하지 않습니다.' });
                }
        } catch (err) {
                console.error('로그인 처리 중 DB 오류:', err);
                res.status(500).json({ success: false, message: '서버 오류가 발생했습니다.' });
        }
});

app.get('/logout', (req, res) => {
        req.session.destroy(err => {
                if (err) {
                        return res.json({ success: false, message: '로그아웃 실패' });
                }
                res.json({ success: true });
        });
});

app.get('/get-user-data', async (req, res) => {
        if (req.session.user) {
                try {
                        const userId = req.session.user.MI_id;
                        const result = await sql.query`
                SELECT m.MI_name, s.SI_winCount, s.SI_loseCount, s.SI_whiteKnightSummon, s.SI_blackKnightSummon, i.II_wkSummonTicket, i.II_bkSummonTicket, i.II_calledReward
                FROM DDD_MEMBER_INFO AS m
                JOIN DDD_SCORE_INFO AS s ON m.MI_id = s.SI_MI_id
                JOIN DDD_INVEN_INFO AS i ON m.MI_id = i.II_MI_id
                WHERE m.MI_id = ${userId}
        `;
                        if (result.recordset.length > 0) {
                                res.json({ success: true, data: result.recordset[0] });
                        } else {
                                res.json({ success: false, message: '사용자 데이터를 찾을 수 없습니다.' });
                        }
                } catch (err) {
                        console.error('사용자 데이터 조회 중 DB 오류:', err);
                        res.status(500).json({ success: false, message: '데이터 조회 중 서버 오류 발생' });
                }
        } else {
                res.json({ success: false, message: '로그인이 필요합니다.' });
        }
});

app.post('/join-process', async (req, res) => {
        const { userId, userPw, userName, userBirthday, userEmail } = req.body;
        console.log('회원가입 요청 데이터:', userId);

        let formattedBirthday = userBirthday;
        if (formattedBirthday && formattedBirthday.length === 8 && /^\d+$/.test(formattedBirthday)) {
                const year = formattedBirthday.substring(0, 4);
                const month = formattedBirthday.substring(4, 6);
                const day = formattedBirthday.substring(6, 8);
                formattedBirthday = `${year}-${month}-${day}`;
        } else {
                return res.json({ success: false, message: '올바른 생년월일 형식(YYYYMMDD 8자리 숫자)을 입력해주세요.' });
        }

        const transaction = new sql.Transaction();
        try {
                await transaction.begin();

                await new sql.Request(transaction)
                        .input('MI_id', sql.VarChar(20), userId)
                        .input('MI_pw', sql.VarChar(20), userPw)
                        .input('MI_name', sql.NVarChar(50), userName)
                        .input('MI_birthday', sql.Date, formattedBirthday)
                        .input('MI_email', sql.VarChar(35), userEmail)
                        .query('INSERT INTO DDD_MEMBER_INFO (MI_id, MI_pw, MI_name, MI_birthday, MI_email) VALUES (@MI_id, @MI_pw, @MI_name, @MI_birthday, @MI_email)');

                await new sql.Request(transaction)
                        .input('SI_MI_id', sql.VarChar(20), userId)
                        .query('INSERT INTO DDD_SCORE_INFO (SI_MI_id) VALUES (@SI_MI_id)');

                await new sql.Request(transaction)
                        .input('II_MI_id', sql.VarChar(20), userId)
                        .query('INSERT INTO DDD_INVEN_INFO (II_MI_id) VALUES (@II_MI_id)');

                const clusters = [
                        { centerX: 0, centerY: 0, radius: 150 },
                        { centerX: 250, centerY: 100, radius: 150 },
                        { centerX: -100, centerY: 300, radius: 150 }
                ];

                const randomClusterIndex = Math.floor(Math.random() * clusters.length);
                const selectedCluster = clusters[randomClusterIndex];

                const randomAngle = Math.random() * 2 * Math.PI;
                const randomRadius = Math.random() * selectedCluster.radius;
                const randomX = selectedCluster.centerX + randomRadius * Math.cos(randomAngle);
                const randomY = selectedCluster.centerY + randomRadius * Math.sin(randomAngle);

                await new sql.Request(transaction)
                        .input('LI_MI_id', sql.VarChar(20), userId)
                        .input('LI_x_coord', sql.Float, randomX)
                        .input('LI_y_coord', sql.Float, randomY)
                        .query('INSERT INTO DDD_LOCATION_INFO (LI_MI_id, LI_x_coord, LI_y_coord, LI_last_updated) VALUES (@LI_MI_id, @LI_x_coord, @LI_y_coord, GETDATE())');

                await transaction.commit();

                console.log(`회원가입 성공: ${userId}`);
                res.json({ success: true });

        } catch (err) {
                await transaction.rollback();
                console.error('회원가입 처리 중 DB 오류:', err);

                if (err.number === 2627) {
                        res.json({ success: false, message: '이미 사용 중인 아이디입니다.' });
                } else {
                        res.json({ success: false, message: '회원가입 중 서버 오류가 발생했습니다.' });
                }
        }
});

// =============================================== 실시간 통신 (Socket.IO) ===============================================================

const waitingQueue = [];
const activeGames = {};

io.on('connection', (socket) => {
        const session = socket.request.session;

        if (session && session.user) {
                const userId = session.user.MI_id;
                console.log(`[Socket.IO] ✅ 사용자 연결 성공: ${userId}. Session ID: ${session.id}`);

                socket.on('findGame', () => {
                        console.log(`[Socket.IO] ${userId}가 매칭 시작.`);
                        if (!waitingQueue.some(p => p.userId === userId)) {
                                waitingQueue.push({ userId: userId, socketId: socket.id });
                        }
                        tryMatchMaking();
                });

                socket.on('cancelFindGame', () => {
                        const index = waitingQueue.findIndex(p => p.userId === userId);
                        if (index > -1) {
                                waitingQueue.splice(index, 1);
                                console.log(`[Socket.IO] ${userId}가 매칭 취소.`);
                        }
                });

                socket.on('playerMove', ({ gameId, move }) => {
                        const game = activeGames[gameId];
                        if (!game) {
                                console.error(`[오류] 유효하지 않은 gameId: ${gameId}`);
                                return;
                        }
                        const playerKey = game.player1.id === userId ? 'player1' : 'player2';

                        if (game.gameType === 'dice') {
                                move = Math.floor(Math.random() * 6) + 1;
                                socket.emit('yourRollResult', { yourMove: move });
                        }
                        if (game[playerKey]) {
                                game[playerKey].move = move;
                                game[playerKey].socketId = socket.id;
                                console.log(`[게임] ${userId}가 선택/굴림: ${move} (게임 ID: ${gameId})`);
                        }

                        if (game.player1.move && game.player2.move) {
                                determineWinner(gameId);
                        }
                });

                // 🔥 핵심 수정: 기사 아이템 사용 로직
                socket.on('useKnight', async ({ gameId, itemType }) => {
                        console.log(`\n========== 아이템 사용 시작 ==========`);
                        console.log(`[DEBUG] gameId: ${gameId}, itemType: ${itemType}, userId: ${userId}`);

                        const game = activeGames[gameId];
                        if (!game) {
                                console.log(`[ERROR] 게임을 찾을 수 없음: ${gameId}`);
                                return;
                        }

                        console.log(`[DEBUG] 게임 정보:`, {
                                player1: game.player1.id,
                                player2: game.player2.id,
                                winner: game.winner,
                                loser: game.loser
                        });

                        const user = game.player1.id === userId ? game.player1 : game.player2;
                        const opponent = game.player1.id === userId ? game.player2 : game.player1;

                        console.log(`[DEBUG] user: ${user.id}, opponent: ${opponent.id}`);

                        const pool = await sql.connect(dbConfig);
                        const transaction = new sql.Transaction(pool);
                        try {
                                await transaction.begin();
                                console.log(`[DEBUG] 트랜잭션 시작`);

                                let result;

                                // 백기사: 이미 기록된 승패를 취소 (승자 -1, 패자 -1)
                                if (itemType === 'white' && game.loser === userId) {
                                        console.log(`[백기사] 조건 충족 - 패자가 백기사 사용`);

                                        // 소환권 차감
                                        result = await new sql.Request(transaction).query`UPDATE DDD_INVEN_INFO SET II_wkSummonTicket = II_wkSummonTicket - 1 WHERE II_MI_id = ${user.id} AND II_wkSummonTicket > 0`;
                                        console.log(`[백기사] 소환권 차감 결과: ${result.rowsAffected[0]}개 행 영향`);

                                        if (result.rowsAffected[0] === 0) {
                                                throw new Error('백기사 소환권이 부족합니다.');
                                        }

                                        game.winner = null; // 승패 무효화
                                        game.loser = null; // 승패 무효화
                                        console.log(`[백기사] 게임 상태 무승부(null)로 변경`);

                                        // 백기사 소환 통계 업데이트
                                        await new sql.Request(transaction).query`UPDATE DDD_SCORE_INFO SET SI_whiteKnightSummon = SI_whiteKnightSummon + 1 WHERE SI_MI_id = ${user.id}`;
                                        await new sql.Request(transaction).query`UPDATE DDD_INVEN_INFO SET II_calledReward = II_calledReward + 100 WHERE II_MI_id = ${opponent.id}`;
                                        await new sql.Request(transaction).query`UPDATE DDD_SCORE_INFO SET SI_whiteKnightCalled = SI_whiteKnightCalled + 1 WHERE SI_MI_id = ${opponent.id}`;
                                        console.log(`[백기사] 통계 업데이트 완료`);

                                        await transaction.commit();
                                        console.log(`[백기사] 트랜잭션 커밋 완료`);

                                        console.log(`[백기사] ${user.id}가 백기사 사용 - 승패 기록 취소됨`);

                                        // 양쪽에게 결과 알림
                                        io.to(user.socketId).emit('knightUsedResult', {
                                                result: 'draw',
                                                message: '백기사 소환 성공! 패배가 무승부로 변경되었습니다.',
                                                yourMove: user.move,
                                                opponentMove: opponent.move
                                        });
                                        console.log(`[백기사] user에게 knightUsedResult 전송`);

                                        io.to(opponent.socketId).emit('knightUsedResult', {
                                                result: 'draw',
                                                message: '상대방이 백기사를 소환하여 무승부가 되었습니다.',
                                                yourMove: opponent.move,
                                                opponentMove: user.move
                                        });
                                        console.log(`[백기사] opponent에게 knightUsedResult 전송`);

                                        // 게임 종료
                                        delete activeGames[gameId];
                                        console.log(`[백기사] 게임 종료, activeGames에서 삭제`);

                                        // 흑기사: 무승부를 재대결로
                                } else if (itemType === 'black' && !game.winner) {
                                        console.log(`[흑기사] 조건 충족 - 무승부 상태에서 흑기사 사용`);

                                        result = await new sql.Request(transaction).query`UPDATE DDD_INVEN_INFO SET II_bkSummonTicket = II_bkSummonTicket - 1 WHERE II_MI_id = ${user.id} AND II_bkSummonTicket > 0`;
                                        console.log(`[흑기사] 소환권 차감 결과: ${result.rowsAffected[0]}개 행 영향`);

                                        if (result.rowsAffected[0] === 0) {
                                                throw new Error('흑기사 소환권이 부족합니다.');
                                        }

                                        await new sql.Request(transaction).query`UPDATE DDD_SCORE_INFO SET SI_blackKnightSummon = SI_blackKnightSummon + 1 WHERE SI_MI_id = ${user.id}`;
                                        await new sql.Request(transaction).query`UPDATE DDD_SCORE_INFO SET SI_blackKnightCalled = SI_blackKnightCalled + 1 WHERE SI_MI_id = ${opponent.id}`;
                                        await transaction.commit();
                                        console.log(`[흑기사] 통계 업데이트 및 커밋 완료`);

                                        console.log(`[흑기사] ${user.id}가 흑기사 사용 - 재대결 시작`);

                                        // 게임 상태 리셋
                                        game.player1.move = null;
                                        game.player2.move = null;
                                        game.winner = null;
                                        game.loser = null;
                                        console.log(`[흑기사] 게임 상태 리셋 완료`);

                                        // 양쪽에게 재대결 알림
                                        io.to(user.socketId).emit('blackKnightRematch', { message: '흑기사 소환 성공! 재대결을 시작합니다.' });
                                        io.to(opponent.socketId).emit('blackKnightRematch', { message: '상대방이 흑기사를 소환하여 재대결이 시작됩니다.' });
                                        console.log(`[흑기사] 양쪽에게 blackKnightRematch 이벤트 전송`);
                                } else {
                                        console.log(`[ERROR] 조건 불일치 - itemType: ${itemType}, game.winner: ${game.winner}, game.loser: ${game.loser}, userId: ${userId}`);
                                        throw new Error('아이템을 사용할 수 없는 상황입니다.');
                                }

                        } catch (err) {
                                await transaction.rollback();
                                console.error(`[ERROR] 아이템 처리 오류:`, err);
                                console.error(`[ERROR] 스택:`, err.stack);
                                socket.emit('itemUseFailed', { message: err.message });
                        }
                        console.log(`========== 아이템 사용 종료 ==========\n`);
                });

                // 🔥 수정: acceptResult - 양쪽 모두 준비될 때까지 대기
                socket.on('acceptResult', ({ gameId }) => {
                        console.log(`\n[acceptResult] 호출됨 - userId: ${userId}, gameId: ${gameId}`);
                        const game = activeGames[gameId];
                        if (!game) {
                                console.log(`[acceptResult] 게임을 찾을 수 없음`);
                                return;
                        }

                        console.log(`[acceptResult] 게임 정보:`, {
                                player1: game.player1.id,
                                player2: game.player2.id,
                                winner: game.winner,
                                loser: game.loser,
                                waitingForItemDecision: game.waitingForItemDecision,
                                acceptCount: game.acceptCount
                        });

                        // 🔥 아이템 결정 대기 중이라면 카운트 증가
                        if (game.waitingForItemDecision) {
                                game.acceptCount++;
                                console.log(`[acceptResult] acceptCount 증가: ${game.acceptCount}/2`);

                                // 양쪽 모두 acceptResult를 보냈을 때만 실행
                                if (game.acceptCount >= 2) {
                                        console.log(`[acceptResult] 양쪽 모두 준비 완료 - DB 업데이트 실행`);
                                        game.waitingForItemDecision = false;
                                        updateDbWithFinalResult(gameId);
                                } else {
                                        console.log(`[acceptResult] 상대방 대기 중...`);
                                }
                        } else {
                                // 아이템 대기 상태가 아니면 바로 실행
                                console.log(`[acceptResult] 일반 처리 - DB 업데이트 실행`);
                                updateDbWithFinalResult(gameId);
                        }
                });

                socket.on('disconnect', () => {
                        console.log(`[Socket.IO] 사용자 연결 끊김: ${userId}`);
                        const index = waitingQueue.findIndex(p => p.userId === userId);
                        if (index > -1) {
                                waitingQueue.splice(index, 1);
                        }
                });

        } else {
                console.error(`[Socket.IO] 세션 정보 없이 연결 시도됨. Socket ID: ${socket.id}. 연결을 종료합니다.`);
                socket.disconnect();
        }
});

async function tryMatchMaking() {
        while (waitingQueue.length >= 2) {
                let matchFound = false;

                for (let i = 0; i < waitingQueue.length; i++) {
                        const player1 = waitingQueue[i];
                        //매칭 거리 
                        const matchingRadius = 1000;

                        const otherPlayers = waitingQueue.filter(p => p.userId !== player1.userId);
                        if (otherPlayers.length === 0) continue;
                        const otherPlayerIds = otherPlayers.map(p => p.userId).join(',');

                        try {
                                const result = await sql.query`
          SELECT TOP 1 OtherUser.LI_MI_id as opponentId
          FROM DDD_LOCATION_INFO AS MyLocation
          JOIN DDD_LOCATION_INFO AS OtherUser ON MyLocation.LI_MI_id != OtherUser.LI_MI_id
          WHERE MyLocation.LI_MI_id = ${player1.userId}
            AND SQRT(POWER(MyLocation.LI_x_coord - OtherUser.LI_x_coord, 2) + POWER(MyLocation.LI_y_coord - OtherUser.LI_y_coord, 2)) <= ${matchingRadius}
            AND OtherUser.LI_MI_id IN (SELECT value FROM STRING_SPLIT(${otherPlayerIds}, ','))
          ORDER BY NEWID();
        `;
                                if (result.recordset.length > 0) {
                                        const opponentId = result.recordset[0].opponentId;
                                        const player2Index = waitingQueue.findIndex(p => p.userId === opponentId);
                                        if (player2Index === -1) continue;
                                        const player2 = waitingQueue[player2Index];

                                        if (i > player2Index) {
                                                waitingQueue.splice(i, 1);
                                                waitingQueue.splice(player2Index, 1);
                                        } else {
                                                waitingQueue.splice(player2Index, 1);
                                                waitingQueue.splice(i, 1);
                                        }
                                        //const games = ['dice', 'Rock_Paper_Scissors'];
                                        //const randomGame = games[Math.floor(Math.random() * games.length)];
                                        const randomGame = 'Rock_Paper_Scissors';
                                        const gameId = crypto.randomBytes(16).toString('hex');

                                        activeGames[gameId] = {
                                                player1: { id: player1.userId, socketId: player1.socketId, move: null },
                                                player2: { id: player2.userId, socketId: player2.socketId, move: null },
                                                gameType: randomGame,
                                                winner: null,
                                                loser: null,
                                                waitingForItemDecision: false,
                                                acceptCount: 0
                                        };

                                        console.log(`[Socket.IO] 최종 매칭 성공! ${player1.userId} vs ${player2.userId} -> 게임: ${randomGame}`);

                                        io.to(player1.socketId).emit('matchSuccess', { gameId, gameType: randomGame, opponentId: player2.userId });
                                        io.to(player2.socketId).emit('matchSuccess', { gameId, gameType: randomGame, opponentId: player1.userId });

                                        matchFound = true;
                                        break;
                                }
                        } catch (err) {
                                console.error('[매칭] DB 쿼리 중 오류 발생:', err);
                        }
                }

                if (!matchFound) {
                        break;
                }
        }
}

async function determineWinner(gameId) {
        console.log(`\n========== determineWinner 시작 ==========`);
        const game = activeGames[gameId];
        if (!game || !game.player1.move || !game.player2.move) return;

        const p1 = game.player1;
        const p2 = game.player2;
        let p1Result, p2Result;

        if (game.gameType === 'Rock_Paper_Scissors') {
                if (p1.move === p2.move) { p1Result = p2Result = 'draw'; }
                else if (
                        (p1.move === 'scissors' && p2.move === 'paper') ||
                        (p1.move === 'rock' && p2.move === 'scissors') ||
                        (p1.move === 'paper' && p2.move === 'rock')
                ) { p1Result = 'win'; p2Result = 'lose'; }
                else { p1Result = 'lose'; p2Result = 'win'; }
        }
        else if (game.gameType === 'dice') {
                if (p1.move > p2.move) { p1Result = 'win'; p2Result = 'lose'; }
                else if (p1.move < p2.move) { p1Result = 'lose'; p2Result = 'win'; }
                else { p1Result = p2Result = 'draw'; }
        }

        if (p1Result === 'win') { game.winner = p1.id; game.loser = p2.id; }
        else if (p2Result === 'win') { game.winner = p2.id; game.loser = p1.id; }

        console.log(`[determineWinner] 승패 판정: p1(${p1.id})=${p1Result}, p2(${p2.id})=${p2Result}`);

        try {
                const p1Inv = await sql.query`SELECT II_wkSummonTicket, II_bkSummonTicket FROM DDD_INVEN_INFO WHERE II_MI_id = ${p1.id}`;
                const p2Inv = await sql.query`SELECT II_wkSummonTicket, II_bkSummonTicket FROM DDD_INVEN_INFO WHERE II_MI_id = ${p2.id}`;

                // 🔥 핵심: 아이템 사용 대기 타이머 추가
                game.waitingForItemDecision = true;
                game.acceptCount = 0; // 몇 명이 acceptResult를 보냈는지 카운트

                io.to(p1.socketId).emit('provisionalResult', {
                        result: p1Result,
                        yourMove: p1.move,
                        opponentMove: p2.move,
                        canUseWhiteKnight: p1Inv.recordset[0].II_wkSummonTicket > 0,
                        canUseBlackKnight: p1Inv.recordset[0].II_bkSummonTicket > 0
                });
                io.to(p2.socketId).emit('provisionalResult', {
                        result: p2Result,
                        yourMove: p2.move,
                        opponentMove: p1.move,
                        canUseWhiteKnight: p2Inv.recordset[0].II_wkSummonTicket > 0,
                        canUseBlackKnight: p2Inv.recordset[0].II_bkSummonTicket > 0
                });

                console.log(`[determineWinner] provisionalResult 전송 완료, 아이템 선택 대기`);
        } catch (err) {
                console.error('소환권 조회 오류:', err);
        }
}

async function updateDbWithFinalResult(gameId) {
        console.log(`\n========== updateDbWithFinalResult 시작 ==========`);
        console.log(`[updateDB] gameId: ${gameId}`);

        const game = activeGames[gameId];
        if (!game) {
                console.log(`[updateDB] 게임을 찾을 수 없음`);
                return;
        }

        const winnerId = game.winner;
        const loserId = game.loser;

        console.log(`[updateDB] winnerId: ${winnerId}, loserId: ${loserId}`);

        if (winnerId && loserId) {
                try {
                        console.log(`[updateDB] DB 업데이트 시작...`);

                        const winResult = await sql.query`UPDATE DDD_SCORE_INFO SET SI_winCount = SI_winCount + 1 WHERE SI_MI_id = ${winnerId}`;
                        console.log(`[updateDB] 승자(${winnerId}) 승리 +1: ${winResult.rowsAffected[0]}개 행 영향`);

                        const loseResult = await sql.query`UPDATE DDD_SCORE_INFO SET SI_loseCount = SI_loseCount + 1 WHERE SI_MI_id = ${loserId}`;
                        console.log(`[updateDB] 패자(${loserId}) 패배 +1: ${loseResult.rowsAffected[0]}개 행 영향`);

                        console.log(`[updateDB] ✅ 전적 업데이트 완료: ${winnerId} 승, ${loserId} 패`);
                } catch (err) {
                        console.error('[updateDB] ❌ DB 업데이트 오류:', err);
                }
        } else {
                console.log(`[updateDB] 무승부 또는 승자/패자 없음 - DB 업데이트 스킵`);
        }

        const winner = game.player1.id === winnerId ? game.player1 : game.player2;
        const loser = game.player1.id === loserId ? game.player1 : game.player2;

        if (winner && loser) {
                console.log(`[updateDB] 승패 있음 - finalResult 전송`);
                io.to(winner.socketId).emit('finalResult', {
                        result: 'win',
                        message: '승리했습니다!',
                        yourMove: winner.move,
                        opponentMove: loser.move
                });
                io.to(loser.socketId).emit('finalResult', {
                        result: 'lose',
                        message: '패배했습니다.',
                        yourMove: loser.move,
                        opponentMove: winner.move
                });
        } else {
                console.log(`[updateDB] 무승부 - finalResult 전송`);
                io.to(game.player1.socketId).emit('finalResult', {
                        result: 'draw',
                        message: '비겼습니다.',
                        yourMove: game.player1.move,
                        opponentMove: game.player2.move
                });
                io.to(game.player2.socketId).emit('finalResult', {
                        result: 'draw',
                        message: '비겼습니다.',
                        yourMove: game.player2.move,
                        opponentMove: game.player1.move
                });
        }

        delete activeGames[gameId];
        console.log(`[updateDB] 게임 종료, activeGames에서 삭제`);
        console.log(`========== updateDbWithFinalResult 종료 ==========\n`);
}

app.get('/get-main-ranking', async (req, res) => {
        try {
                const result = await sql.query`
          SELECT TOP 10
            m.MI_id,
            s.SI_winCount,
            s.SI_loseCount
          FROM
            DDD_SCORE_INFO AS s
          JOIN
            DDD_MEMBER_INFO AS m ON s.SI_MI_id = m.MI_id
          ORDER BY
            s.SI_winCount DESC, s.SI_loseCount ASC;
        `;
                res.json({ success: true, data: result.recordset });
        } catch (err) {
                console.error('메인 랭킹 조회 중 DB 오류:', err);
                res.status(500).json({ success: false, message: '랭킹 조회 중 서버 오류 발생' });
        }
});

app.get('/get-knight-ranking', async (req, res) => {
        try {
                const whiteKnightResult = await sql.query`
          SELECT TOP 5 m.MI_id, s.SI_whiteKnightSummon
          FROM DDD_SCORE_INFO AS s
          JOIN DDD_MEMBER_INFO AS m ON s.SI_MI_id = m.MI_id
          ORDER BY s.SI_whiteKnightSummon DESC;
        `;
                const blackKnightResult = await sql.query`
          SELECT TOP 5 m.MI_id, s.SI_blackKnightSummon
          FROM DDD_SCORE_INFO AS s
          JOIN DDD_MEMBER_INFO AS m ON s.SI_MI_id = m.MI_id
          ORDER BY s.SI_blackKnightSummon DESC;
        `;
                res.json({
                        success: true, data: {
                                whiteKnights: whiteKnightResult.recordset,
                                blackKnights: blackKnightResult.recordset
                        }
                });
        } catch (err) {
                console.error('기사 랭킹 조회 중 DB 오류:', err);
                res.status(500).json({ success: false, message: '랭킹 조회 중 서버 오류 발생' });
        }
});

server.listen(port, () => {
    console.log(`🚀 Server is running on port ${port}`);
});