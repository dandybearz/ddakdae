document.addEventListener('DOMContentLoaded', () => {
    const socket = io();

    const urlParams = new URLSearchParams(window.location.search);
    const gameId = urlParams.get('gameId');
    const opponentId = urlParams.get('opponentId');

    const statusText = document.getElementById('game-status-text');
    const choiceButtons = document.querySelectorAll('.choice');
    const playerHandContainer = document.getElementById('player-hand');
    const opponentHandContainer = document.getElementById('opponent-hand');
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

    statusText.textContent = `${opponentId}님과의 대결! 무엇을 낼 건가요?`;

    choiceButtons.forEach(button => {
        button.addEventListener('click', () => {
            const move = button.dataset.move;
            showHand(playerHandContainer, move);
            statusText.textContent = '상대방의 선택을 기다리고 있습니다...';
            choiceBox.style.display = 'none';
            socket.emit('playerMove', { gameId, move });
        });
    });

    // 🔥 핵심 수정: provisionalResult에서 아이템 선택 대기
    socket.on('provisionalResult', ({ result, opponentMove, canUseWhiteKnight, canUseBlackKnight }) => {
        console.log('[클라이언트] provisionalResult 받음:', result);
        showHand(opponentHandContainer, opponentMove);
        showResultGif(result);

        setTimeout(() => {
            // 아이템 사용 가능한 경우
            if ((result === 'lose' && canUseWhiteKnight) || (result === 'draw' && canUseBlackKnight)) {
                knightMessage.textContent = result === 'lose' ? '패배했습니다. 백기사를 소환하시겠습니까?' : '비겼습니다. 흑기사를 소환하시겠습니까?';
                whiteKnightBtn.style.display = result === 'lose' ? 'inline-block' : 'none';
                blackKnightBtn.style.display = result === 'draw' ? 'inline-block' : 'none';
                knightOptionsBox.style.display = 'block';
                
                console.log('[클라이언트] 아이템 선택 대기 중...');
                // 🔥 여기서 acceptResult를 보내지 않음!
            } else {
                // 아이템 사용 불가능한 경우에만 acceptResult 전송
                console.log('[클라이언트] 아이템 사용 불가 - acceptResult 전송');
                socket.emit('acceptResult', { gameId });
            }
        }, 1500);
    });

    socket.on('knightUsedResult', ({ result, message, yourMove, opponentMove }) => {
        console.log('[클라이언트] knightUsedResult 받음:', message);
        showHand(playerHandContainer, yourMove);
        showHand(opponentHandContainer, opponentMove);
        statusText.textContent = message;
        
        setTimeout(() => {
            showFinalResult(result);
        }, 1500);
    });

    socket.on('finalResult', ({ result, message, yourMove, opponentMove }) => {
        console.log('[클라이언트] finalResult 받음:', message);
        showHand(playerHandContainer, yourMove);
        showHand(opponentHandContainer, opponentMove);
        if (message) {
            statusText.textContent = message;
        }
        setTimeout(() => {
            showFinalResult(result);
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

    whiteKnightBtn.addEventListener('click', () => {
        console.log('[클라이언트] 백기사 사용 버튼 클릭');
        socket.emit('useKnight', { gameId, itemType: 'white' });
        knightOptionsBox.style.display = 'none';
    });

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

    function showHand(container, move) {
        if (!container) return;
        container.querySelectorAll('img').forEach(img => img.classList.add('hidden'));
        const handToShow = container.querySelector(`img[data-move="${move}"]`);
        if (handToShow) {
            handToShow.classList.remove('hidden');
        }
    }

    function showFinalResult(result) {
        showResultGif(result);
        setTimeout(() => {
            window.location.href = '/main';
        }, 3000);
    }

    function showResultGif(result) {
        Object.values(resultGifs).forEach(gif => gif.classList.add('hidden'));
        if (resultGifs[result]) {
            resultGifs[result].classList.remove('hidden');
        }
    }

    function resetGameForRematch() {
        statusText.textContent = `${opponentId}님과의 재대결! 무엇을 낼 건가요?`;
        playerHandContainer.querySelectorAll('img').forEach(img => img.classList.add('hidden'));
        opponentHandContainer.querySelectorAll('img').forEach(img => img.classList.add('hidden'));
        Object.values(resultGifs).forEach(gif => gif.classList.add('hidden'));
        choiceBox.style.display = 'block';
        knightOptionsBox.style.display = 'none';
    }

        // 모달/경고창을 띄우는 함수 (가정)
    function showRematchAlert(message) {
        // 🔥 여기에 alert 대신 사용자 정의 모달 UI를 띄우는 코드를 작성해야 합니다.
        // 예를 들어, HTML에 미리 정의된 모달 요소를 'display: block'으로 바꾸는 방식입니다.

        // 임시로 console.log와 setTimeout을 사용하여 지연 없이 처리하는 로직을 보여드립니다.
        console.log(`[알림] ${message}`);
        // 사용자에게 충분히 메시지를 보여줄 시간을 준 후, 자동으로 UI를 초기화합니다.
        return new Promise(resolve => {
            statusText.textContent = message; // statusText에 메시지를 표시
            setTimeout(resolve, 3000); // 3초 후 다음 단계로 진행 (클릭 대기 없이)
        });
    }

    // 흑기사 사용 이벤트 처리
    socket.on('blackKnightRematch', ({ message }) => {
        // 🔥 수정된 부분: alert 대신 커스텀 알림 함수 사용 (클릭 대기 제거)
        showRematchAlert(message).then(() => {
            resetGameForRematch();
        });
    });


});