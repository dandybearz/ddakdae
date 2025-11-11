// html에서 표시할 요소를 찾아서 변수로 저장함.
const welcomeMessage = document.querySelector('#welcome-message');  //환영 메세지.
const winCountEl = document.querySelector('#win-count');            //승리 카운트
const loseCountEl = document.querySelector('#lose-count');          //패배 카운트
const wkSummonEl = document.querySelector('#wk-summon-count');      //백기사 소환 카운트
const bkSummonEl = document.querySelector('#bk-summon-count');      //흑기사 소환 카운트

const wkTicketEl = document.querySelector('#wk-ticket');            //백기사 소환 티켓의 보유수량
const bkTicketEl = document.querySelector('#bk-ticket');            //흑기사 소환 티켓의 보유수량
const rewardEl = document.querySelector('#reward');                 //역소환으로 얻은 수익.
const logoutButton = document.querySelector('#logout-button');      //로그아웃 버튼.


// 페이지가 처음 로드될 때(DOMContentLoaded) 딱 한 번 실행되는 함수.
// DOMContentLoaded는 js에서 html을 로드할때 이미지나 css로 인해서 무거워진 상태를 전부 로딩하기에는 속도가 느리니
// 기본구조만 먼저 불러와서 사용하는데 문제가 없도록 하는것. 그것이 완료되면 window라는 최종관리자에게 메세지를 보냄.
window.addEventListener('DOMContentLoaded', async () => {
    // 서버의 '/get-user-data' API로 현재 로그인된 사용자의 정보를 요청합니다.
    try {
        // fetch로 서버에 사용자 정보를 요청후 response 변수에 넣음
        const response = await fetch('/get-user-data'); 
        // 응답반은 데이터를 담음 response를 json형태로 변환하여 result 변수에 넣는다.
        const result = await response.json();  

        if (result.success) {
            // response에 담겨있떤 정보에 success라는 정보가 있다면 if문을 실행, false라면 else를 실행한다.
            const userData = result.data;
            welcomeMessage.textContent = `어서오세요, ${userData.MI_name} 님!`;
            winCountEl.textContent = `딱밤 공격 횟수: ${userData.SI_winCount} 회`;
            loseCountEl.textContent = `딱밤 수비 횟수: ${userData.SI_loseCount} 회`;
            wkSummonEl.textContent = `딱밤 백기사 소환 횟수: ${userData.SI_whiteKnightSummon} 회`;
            bkSummonEl.textContent = `딱밤 흑기사 소환 횟수: ${userData.SI_blackKnightSummon} 회`;
            
            wkTicketEl.textContent = `백기사 소환권 : ${userData.II_wkSummonTicket} 개`;
            bkTicketEl.textContent = `흑기사 소환권 : ${userData.II_bkSummonTicket} 개`;
            rewardEl.textContent = `백기사 보상금 : ${userData.II_calledReward} 원`;

        } else {
            // 요청 실패 시 (예: 로그인하지 않고 주소로 바로 들어온 경우)
            alert(result.message); // "로그인이 필요합니다." 메시지 표시
            window.location.href = '/'; // 로그인 페이지로 쫓아냄
        }
    } catch (error) {
        console.error('데이터 로딩 중 오류 발생:', error);
        alert('페이지를 로드하는 중 문제가 발생했습니다.');
        window.location.href = '/';
    }
});


// 스코어 영역과 인벤영역을 클릭시 발생하는 함수.
// 일단 모든 영역을 숨기고 선택한 영역만 보여주는 식으로 동작.
function showSection(sectionId) {
     // 스코어 영역과 인벤영역을 숨기는 코드(문서에서 .section이 있는 걸 찾고 각각(foreach) 화면을 숨긴다(none))
    document.querySelectorAll('.section').forEach(sec => {
        sec.style.display = 'none';
});
    // 선택한 영역만 보이기
    document.getElementById(sectionId).style.display = 'block';
}

// 로그아웃 버튼 클릭 이벤트
logoutButton.addEventListener('click', async (event) => {
    // 클릭하자마자 이동해버리는 상황을 막는 코드
    // 바로 이동해버리면 뒤의 코드가 실행되기도전에 이동하는것이기에 오류가 발생 할 수있다.
    event.preventDefault();
    try {
        //서버(gamapege.js)에서 로그아웃api를 호출후 받은 응답을 response에 저장.
        const response = await fetch('/logout');
        // 응답받은 파일을 json형식으로 변환후 result 변수에 초기화.
        const result = await response.json();
        // result변수에 담겨있는 내용이 sucess라면 if를 실행 아니라면 else를 실행.
        if (result.success) {
            alert('로그아웃 되었습니다.');
            //로그아웃이후  로그인 화면으로 이동 
            window.location.href = '/';
        } else {
            alert('로그아웃에 실패했습니다.');
        }
        // 통신의 의한 오류일 경우 catch가 작동.
    } catch (error) {
        console.error('로그아웃 중 오류 발생:', error);
    }
});

