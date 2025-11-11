// HTML에서의 input칸에서의 내용을 각각의 변수에 담아서 저장한다!
const userIdInput = document.querySelector('input[name="userId"]');
const userPwInput = document.querySelector('input[name="userpw"]');
const nameInput = document.querySelector('input[name="name"]');
const birthdayInput = document.querySelector('input[name="birthday"]');
const emailInput = document.querySelector('input[name="email"]');
const joinButton = document.querySelector('#joinBtn');

//버튼을 클릭하는 이벤트가 발생했을때 실행할 함수를 연결한다!  여기서 async는 뒤따라오는 await를 사용하기위한 조건!
//함수가 실행되다가 await를 만나면 뒤에 오는것을 완료하고 다시 함수가 진행된다.(오래걸리는 작업을 기다리게하는것)
joinButton.addEventListener('click', async () => {
    // 사용자가 입력한 값을 하나의 변수에 담아서 한명의 정보라는걸 알아보도록 가독성을 높인다.
    // 또한 데이터를 넘길때 userData하나만 넘기면되어서 편하다.
    const userData = {
        userId: userIdInput.value,
        userPw: userPwInput.value,
        userName: nameInput.value,
        userBirthday: birthdayInput.value, // 예: '19861216'
        userEmail: emailInput.value
    };

    // 유효성 검사 입력값이 하나라도 비어있는지 확인합니다.
    //자바스크립트는 falsy값을 제외한 모든것을 true로 취급하기에 가능한 방법.
    // falsy값은 ""(빈문자), 0, null , underined, nan, false 총 6가지다.
    if (!userData.userId || !userData.userPw || !userData.userName || !userData.userBirthday || !userData.userEmail) {
        alert('모든 항목을 입력해주세요.');
        return; // 함수 실행을 중단합니다.
    }

    // 브라우저의 기능인 fetch를 통해서 /join-process 라는 주소로 post방식으로 데이터를 보냄.
    try {
        const response = await fetch('/join-process', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData) // 위에서 만든 userData 객체를 JSON 문자열로 변환하여 전송
        });

        //서버로부터 회신을 기다렸다가(await) 받고 처리를한다
        const result = await response.json();

        if (result.success) {
            alert('회원가입이 성공적으로 완료되었습니다! 로그인 페이지로 이동합니다.');
            window.location.href = '/'; // 서버에서 정한 로그인페이지로 이동 ("/"로 정함.)
        } else {
            // 서버에서 보낸 에러 메시지(위에서 회신받은 result)를 사용자에게 보여줍니다.
            alert(`회원가입 실패: ${result.message}`);
        }
        //서버에서 예상치못한 오류 때문에 회원가입이 중단되었을때를 대비한 try catch문구.
    } catch (error) {
        console.error('회원가입 요청 중 오류 발생:', error);
        alert('회원가입 처리 중 문제가 발생했습니다.');
    }
});
