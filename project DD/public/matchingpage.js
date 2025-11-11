// 페이지가 로드되면(DOMContentLoaded: html의 기본골격) 바로 실행됩니다.
document.addEventListener('DOMContentLoaded', () => {
    // Socket.IO 서버에 연결합니다.
    // 서버와 실시간으로 통신하기위한 코드
    const socket = io();

    // HTML에서 제어할 요소들을 가져옵니다.
    const statusText = document.querySelector('#matching-status');
    const cancelButton = document.querySelector('#cancel-button');

    // 서버에 "게임 찾아주세요" 라는 'findGame' 신호를 보냅니다.
    console.log('서버에 매칭 요청을 보냅니다.');
    // 서버에서 이함수를 실행해달라고 통신을 보냄(emit)
    socket.emit('findGame');
    
    // 최소 3초 대기 로직을 위한 변수들을 설정합니다.
    const minimumWaitTime = 3000; // 3초 (3000밀리초)
    let isMatchFound = false;   // 매칭이 성공했는지 여부
    let canProceed = false;     // 3초가 지났는지 여부
    let matchData = null;       // 매칭 성공 시 받은 데이터를 저장할 변수

    // 3초 후에 canProceed를 true로 변경하는 타이머를 설정합니다.
    setTimeout(() => {
        canProceed = true;
        // 만약 3초가 지났을 때 이미 매칭이 된 상태라면, 바로 게임으로 이동시킵니다.
        if (isMatchFound) {
            redirectToGame(matchData);
        }
    }, minimumWaitTime);


    // 서버로부터 "매칭 성공"('matchSuccess') 신호를 기다립니다.
    socket.on('matchSuccess', (data) => {
        console.log('매칭 성공!', data);
        isMatchFound = true; // 매칭이 성공했다고 표시
        matchData = data; // 3초 이전에 데이터가 도착할경우를 대비해서 데이터를 저장해둠.
        statusText.textContent = `매칭 성공! 상대: ${data.opponentId}`;

        // 최소 대기 시간(3초)이 지났는지 확인 후 게임으로 이동합니다.
        if (canProceed) {
            redirectToGame(data);
        }
    });

    // 매칭 취소 버튼 클릭 이벤트를 처리합니다.
    cancelButton.addEventListener('click', (event) => {
        event.preventDefault(); // a 태그의 기본 이동(페이지 새로고침)을 막습니다.
                                // html에서 해당 버튼을 클릭하면 가주소(#)로 이동을하는데 
                                // 해당 가주소는 해당페이지의 최상단으로 이동하게한다.
                                // 그렇기에 해당 이동을 막는 코드를 넣음.
        console.log('매칭을 취소합니다.');
        socket.emit('cancelFindGame'); // 서버에 'cancelFindGame' 신호를 보냅니다.
        window.location.href = '/main'; // 메인 페이지로 돌아갑니다.
    });

    // 게임 페이지로 이동하는 함수
    function redirectToGame(data) {
        statusText.textContent = '게임을 시작합니다!';
        // 1초 후에 실제 게임 페이지로 이동하여 사용자가 메시지를 볼 시간을 줍니다.
        setTimeout(() => {
            //서버(gamepage.js에서 보내준 데이터의 gameType에 의해서 해당 게임페이지로 넘어감.)
            const gamePage = data.gameType === 'dice' ? 'dice.html' : 'Rock_Paper_Scissors.html';
            
            // URL에 "?"를 통해서 gameId와 opponentId를 파라미터로 추가하여 전달합니다.
            window.location.href = `/${gamePage}?gameId=${data.gameId}&opponentId=${data.opponentId}`;
        }, 1000);
    }
});

