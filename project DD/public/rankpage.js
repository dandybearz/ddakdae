// 페이지가 처음 로드될 때(DOMContentLoaded) 딱 한 번 실행되는 함수.
// DOMContentLoaded는 js에서 html을 로드할때 이미지나 css로 인해서 무거워진 상태를 전부 로딩하기에는 속도가 느리니
// 기본구조만 먼저 불러와서 사용하는데 문제가 없도록 하는것.
document.addEventListener('DOMContentLoaded', () => {
    // 랭킹 목록을 채워넣을 HTML 영역들을 가져옵니다.
    const attackerBox = document.getElementById('attacker_box');
    const whiteRankBox = document.getElementById('white_rank_list');
    const blackRankBox = document.getElementById('black_rank_list');

    // 메인 랭킹 데이터를 서버에서 불러와서 화면에 표시하는 함수
    async function loadMainRanking() {
        try {
            //서버에서 get-main-ranking라는 함수(쿼리)를 요청하고 해당 요청으로 받은 응답을 response에 저장.                      
            const response = await fetch('/get-main-ranking');
            // 서버에서 요청받은 내용 response를 result라는 변수에 json의 형식으로 변환해서 저장한다.
            const result = await response.json();
            //만약 result의 success의 값이 true일때
            if (result.success) {
                // attackerBox안의 내용을 모두 지우고  뒤의 내용으로 수정한다.
                attackerBox.innerHTML = '<p class="rank_list_title">공격 랭킹 (승리 순)</p>';

                //table이라는 이름의 테이블(표)를 만듬.
                const table = document.createElement('table');
                //해당 테이블에 ranking-table이라는 클래스를 추가함.
                //classList는 하나의 클래스이름만 가지고있는게 아니라 여러개의 클래스이름을 허락하는것.
                table.classList.add('ranking-table');
                //result에 포함된 data의 내용 각각을 아래 함수에 적용한다.
                result.data.forEach((ranker, index) => {
                    //테이블의 행을 만든다.
                    const tr = document.createElement('tr'); 

                    // 1열: 순위
                    //테이블에서 table data를 넣을 공간을 만든다.
                    const tdRank = document.createElement('td');
                    //해당 공간에 순위를 넣는다.(인덱스는 0부터 시작하기에 +1을 해줘서 1등부터 할수있도록 함.)
                    tdRank.textContent = `${index + 1}.`;
                    //해당 tdRank라는 공간을 rank-number라는 클래스 이름을 추가.
                    tdRank.classList.add('rank-number');
                    //tdRank박스를 tr행에 추가한다.
                    tr.appendChild(tdRank);

                     //1열과 동일하게 흘러간다.-------------------------------------------
                    // 2열: 아이디
                    const tdId = document.createElement('td');
                    tdId.textContent = ranker.MI_id;
                    tdId.classList.add('rank-id');
                    tr.appendChild(tdId);

                    // 3열: 승패
                    const tdScore = document.createElement('td');
                    tdScore.textContent = `(${ranker.SI_winCount}승 ${ranker.SI_loseCount}패)`;
                    tdScore.classList.add('rank-score');
                    tr.appendChild(tdScore);
                    //--------------------------------------------------------------------
                    //tr행을 위에서 생성했던 table이라는 이름의 테이블에 추가한다.
                    table.appendChild(tr);

                });
                // foreach로 모든 데이터가 추가된 table을 attackerBox에 추가한다.
                attackerBox.appendChild(table);
            }
        } catch (error) {
            console.error('메인 랭킹 로딩 오류:', error);
            attackerBox.innerHTML = '<p>랭킹을 불러오는 데 실패했습니다.</p>';
        }
    }

    // 흑/백기사 랭킹 데이터를 서버에서 불러와서 화면에 표시하는 함수
    async function loadKnightRanking() {
        try { 
            //서버에서 '/get-knight-ranking'라는 함수의 실행을 요청하고 해당 요청에 대한 응답을 response에 저장한다.
            const response = await fetch('/get-knight-ranking');
            // 서버에서 요청받은 내용이 담긴 response라는 변수를 result라는 변수에 json의 형식으로 변환해서 저장한다.
            const result = await response.json();

            // 아래내용은 위의 attackerBox를 생성할때와 동일한 형식으로 코드가 구성되어있다!-----------------------------------
            if (result.success) {
                
                whiteRankBox.innerHTML = '<p class="rank_list_title">백기사 소환 랭킹</p>';
                const whiteTable = document.createElement('table');
                whiteTable.classList.add('knight-ranking-table');
                result.data.whiteKnights.forEach((ranker, index) => {
                    const tr = document.createElement('tr');

                    const tdRank = document.createElement('td');
                    tdRank.textContent = `${index + 1}.`;
                    tdRank.classList.add('rank-number');
                    tr.appendChild(tdRank);

                    const tdId = document.createElement('td');
                    tdId.textContent = ranker.MI_id;
                    tdId.classList.add('rank-id');
                    tr.appendChild(tdId);

                    const tdScore = document.createElement('td');
                    tdScore.textContent = `(${ranker.SI_whiteKnightSummon}회)`;
                    tdScore.classList.add('rank-score');
                    tr.appendChild(tdScore);

                    whiteTable.appendChild(tr);
                });
                whiteRankBox.appendChild(whiteTable);

                // 흑기사 랭킹 테이블 생성
                blackRankBox.innerHTML = '<p class="rank_list_title">흑기사 소환 랭킹</p>';
                const blackTable = document.createElement('table');
                blackTable.classList.add('knight-ranking-table');
                result.data.blackKnights.forEach((ranker, index) => {
                    const tr = document.createElement('tr');

                    const tdRank = document.createElement('td');
                    tdRank.textContent = `${index + 1}.`;
                    tdRank.classList.add('rank-number');
                    tr.appendChild(tdRank);

                    const tdId = document.createElement('td');
                    tdId.textContent = ranker.MI_id;
                    tdId.classList.add('rank-id');
                    tr.appendChild(tdId);

                    const tdScore = document.createElement('td');
                    tdScore.textContent = `(${ranker.SI_blackKnightSummon}회)`;
                    tdScore.classList.add('rank-score');
                    tr.appendChild(tdScore);

                    blackTable.appendChild(tr);
                });
                blackRankBox.appendChild(blackTable);
            }
            //---------------------------------------------------------------------------------------------------------------
        } catch (error) {
            console.error('기사 랭킹 로딩 오류:', error);
        }
    }

    // 페이지가 로드되면 메인 랭킹을 기본으로 불러옵니다.
    loadMainRanking();
    // 흑/백기사 랭킹도 미리 불러둡니다. (버튼을 누르기 전에 데이터를 준비해놓음)
    loadKnightRanking();

    // 로그아웃 버튼 기능 추가
                    //html문서에서 logout이라는 클래스(.) 찾고 해당 <div>안에 <a>태그를 찾아서 logoutLink변수에 담는다.
    const logoutLink = document.querySelector('.logout a');
    //만약 해당 변수가 존재하면 true
    if (logoutLink) {
        //해당 변수가 담고있는 <a>태그에 클릭이벤트가 발생하면 이벤트함수가 실행됨.
        logoutLink.addEventListener('click', async (event) => {
            //해당 이벤트함수의 실행으로 #주소(가짜주소)로 이동되는걸 막는다.(뒤의 함수가 전부 실행될 시간을 주기위해서.)
            event.preventDefault();
            try {
                //서버에 logout함수의 실행 요청을 하고 응답을 받고 해당 응답을 response에 담는다.
                const response = await fetch('/logout');
                // 응답받은 response를 json형식으로 변환후 result변수에 담는다.
                const result = await response.json();
                //만약 result변수의 내용중 success의 값이 true라면 로그아웃 성공됨.
                if (result.success) {
                    // 경고창으로 로그아웃이 실행되었음을 알려준다.
                    alert('로그아웃 되었습니다.');
                    //기본페이지(/)로 이동하게한다.
                    window.location.href = '/';
                } else {
                    //만약 false라면 경고창으로 로그아웃 실패를 알린다.
                    alert('로그아웃 실패');
                }
            //통신상의 오류로 로그아웃이 실패됨을 기록해둔다.
            } catch (error) {
                console.error('로그아웃 오류:', error);
            }
        });
    }
    // 페이지가 처음 로드될때 기본적으로 메인 랭킹을 보여줌.
     showSection('attacker_box');
});

// 섹션을 보여주는 함수 (HTML에서 가져옴)
function showSection(sectionId) {
    // 문서 전체(rankpage.html)중 class에 section이 포함된것을 찾아 각각의 css에서 visible을 지움!
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.remove('visible');
    });
     // 클릭이벤트가 발생한 이미지의 id를 불러와서 sectionToShow에 담음
    const sectionToShow = document.getElementById(sectionId);

    if (sectionToShow) {
        // section으로 표현된 모든 박스가 숨김처리되었는상황에서 클릭이벤트가 발생한 section에 visible을 추가해서 노출시킨다.
        sectionToShow.classList.add('visible');
    }
}

