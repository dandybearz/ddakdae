document.addEventListener('DOMContentLoaded', () => {
    const socket = io();

    const urlParams = new URLSearchParams(window.location.search);
    const gameId = urlParams.get('gameId');
    const opponentId = urlParams.get('opponentId');

    const statusText = document.getElementById('game-status-text');
    const rollButton = document.getElementById('roll-button');
    const playerDiceContainer = document.getElementById('player-dice');
    const opponentDiceContainer = document.getElementById('opponent-dice');
    const choiceBox = document.getElementById('choice-box');
    const resultGifs = {
        win: document.getElementById('win_gif'),
        lose: document.getElementById('lose_gif'),
        draw: document.getElementById('draw_gif')
    };

    const knightOptionsBox = document.getElementById('knight-options-box');
    const knightMessage = document.getElementById('knight-message');
    const whiteKnightBtn = document.getElementById('white-knight-btn');
    const blackKnightBtn = document.getElementById('black-knight-btn');
    const continueBtn = document.getElementById('continue-btn');

    statusText.textContent = `${opponentId}님과의 대결! 주사위를 굴려주세요.`;

    rollButton.addEventListener('click', () => {
        rollButton.disabled = true;
        rollButton.style.cursor = 'not-allowed';
        statusText.textContent = '상대방의 주사위를 기다리고 있습니다...';
        socket.emit('playerMove', { gameId, move: 'roll' });
    });

    socket.on('yourRollResult', ({ yourMove }) => {
        console.log(`[디버깅] 내 주사위 결과 받음: ${yourMove}`);
        showDice(playerDiceContainer, yourMove);
    });

    // 🔥 핵심 수정: provisionalResult에서 아이템 선택 대기
    socket.on('provisionalResult', ({ result, opponentMove, canUseWhiteKnight, canUseBlackKnight }) => {
        console.log('[클라이언트] provisionalResult 받음:', result);
        showDice(opponentDiceContainer, opponentMove);
        showResultGif(result);

        setTimeout(() => {
            // 아이템 사용 가능한 경우
            if ((result === 'lose' && canUseWhiteKnight) || (result === 'draw' && canUseBlackKnight)) {
                knightMessage.textContent = result === 'lose' ? '패배했습니다. 백기사를 소환하시겠습니까?' : '비겼습니다. 흑기사를 소환하시겠습니까?';
                whiteKnightBtn.style.display = result === 'lose' ? 'inline-block' : 'none';
                blackKnightBtn.style.display = result === 'draw' ? 'inline-block' : 'none';
                knightOptionsBox.style.display = 'block';
                if (choiceBox) choiceBox.style.display = 'none';

                console.log('[클라이언트] 아이템 선택 대기 중...');
                // 🔥 여기서 acceptResult를 보내지 않음!
            } else {
                // 아이템 사용 불가능한 경우에만 acceptResult 전송
                console.log('[클라이언트] 아이템 사용 불가 - acceptResult 전송');
                socket.emit('acceptResult', { gameId });
            }
        }, 1500);
    });

    // 백기사/흑기사 사용 결과
    socket.on('knightUsedResult', ({ result, message, yourMove, opponentMove }) => {
        console.log('[클라이언트] knightUsedResult 받음:', message);
        showDice(playerDiceContainer, yourMove);
        showDice(opponentDiceContainer, opponentMove);
        statusText.textContent = message;

        setTimeout(() => {
            showResultGif(result);
            setTimeout(() => {
                window.location.href = '/main';
            }, 3000);
        }, 1500);
    });

    socket.on('finalResult', ({ result, message, yourMove, opponentMove }) => {
        console.log('[클라이언트] finalResult 받음:', message);
        showDice(playerDiceContainer, yourMove);
        showDice(opponentDiceContainer, opponentMove);
        if (message) {
            statusText.textContent = message;
        }
        setTimeout(() => {
            showResultGif(result);
            setTimeout(() => {
                window.location.href = '/main';
            }, 3000);
        }, 1500);
    });

    socket.on('itemUseFailed', ({ message }) => {
        alert(message);
        knightOptionsBox.style.display = 'block';
    });

    socket.on('blackKnightRematch', ({ message }) => {
        alert(message);
        resetGameForRematch();
    });

    // 🔥 백기사 버튼 클릭
    whiteKnightBtn.addEventListener('click', () => {
        console.log('[클라이언트] 백기사 사용 버튼 클릭');
        socket.emit('useKnight', { gameId, itemType: 'white' });
        knightOptionsBox.style.display = 'none';
    });

    // 🔥 흑기사 버튼 클릭
    blackKnightBtn.addEventListener('click', () => {
        console.log('[클라이언트] 흑기사 사용 버튼 클릭');
        socket.emit('useKnight', { gameId, itemType: 'black' });
        knightOptionsBox.style.display = 'none';
    });

    // 🔥 결과 받아들이기 버튼 클릭 - 여기서만 acceptResult 전송
    continueBtn.addEventListener('click', () => {
        console.log('[클라이언트] 결과 받아들이기 클릭 - acceptResult 전송');
        socket.emit('acceptResult', { gameId });
        knightOptionsBox.style.display = 'none';
    });

    function showDice(container, value) {
        if (!container) return;
        container.querySelectorAll('img').forEach(img => img.classList.add('hidden'));
        const diceImageToShow = container.querySelector(`img[data-value="${value}"]`);
        if (diceImageToShow) {
            diceImageToShow.classList.remove('hidden');
        }
    }

    function showResultGif(result) {
        Object.values(resultGifs).forEach(gif => gif.classList.add('hidden'));
        if (resultGifs[result]) {
            resultGifs[result].classList.remove('hidden');
        }
    }

    function resetGameForRematch() {
        statusText.textContent = `${opponentId}님과의 재대결! 주사위를 굴려주세요.`;
        playerDiceContainer.querySelectorAll('img').forEach(img => img.classList.add('hidden'));
        opponentDiceContainer.querySelectorAll('img').forEach(img => img.classList.add('hidden'));
        Object.values(resultGifs).forEach(gif => gif.classList.add('hidden'));
        knightOptionsBox.style.display = 'none';
        rollButton.disabled = false;
        rollButton.style.cursor = 'pointer';
        if (choiceBox) choiceBox.style.display = 'block';
    }

    // 모달/경고창을 띄우는 함수
    function showRematchAlert(message) {
        // 🔥 여기에 alert 대신 사용자 정의 모달 UI를 띄우는 코드를 작성해야 합니다.
        console.log(`[알림] ${message}`);
        // 사용자에게 충분히 메시지를 보여줄 시간을 준 후, 자동으로 UI를 초기화합니다.
        return new Promise(resolve => {
            statusText.textContent = message; // statusText에 메시지를 표시
            setTimeout(resolve, 3000); // 3초 후 다음 단계로 진행 (클릭 대기 없이)
        });
    }

});